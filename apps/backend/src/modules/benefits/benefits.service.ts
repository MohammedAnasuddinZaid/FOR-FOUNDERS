import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBenefitDto, UpdateBenefitDto, BenefitQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class BenefitsService {
  private readonly logger = new Logger(BenefitsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBenefitDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: dto.employeeId },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    const benefit = await this.prisma.document.create({
      data: {
        name: `Benefits - ${employee.firstName} ${employee.lastName}`,
        fileName: `benefits-${dto.employeeId}.json`,
        type: 'OTHER' as any,
        category: 'FINANCIAL' as any,
        metadata: {
          type: 'benefits',
          employeeId: dto.employeeId,
          healthInsurancePlan: dto.healthInsurancePlan,
          healthInsuranceStatus: dto.healthInsuranceStatus || 'PENDING',
          dentalInsurancePlan: dto.dentalInsurancePlan,
          visionInsurancePlan: dto.visionInsurancePlan,
          retirementPlan: dto.retirementPlan,
          retirementContribution: dto.retirementContribution,
          wellnessPrograms: dto.wellnessPrograms || [],
          enrollmentDate: dto.enrollmentDate,
          effectiveDate: dto.effectiveDate,
          enrollmentStatus: 'ACTIVE',
          dependents: [],
          metadata: dto.metadata || {},
        },
        organizationId: dto.organizationId,
        employeeId: dto.employeeId,
      },
    });

    this.logger.log(`Benefits record created for employee ${dto.employeeId}`);
    return benefit;
  }

  async findAll(query: BenefitQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = {
      metadata: { path: ['type'], equals: 'benefits' },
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
      where: { id, metadata: { path: ['type'], equals: 'benefits' }, deletedAt: null },
      include: { employee: { include: { department: true } } },
    });
    if (!record) throw new NotFoundException('Benefits record not found');
    return record;
  }

  async update(id: string, dto: UpdateBenefitDto) {
    await this.findById(id);
    const metadata = { ...dto };
    return this.prisma.document.update({
      where: { id },
      data: { metadata },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.document.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getEmployeeBenefits(employeeId: string) {
    return this.prisma.document.findFirst({
      where: { employeeId, metadata: { path: ['type'], equals: 'benefits' }, deletedAt: null },
      include: { employee: { select: { id: true, firstName: true, lastName: true } } },
    });
  }

  async enrollInPlan(id: string, planType: string, planName: string) {
    const record = await this.findById(id);
    const metadata = record.metadata as any;
    const updates: Record<string, any> = {};

    switch (planType) {
      case 'health':
        updates.healthInsurancePlan = planName;
        updates.healthInsuranceStatus = 'ENROLLED';
        break;
      case 'dental':
        updates.dentalInsurancePlan = planName;
        break;
      case 'vision':
        updates.visionInsurancePlan = planName;
        break;
      case 'retirement':
        updates.retirementPlan = planName;
        break;
      default:
        throw new BadRequestException(`Unknown plan type: ${planType}`);
    }

    return this.prisma.document.update({
      where: { id },
      data: { metadata: { ...metadata, ...updates, enrollmentDate: new Date().toISOString() } },
    });
  }

  async disenrollPlan(id: string, planType: string) {
    const record = await this.findById(id);
    const metadata = record.metadata as any;
    const updates: Record<string, any> = {};

    switch (planType) {
      case 'health':
        updates.healthInsurancePlan = null;
        updates.healthInsuranceStatus = 'DISENROLLED';
        break;
      case 'dental':
        updates.dentalInsurancePlan = null;
        break;
      case 'vision':
        updates.visionInsurancePlan = null;
        break;
      case 'retirement':
        updates.retirementPlan = null;
        break;
      default:
        throw new BadRequestException(`Unknown plan type: ${planType}`);
    }

    return this.prisma.document.update({
      where: { id },
      data: { metadata: { ...metadata, ...updates } },
    });
  }

  async getAvailablePlans(organizationId: string) {
    return {
      health: [
        { id: 'hmo-basic', name: 'HMO Basic', type: 'health', monthlyCost: 150 },
        { id: 'ppo-standard', name: 'PPO Standard', type: 'health', monthlyCost: 250 },
        { id: 'hdhp', name: 'High Deductible Health Plan', type: 'health', monthlyCost: 100 },
      ],
      dental: [
        { id: 'dental-basic', name: 'Dental Basic', type: 'dental', monthlyCost: 30 },
        { id: 'dental-premium', name: 'Dental Premium', type: 'dental', monthlyCost: 60 },
      ],
      vision: [
        { id: 'vision-basic', name: 'Vision Basic', type: 'vision', monthlyCost: 10 },
        { id: 'vision-premium', name: 'Vision Premium', type: 'vision', monthlyCost: 25 },
      ],
      retirement: [
        { id: '401k-standard', name: '401(k) Standard', type: 'retirement', employerMatch: 4 },
        { id: '401k-enhanced', name: '401(k) Enhanced', type: 'retirement', employerMatch: 6 },
      ],
      wellness: [
        { id: 'gym-membership', name: 'Gym Membership', type: 'wellness' },
        { id: 'mental-health', name: 'Mental Health Support', type: 'wellness' },
        { id: 'wellness-app', name: 'Wellness App Subscription', type: 'wellness' },
      ],
    };
  }

  async getEnrollmentSummary(organizationId: string) {
    const records = await this.prisma.document.findMany({
      where: { organizationId, metadata: { path: ['type'], equals: 'benefits' }, deletedAt: null },
      include: { employee: { select: { id: true, firstName: true, lastName: true } } },
    });

    const enrolled = records.filter((r) => {
      const m = r.metadata as any;
      return m.healthInsuranceStatus === 'ENROLLED' || m.healthInsurancePlan;
    });

    return {
      totalEmployees: records.length,
      enrolledInHealth: enrolled.length,
      enrollmentRate: records.length ? Math.round((enrolled.length / records.length) * 100) : 0,
    };
  }
}
