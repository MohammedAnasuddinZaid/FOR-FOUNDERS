import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOnboardingDto, UpdateOnboardingDto, OnboardingQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class OnboardingService {
  private readonly logger = new Logger(OnboardingService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOnboardingDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: dto.employeeId },
      include: { department: true, organization: true },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    const onboarding = await this.prisma.document.create({
      data: {
        name: `Onboarding - ${employee.firstName} ${employee.lastName}`,
        fileName: `onboarding-${employee.id}.json`,
        type: 'OTHER' as any,
        category: 'EMPLOYMENT' as any,
        description: dto.notes,
        metadata: {
          type: 'onboarding',
          employeeId: dto.employeeId,
          departmentId: dto.departmentId || employee.departmentId,
          managerId: dto.managerId || employee.reportsToId,
          startDate: dto.startDate || employee.hireDate,
          templateId: dto.templateId,
          checklistItems: dto.checklistItems || this.getDefaultChecklist(),
          completedItems: [],
          welcomeData: dto.welcomeData || {},
          status: 'PENDING',
          notes: dto.notes,
        },
        organizationId: employee.organizationId,
        employeeId: dto.employeeId,
      },
    });

    if (dto.startDate || employee.hireDate) {
      await this.prisma.employee.update({
        where: { id: dto.employeeId },
        data: {
          status: 'PROBATION',
          hireDate: dto.startDate ? new Date(dto.startDate) : employee.hireDate,
        },
      });
    }

    this.logger.log(`Onboarding created for employee ${dto.employeeId}`);
    return onboarding;
  }

  async findAll(query: OnboardingQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = {
      metadata: { path: ['type'], equals: 'onboarding' },
      deletedAt: null,
    };

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        skip,
        take,
        include: {
          employee: {
            select: { id: true, firstName: true, lastName: true, email: true, status: true, departmentId: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.document.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const onboarding = await this.prisma.document.findFirst({
      where: { id, metadata: { path: ['type'], equals: 'onboarding' }, deletedAt: null },
      include: {
        employee: {
          include: {
            department: true,
            manager: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
    if (!onboarding) throw new NotFoundException('Onboarding record not found');
    return onboarding;
  }

  async update(id: string, dto: UpdateOnboardingDto) {
    const existing = await this.findById(id);
    const metadata = { ...(existing.metadata as any), ...dto };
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

  async updateChecklist(id: string, item: string, completed: boolean) {
    const onboarding = await this.findById(id);
    const metadata = onboarding.metadata as any;
    const completedItems = metadata.completedItems || [];
    if (completed) {
      if (!completedItems.includes(item)) completedItems.push(item);
    } else {
      const idx = completedItems.indexOf(item);
      if (idx >= 0) completedItems.splice(idx, 1);
    }
    const allComplete = (metadata.checklistItems || []).every((i: string) => completedItems.includes(i));
    return this.prisma.document.update({
      where: { id },
      data: {
        metadata: { ...metadata, completedItems, status: allComplete ? 'COMPLETED' : 'IN_PROGRESS' },
      },
    });
  }

  async generateWelcomePortal(employeeId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      include: { department: true, organization: true, manager: true },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    return {
      employee: {
        name: `${employee.firstName} ${employee.lastName}`,
        email: employee.email,
        position: employee.employeeCode,
      },
      department: employee.department?.name,
      manager: employee.manager ? `${employee.manager.firstName} ${employee.manager.lastName}` : null,
      organization: employee.organization?.name,
      startDate: employee.hireDate,
      resources: [
        { title: 'Employee Handbook', type: 'document' },
        { title: 'IT Setup Guide', type: 'guide' },
        { title: 'Benefits Overview', type: 'document' },
        { title: 'Team Roster', type: 'reference' },
      ],
      firstDayAgenda: this.getFirstDayAgenda(),
      firstWeekPlan: this.getFirstWeekPlan(),
      firstMonthPlan: this.getFirstMonthPlan(),
    };
  }

  async getProvisioningWorkflow(employeeId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      include: { department: true },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    return {
      employeeId: employee.id,
      employeeName: `${employee.firstName} ${employee.lastName}`,
      department: employee.department?.name,
      items: [
        { task: 'Email account creation', assignee: 'IT', status: 'PENDING' },
        { task: 'Hardware allocation', assignee: 'IT', status: 'PENDING' },
        { task: 'Software access provisioning', assignee: 'IT', status: 'PENDING' },
        { task: 'Building access card', assignee: 'Admin', status: 'PENDING' },
        { task: 'Workstation setup', assignee: 'IT', status: 'PENDING' },
        { task: 'HR system onboarding', assignee: 'HR', status: 'PENDING' },
        { task: 'Payroll setup', assignee: 'Finance', status: 'PENDING' },
        { task: 'Benefits enrollment', assignee: 'HR', status: 'PENDING' },
        { task: 'Orientation scheduling', assignee: 'HR', status: 'PENDING' },
        { task: 'Buddy assignment', assignee: 'HR', status: 'PENDING' },
      ],
    };
  }

  async getTemplates() {
    return [
      {
        id: 'std-eng',
        name: 'Standard Engineering',
        department: 'Engineering',
        duration: '30 days',
        checklist: this.getEngineeringChecklist(),
      },
      {
        id: 'std-sales',
        name: 'Standard Sales',
        department: 'Sales',
        duration: '30 days',
        checklist: this.getSalesChecklist(),
      },
      {
        id: 'std-hr',
        name: 'Standard HR',
        department: 'Human Resources',
        duration: '30 days',
        checklist: this.getHrChecklist(),
      },
      {
        id: 'executive',
        name: 'Executive Onboarding',
        department: 'Executive',
        duration: '90 days',
        checklist: this.getExecutiveChecklist(),
      },
    ];
  }

  private getDefaultChecklist(): string[] {
    return [
      'Complete personal information',
      'Sign employment contract',
      'IT account setup',
      'Benefits enrollment',
      'Orientation attendance',
      'Department introduction',
      'Policy acknowledgment',
    ];
  }

  private getEngineeringChecklist(): string[] {
    return [
      'Development environment setup',
      'Code repository access',
      'CI/CD pipeline introduction',
      'Code review process walkthrough',
      'Architecture overview session',
      'Sprint planning introduction',
      'Tech stack documentation review',
      'First pull request submission',
    ];
  }

  private getSalesChecklist(): string[] {
    return [
      'CRM system access',
      'Sales playbook review',
      'Product training',
      'Pipeline management training',
      'Client introduction calls',
      'Sales tool setup',
      'Commission structure overview',
      'First deal shadowing',
    ];
  }

  private getHrChecklist(): string[] {
    return [
      'HRIS system access',
      'Payroll system training',
      'Benefits administration training',
      'Compliance documentation review',
      'Employee file management',
      'Recruitment tools access',
      'Policy and procedure review',
      'Stakeholder introductions',
    ];
  }

  private getExecutiveChecklist(): string[] {
    return [
      'Board introduction',
      'Executive team meetings',
      'Strategic plan review',
      'Budget and financial review',
      'Organizational overview',
      'Key customer meetings',
      'Leadership assessment',
      '90-day plan development',
    ];
  }

  private getFirstDayAgenda() {
    return [
      { time: '09:00', activity: 'Welcome and office tour' },
      { time: '10:00', activity: 'HR orientation and paperwork' },
      { time: '11:00', activity: 'IT setup and systems access' },
      { time: '12:00', activity: 'Lunch with team' },
      { time: '13:00', activity: 'Department introduction' },
      { time: '15:00', activity: 'Role and expectations discussion' },
      { time: '16:30', activity: 'Workspace setup and review' },
    ];
  }

  private getFirstWeekPlan() {
    return [
      { day: 'Day 1', focus: 'Orientation, paperwork, IT setup' },
      { day: 'Day 2', focus: 'Team introductions, project overview' },
      { day: 'Day 3', focus: 'Training on tools and processes' },
      { day: 'Day 4', focus: 'Shadow team members, attend meetings' },
      { day: 'Day 5', focus: 'First week review, next steps planning' },
    ];
  }

  private getFirstMonthPlan() {
    return [
      { week: 'Week 1', focus: 'Orientation and onboarding' },
      { week: 'Week 2', focus: 'Role immersion and training' },
      { week: 'Week 3', focus: 'Independent contributions begin' },
      { week: 'Week 4', focus: 'First month review and feedback' },
    ];
  }
}
