import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateLeaveRequestDto,
  UpdateLeaveRequestDto,
  LeaveQueryDto,
} from './dto';
import { parsePagination, buildPaginationMeta, calculateLeaveDuration } from '../../common/helpers';
import { LeaveStatus } from '@prisma/client';

@Injectable()
export class LeaveService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLeaveRequestDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: dto.employeeId },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);
    if (endDate < startDate) {
      throw new BadRequestException('End date must be after start date');
    }

    const durationDays = dto.durationDays || calculateLeaveDuration(startDate, endDate, true);

    const leaveRequest = await this.prisma.leaveRequest.create({
      data: {
        employeeId: dto.employeeId,
        type: dto.type,
        startDate,
        endDate,
        durationDays,
        durationHours: dto.durationHours,
        reason: dto.reason,
        notes: dto.notes,
        isPaid: dto.isPaid,
        emergency: dto.emergency,
        handoverNotes: dto.handoverNotes,
        status: 'PENDING',
      },
      include: {
        employee: {
          select: { id: true, firstName: true, lastName: true, employeeCode: true },
        },
      },
    });

    return leaveRequest;
  }

  async findAll(query: LeaveQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.type) where.type = query.type;
    if (query.employeeId) where.employeeId = query.employeeId;

    const [data, total] = await Promise.all([
      this.prisma.leaveRequest.findMany({
        where,
        skip,
        take,
        include: {
          employee: {
            select: { id: true, firstName: true, lastName: true, employeeCode: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.leaveRequest.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const leaveRequest = await this.prisma.leaveRequest.findFirst({
      where: { id, deletedAt: null },
      include: {
        employee: {
          include: {
            department: { select: { name: true } },
            manager: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });
    if (!leaveRequest) throw new NotFoundException('Leave request not found');
    return leaveRequest;
  }

  async update(id: string, dto: UpdateLeaveRequestDto) {
    await this.findById(id);
    const data: any = { ...dto };
    if (dto.startDate) data.startDate = new Date(dto.startDate);
    if (dto.endDate) data.endDate = new Date(dto.endDate);
    return this.prisma.leaveRequest.update({
      where: { id },
      data,
      include: {
        employee: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.leaveRequest.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'CANCELLED' },
    });
  }

  async approve(id: string, approvedById: string) {
    const leaveRequest = await this.findById(id);
    if (leaveRequest.status !== 'PENDING') {
      throw new BadRequestException('Leave request is not pending');
    }
    return this.prisma.leaveRequest.update({
      where: { id },
      data: { status: 'APPROVED', approvedById, approvedAt: new Date() },
    });
  }

  async reject(id: string, approvedById: string, rejectionReason?: string) {
    const leaveRequest = await this.findById(id);
    if (leaveRequest.status !== 'PENDING') {
      throw new BadRequestException('Leave request is not pending');
    }
    return this.prisma.leaveRequest.update({
      where: { id },
      data: { status: 'REJECTED', approvedById, approvedAt: new Date(), rejectionReason },
    });
  }

  async cancel(id: string) {
    const leaveRequest = await this.findById(id);
    if (leaveRequest.status === 'APPROVED' || leaveRequest.status === 'PENDING') {
      return this.prisma.leaveRequest.update({
        where: { id },
        data: { status: 'CANCELLED' },
      });
    }
    throw new BadRequestException('Cannot cancel this leave request');
  }

  async getBalances(employeeId: string) {
    const balances = await this.prisma.leaveBalance.findMany({
      where: { employeeId },
      orderBy: { year: 'desc' },
    });
    return balances;
  }

  async updateBalance(employeeId: string, type: string, year: number, data: Partial<{
    totalDays: number;
    usedDays: number;
    pendingDays: number;
    carryOverDays: number;
  }>) {
    const existing = await this.prisma.leaveBalance.findUnique({
      where: { employeeId_type_year: { employeeId, type: type as any, year } },
    });
    if (existing) {
      return this.prisma.leaveBalance.update({
        where: { id: existing.id },
        data,
      });
    }
    return this.prisma.leaveBalance.create({
      data: {
        employeeId,
        type: type as any,
        year,
        ...data,
        remainingDays: (data.totalDays || 0) - (data.usedDays || 0) + (data.carryOverDays || 0),
      },
    });
  }

  async getCalendar(organizationId: string, year?: number) {
    const targetYear = year || new Date().getFullYear();
    const holidays = await this.prisma.holiday.findMany({
      where: {
        organizationId,
        date: {
          gte: new Date(`${targetYear}-01-01`),
          lte: new Date(`${targetYear}-12-31`),
        },
      },
      orderBy: { date: 'asc' },
    });
    return holidays;
  }

  async createHoliday(data: { organizationId: string; name: string; date: string; type?: string; isRecurring?: boolean; isPaid?: boolean; description?: string; locationId?: string }) {
    return this.prisma.holiday.create({
      data: {
        ...data,
        date: new Date(data.date),
      },
    });
  }

  async getByEmployee(employeeId: string, query: LeaveQueryDto) {
    return this.findAll({ ...query, employeeId });
  }

  async getPendingApprovals(managerId: string) {
    const subordinates = await this.prisma.employee.findMany({
      where: { managerId },
      select: { id: true },
    });
    const subordinateIds = subordinates.map((s) => s.id);
    return this.prisma.leaveRequest.findMany({
      where: {
        employeeId: { in: subordinateIds },
        status: 'PENDING',
        deletedAt: null,
      },
      include: {
        employee: {
          select: { id: true, firstName: true, lastName: true, employeeCode: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
