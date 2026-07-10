import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAttendanceDto, UpdateAttendanceDto, AttendanceQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAttendanceDto) {
    const existing = await this.prisma.attendance.findFirst({
      where: {
        employeeId: dto.employeeId,
        date: new Date(dto.date),
      },
    });
    if (existing) {
      throw new ConflictException('Attendance record already exists for this date');
    }
    return this.prisma.attendance.create({
      data: {
        ...dto,
        date: new Date(dto.date),
        clockIn: dto.clockIn ? new Date(dto.clockIn) : null,
        clockOut: dto.clockOut ? new Date(dto.clockOut) : null,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });
  }

  async findAll(query: AttendanceQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.status) where.status = query.status;
    if (query.fromDate || query.toDate) {
      where.date = {};
      if (query.fromDate) where.date.gte = new Date(query.fromDate);
      if (query.toDate) where.date.lte = new Date(query.toDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.attendance.findMany({
        where,
        skip,
        take,
        include: {
          employee: {
            select: { id: true, firstName: true, lastName: true, employeeCode: true },
          },
        },
        orderBy: { date: 'desc' },
      }),
      this.prisma.attendance.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const record = await this.prisma.attendance.findFirst({
      where: { id, deletedAt: null },
      include: {
        employee: {
          select: { id: true, firstName: true, lastName: true, employeeCode: true, department: true },
        },
      },
    });
    if (!record) throw new NotFoundException('Attendance record not found');
    return record;
  }

  async update(id: string, dto: UpdateAttendanceDto) {
    await this.findById(id);
    const data: any = { ...dto, isModified: true };
    if (dto.date) data.date = new Date(dto.date);
    if (dto.clockIn) data.clockIn = new Date(dto.clockIn);
    if (dto.clockOut) data.clockOut = new Date(dto.clockOut);
    return this.prisma.attendance.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.attendance.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async clockIn(employeeId: string, data: { date: string; locationLat?: number; locationLng?: number; source?: string }) {
    const existing = await this.prisma.attendance.findFirst({
      where: { employeeId, date: new Date(data.date) },
    });
    if (existing?.clockIn && !existing.clockOut) {
      throw new ConflictException('Already clocked in for today');
    }
    return this.prisma.attendance.upsert({
      where: { id: existing?.id || '' },
      update: { clockIn: new Date(), locationLat: data.locationLat, locationLng: data.locationLng },
      create: {
        employeeId,
        date: new Date(data.date),
        clockIn: new Date(),
        status: 'PRESENT',
        locationLat: data.locationLat,
        locationLng: data.locationLng,
        source: data.source,
      },
    });
  }

  async clockOut(id: string) {
    const record = await this.findById(id);
    if (!record.clockIn) throw new NotFoundException('Not clocked in');
    if (record.clockOut) throw new ConflictException('Already clocked out');
    const clockOut = new Date();
    const totalHours = (clockOut.getTime() - record.clockIn.getTime()) / (1000 * 60 * 60);
    return this.prisma.attendance.update({
      where: { id },
      data: { clockOut, totalHours: Math.round(totalHours * 100) / 100 },
    });
  }

  async getByEmployee(employeeId: string, query: AttendanceQueryDto) {
    return this.findAll({ ...query, employeeId });
  }

  async getSummary(employeeId: string, fromDate: string, toDate: string) {
    const records = await this.prisma.attendance.findMany({
      where: {
        employeeId,
        date: { gte: new Date(fromDate), lte: new Date(toDate) },
        deletedAt: null,
      },
    });
    const summary = {
      totalDays: records.length,
      present: records.filter((r) => r.status === 'PRESENT').length,
      absent: records.filter((r) => r.status === 'ABSENT').length,
      late: records.filter((r) => r.status === 'LATE').length,
      halfDay: records.filter((r) => r.status === 'HALF_DAY').length,
      wfh: records.filter((r) => r.status === 'WFH').length,
      totalHours: records.reduce((sum, r) => sum + (r.totalHours || 0), 0),
      overtimeHours: records.reduce((sum, r) => sum + (r.overtimeHours || 0), 0),
    };
    return summary;
  }
}
