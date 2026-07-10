import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOffboardingDto, UpdateOffboardingDto, OffboardingQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class OffboardingService {
  private readonly logger = new Logger(OffboardingService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOffboardingDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: dto.employeeId },
      include: { organization: true },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    const offboarding = await this.prisma.document.create({
      data: {
        name: `Offboarding - ${employee.firstName} ${employee.lastName}`,
        fileName: `offboarding-${employee.id}.json`,
        type: 'OTHER' as any,
        category: 'EMPLOYMENT' as any,
        description: dto.reason,
        metadata: {
          type: 'offboarding',
          employeeId: dto.employeeId,
          offboardingType: dto.offboardingType || 'RESIGNATION',
          lastWorkingDay: dto.lastWorkingDay,
          resignationDate: dto.resignationDate,
          reason: dto.reason,
          details: dto.details,
          isEligibleForRehire: dto.isEligibleForRehire ?? true,
          status: 'PENDING',
          exitInterviewCompleted: false,
          clearanceStatus: 'PENDING',
          knowledgeTransferStatus: 'PENDING',
          assetCollectionStatus: 'PENDING',
          exitInterviewData: dto.exitInterviewData || {},
          completedSteps: [],
        },
        organizationId: dto.organizationId || employee.organizationId,
        employeeId: dto.employeeId,
      },
    });

    await this.prisma.employee.update({
      where: { id: dto.employeeId },
      data: { status: 'RESIGNED' },
    });

    this.logger.log(`Offboarding initiated for employee ${dto.employeeId}`);
    return offboarding;
  }

  async findAll(query: OffboardingQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = {
      metadata: { path: ['type'], equals: 'offboarding' },
      deletedAt: null,
    };

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        skip,
        take,
        include: {
          employee: {
            select: {
              id: true, firstName: true, lastName: true, email: true,
              status: true, departmentId: true, terminationDate: true,
            },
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
      where: { id, metadata: { path: ['type'], equals: 'offboarding' }, deletedAt: null },
      include: {
        employee: {
          include: {
            department: true,
            manager: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
    if (!record) throw new NotFoundException('Offboarding record not found');
    return record;
  }

  async update(id: string, dto: UpdateOffboardingDto) {
    await this.findById(id);
    const metadata = { ...dto };
    return this.prisma.document.update({
      where: { id },
      data: { metadata, description: dto.reason || undefined },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.document.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async submitResignation(id: string, lastWorkingDay: string, reason: string) {
    const record = await this.findById(id);
    const metadata = record.metadata as any;
    return this.prisma.document.update({
      where: { id },
      data: {
        metadata: {
          ...metadata,
          status: 'RESIGNATION_SUBMITTED',
          lastWorkingDay,
          resignationDate: new Date().toISOString(),
          reason,
        },
      },
    });
  }

  async completeExitInterview(id: string, data: Record<string, any>) {
    const record = await this.findById(id);
    const metadata = record.metadata as any;
    return this.prisma.document.update({
      where: { id },
      data: {
        metadata: {
          ...metadata,
          exitInterviewCompleted: true,
          exitInterviewData: data,
          completedSteps: [...(metadata.completedSteps || []), 'exit_interview'],
        },
      },
    });
  }

  async updateClearance(id: string, status: string, notes?: string) {
    const record = await this.findById(id);
    const metadata = record.metadata as any;
    const steps = [...(metadata.completedSteps || [])];
    if (status === 'COMPLETED' && !steps.includes('clearance')) steps.push('clearance');
    return this.prisma.document.update({
      where: { id },
      data: {
        metadata: { ...metadata, clearanceStatus: status, clearanceNotes: notes, completedSteps: steps },
      },
    });
  }

  async updateKnowledgeTransfer(id: string, status: string, notes?: string) {
    const record = await this.findById(id);
    const metadata = record.metadata as any;
    const steps = [...(metadata.completedSteps || [])];
    if (status === 'COMPLETED' && !steps.includes('knowledge_transfer')) steps.push('knowledge_transfer');
    return this.prisma.document.update({
      where: { id },
      data: {
        metadata: { ...metadata, knowledgeTransferStatus: status, knowledgeTransferNotes: notes, completedSteps: steps },
      },
    });
  }

  async updateAssetCollection(id: string, status: string, notes?: string) {
    const record = await this.findById(id);
    const metadata = record.metadata as any;
    const steps = [...(metadata.completedSteps || [])];
    if (status === 'COMPLETED' && !steps.includes('asset_collection')) steps.push('asset_collection');

    if (status === 'COMPLETED') {
      const assignments = await this.prisma.assetAssignment.findMany({
        where: { employeeId: record.employeeId, returnedAt: null },
      });
      for (const assignment of assignments) {
        await this.prisma.assetAssignment.update({
          where: { id: assignment.id },
          data: { returnedAt: new Date(), condition: 'RETURNED' },
        });
        await this.prisma.asset.update({
          where: { id: assignment.assetId },
          data: { status: 'AVAILABLE' },
        });
      }
    }

    return this.prisma.document.update({
      where: { id },
      data: {
        metadata: { ...metadata, assetCollectionStatus: status, assetCollectionNotes: notes, completedSteps: steps },
      },
    });
  }

  async generateExperienceLetter(id: string) {
    const record = await this.findById(id);
    const employee = record.employee;
    const metadata = record.metadata as any;
    const org = await this.prisma.organization.findUnique({
      where: { id: record.organizationId },
    });

    return {
      title: 'Experience & Relieving Letter',
      employeeName: `${employee.firstName} ${employee.lastName}`,
      designation: employee.employeeCode,
      department: (employee as any).department?.name || '',
      dateOfJoining: employee.hireDate?.toISOString().split('T')[0],
      dateOfRelieving: metadata.lastWorkingDay,
      yearsOfService: this.calculateTenure(employee.hireDate, metadata.lastWorkingDay),
      letterType: 'EXPERIENCE',
      organizationName: org?.name,
      generatedAt: new Date().toISOString(),
      content: this.buildExperienceLetterContent(employee, org, metadata),
    };
  }

  async getClearanceChecklist(id: string) {
    await this.findById(id);
    const assets = await this.prisma.assetAssignment.findMany({
      where: { employeeId: (await this.findById(id)).employeeId, returnedAt: null },
      include: { asset: true },
    });

    return {
      departments: [
        { department: 'IT', items: ['Email deactivation', 'System access revocation', 'Asset return'] },
        { department: 'Finance', items: ['Final settlement', 'Expense clearance', 'Payroll closure'] },
        { department: 'HR', items: ['Exit interview', 'Document collection', 'Benefits cessation'] },
        { department: 'Admin', items: ['ID card return', 'Access card return', 'Visitor pass deactivation'] },
      ],
      pendingAssets: assets.map(a => ({
        id: a.assetId,
        name: a.asset.name,
        code: a.asset.code,
        type: a.asset.type,
        serialNumber: a.asset.serialNumber,
      })),
    };
  }

  private calculateTenure(hireDate: Date | null | undefined, endDate: string | undefined): string {
    if (!hireDate || !endDate) return 'N/A';
    const start = new Date(hireDate);
    const end = new Date(endDate);
    const years = end.getFullYear() - start.getFullYear();
    const months = end.getMonth() - start.getMonth();
    return `${years} years ${months} months`;
  }

  private buildExperienceLetterContent(employee: any, org: any, metadata: any): string {
    return `This is to certify that ${employee.firstName} ${employee.lastName} was employed with ${org?.name || 'the organization'} from ${employee.hireDate?.toISOString().split('T')[0] || 'N/A'} to ${metadata.lastWorkingDay || 'N/A'}. During their tenure, they demonstrated professionalism and contributed to the organization's goals. We wish them the best in their future endeavors.`;
  }
}
