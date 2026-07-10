import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCompensationDto, UpdateCompensationDto, CompensationQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class CompensationService {
  private readonly logger = new Logger(CompensationService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCompensationDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: dto.employeeId },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    const existing = await this.getCurrentCompensation(dto.employeeId);
    if (existing) {
      await this.archiveRevision(existing);
    }

    const compensation = await this.prisma.document.create({
      data: {
        name: `Compensation - ${employee.firstName} ${employee.lastName}`,
        fileName: `compensation-${dto.employeeId}.json`,
        type: 'OTHER' as any,
        category: 'FINANCIAL' as any,
        description: dto.reason,
        metadata: {
          type: 'compensation',
          employeeId: dto.employeeId,
          baseSalary: dto.baseSalary,
          salaryCurrency: dto.salaryCurrency || 'USD',
          salaryInterval: dto.salaryInterval || 'YEARLY',
          bonusTarget: dto.bonusTarget,
          bonusActual: dto.bonusActual,
          equityAmount: dto.equityAmount,
          equityType: dto.equityType,
          equityVestingPeriod: dto.equityVestingPeriod,
          payGrade: dto.payGrade,
          bandId: dto.bandId,
          effectiveDate: dto.effectiveDate,
          reason: dto.reason,
          approvedById: dto.approvedById,
          isActive: true,
          version: 1,
          status: 'ACTIVE',
          metadata: dto.metadata || {},
          revisionHistory: [],
        },
        organizationId: dto.organizationId,
        employeeId: dto.employeeId,
      },
    });

    this.logger.log(`Compensation record created for employee ${dto.employeeId}`);
    return compensation;
  }

  async findAll(query: CompensationQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = {
      metadata: { path: ['type'], equals: 'compensation' },
      deletedAt: null,
    };
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.organizationId) where.organizationId = query.organizationId;

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        skip,
        take,
        include: {
          employee: {
            select: { id: true, firstName: true, lastName: true, email: true, departmentId: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.document.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const record = await this.prisma.document.findFirst({
      where: { id, metadata: { path: ['type'], equals: 'compensation' }, deletedAt: null },
      include: { employee: { include: { department: true } } },
    });
    if (!record) throw new NotFoundException('Compensation record not found');
    return record;
  }

  async update(id: string, dto: UpdateCompensationDto) {
    const existing = await this.findById(id);
    const oldMeta = existing.metadata as any;
    const revision = { previous: oldMeta, changedAt: new Date().toISOString(), changedBy: 'system' };
    const history = [...(oldMeta.revisionHistory || []), revision];

    const metadata = {
      ...oldMeta,
      ...dto,
      isActive: true,
      version: (oldMeta.version || 1) + 1,
      revisionHistory: history,
    };

    return this.prisma.document.update({
      where: { id },
      data: { metadata },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.document.update({
      where: { id },
      data: { deletedAt: new Date(), metadata: { ...((await this.findById(id)).metadata as any), isActive: false } },
    });
  }

  async getCurrentCompensation(employeeId: string) {
    return this.prisma.document.findFirst({
      where: {
        employeeId,
        metadata: { path: ['type'], equals: 'compensation' },
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getRevisionHistory(employeeId: string) {
    const records = await this.prisma.document.findMany({
      where: {
        employeeId,
        metadata: { path: ['type'], equals: 'compensation' },
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
      include: { employee: { select: { id: true, firstName: true, lastName: true } } },
    });
    return records;
  }

  async getSalaryBands(organizationId: string) {
    const records = await this.prisma.document.findMany({
      where: {
        organizationId,
        metadata: { path: ['type'], equals: 'salary_band' },
        deletedAt: null,
      },
    });
    return records.length > 0 ? records : this.getDefaultSalaryBands(organizationId);
  }

  async createSalaryBand(organizationId: string, data: any) {
    return this.prisma.document.create({
      data: {
        name: `Salary Band - ${data.grade || data.name}`,
        fileName: `salary-band-${Date.now()}.json`,
        type: 'OTHER' as any,
        category: 'FINANCIAL' as any,
        metadata: {
          type: 'salary_band',
          ...data,
          organizationId,
        },
        organizationId,
      },
    });
  }

  async approveCompensation(id: string, approvedById: string) {
    const record = await this.findById(id);
    const metadata = record.metadata as any;
    return this.prisma.document.update({
      where: { id },
      data: { metadata: { ...metadata, status: 'APPROVED', approvedById, approvedAt: new Date().toISOString() } },
    });
  }

  async rejectCompensation(id: string, reason: string) {
    const record = await this.findById(id);
    const metadata = record.metadata as any;
    return this.prisma.document.update({
      where: { id },
      data: { metadata: { ...metadata, status: 'REJECTED', rejectionReason: reason } },
    });
  }

  private async archiveRevision(record: any) {
    const metadata = record.metadata as any;
    return this.prisma.document.update({
      where: { id: record.id },
      data: { metadata: { ...metadata, isActive: false } },
    });
  }

  private getDefaultSalaryBands(organizationId: string) {
    return [
      { grade: 'A1', name: 'Entry Level', min: 30000, max: 50000, currency: 'USD', organizationId },
      { grade: 'A2', name: 'Junior', min: 45000, max: 70000, currency: 'USD', organizationId },
      { grade: 'B1', name: 'Mid-Level', min: 65000, max: 95000, currency: 'USD', organizationId },
      { grade: 'B2', name: 'Senior', min: 90000, max: 130000, currency: 'USD', organizationId },
      { grade: 'C1', name: 'Lead', min: 120000, max: 160000, currency: 'USD', organizationId },
      { grade: 'C2', name: 'Manager', min: 100000, max: 150000, currency: 'USD', organizationId },
      { grade: 'D1', name: 'Director', min: 150000, max: 220000, currency: 'USD', organizationId },
      { grade: 'D2', name: 'Senior Director', min: 200000, max: 300000, currency: 'USD', organizationId },
      { grade: 'E1', name: 'VP', min: 250000, max: 400000, currency: 'USD', organizationId },
      { grade: 'E2', name: 'C-Level', min: 350000, max: 1000000, currency: 'USD', organizationId },
    ];
  }
}
