import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto, CreateGoalDto, CreateOkrDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class PerformanceService {
  constructor(private readonly prisma: PrismaService) {}

  // --- Performance Reviews ---
  async createReview(dto: CreateReviewDto) {
    return this.prisma.performanceReview.create({
      data: {
        title: dto.title,
        type: dto.type,
        employeeId: dto.employeeId,
        reviewerId: dto.reviewerId,
        reviewPeriod: dto.reviewPeriod,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        maxScore: dto.maxScore || 5,
        status: 'DRAFT',
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true } },
        reviewer: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async findAllReviews(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.reviewerId) where.reviewerId = query.reviewerId;
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;

    const [data, total] = await Promise.all([
      this.prisma.performanceReview.findMany({
        where,
        skip,
        take,
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, photo: true } },
          reviewer: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.performanceReview.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findReviewById(id: string) {
    const review = await this.prisma.performanceReview.findFirst({
      where: { id, deletedAt: null },
      include: {
        employee: {
          include: { department: { select: { name: true } } },
        },
        reviewer: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    if (!review) throw new NotFoundException('Performance review not found');
    return review;
  }

  async updateReview(id: string, dto: Partial<CreateReviewDto>) {
    await this.findReviewById(id);
    return this.prisma.performanceReview.update({ where: { id }, data: dto });
  }

  async submitReview(id: string) {
    await this.findReviewById(id);
    return this.prisma.performanceReview.update({
      where: { id },
      data: { status: 'SUBMITTED', completedAt: new Date() },
    });
  }

  // --- Goals ---
  async createGoal(dto: CreateGoalDto) {
    return this.prisma.goal.create({
      data: dto,
      include: {
        employee: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async findAllGoals(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.teamId) where.teamId = query.teamId;
    if (query.status) where.status = query.status;
    if (query.category) where.category = query.category;

    const [data, total] = await Promise.all([
      this.prisma.goal.findMany({
        where,
        skip,
        take,
        include: {
          employee: { select: { id: true, firstName: true, lastName: true } },
          keyResults: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.goal.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findGoalById(id: string) {
    const goal = await this.prisma.goal.findFirst({
      where: { id, deletedAt: null },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true } },
        keyResults: { orderBy: { createdAt: 'asc' } },
        subGoals: true,
        parentGoal: { select: { id: true, title: true } },
      },
    });
    if (!goal) throw new NotFoundException('Goal not found');
    return goal;
  }

  async updateGoal(id: string, dto: Partial<CreateGoalDto>) {
    await this.findGoalById(id);
    return this.prisma.goal.update({ where: { id }, data: dto });
  }

  async updateGoalProgress(id: string, progress: number) {
    await this.findGoalById(id);
    return this.prisma.goal.update({
      where: { id },
      data: {
        progress,
        status: progress >= 100 ? 'COMPLETED' : 'ACTIVE',
        completedAt: progress >= 100 ? new Date() : null,
      },
    });
  }

  // --- OKRs ---
  async createOkr(dto: CreateOkrDto) {
    const { keyResults, ...okrData } = dto;
    return this.prisma.okr.create({
      data: {
        ...okrData,
        goals: keyResults?.length
          ? {
              create: keyResults.map((kr) => ({
                title: kr.title,
                keyResults: {
                  create: {
                    title: kr.title,
                    targetValue: kr.targetValue,
                    currentValue: kr.currentValue || 0,
                    weight: kr.weight || 1,
                  },
                },
              })),
            }
          : undefined,
      },
      include: { goals: { include: { keyResults: true } } },
    });
  }

  async findAllOkrs(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.type) where.type = query.type;
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.status) where.status = query.status;
    if (query.quarter) where.quarter = query.quarter;
    if (query.year) where.year = query.year;

    const [data, total] = await Promise.all([
      this.prisma.okr.findMany({
        where,
        skip,
        take,
        include: {
          goals: {
            include: { keyResults: true },
          },
        },
        orderBy: { year: 'desc' },
      }),
      this.prisma.okr.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOkrById(id: string) {
    const okr = await this.prisma.okr.findFirst({
      where: { id, deletedAt: null },
      include: {
        goals: {
          include: { keyResults: true },
        },
        employee: { select: { id: true, firstName: true, lastName: true } },
        department: { select: { id: true, name: true } },
      },
    });
    if (!okr) throw new NotFoundException('OKR not found');
    return okr;
  }

  async updateOkrProgress(id: string) {
    const okr = await this.findOkrById(id);
    const allGoalIds = okr.goals.map((g) => g.id);
    const allKrs = await this.prisma.keyResult.findMany({
      where: { goalId: { in: allGoalIds } },
    });
    if (allKrs.length === 0) return okr;
    const totalWeight = allKrs.reduce((sum, kr) => sum + kr.weight, 0);
    const weightedProgress = allKrs.reduce(
      (sum, kr) => sum + (kr.currentValue / (kr.targetValue || 1)) * kr.weight,
      0,
    );
    const progress = Math.round((weightedProgress / totalWeight) * 100);
    return this.prisma.okr.update({
      where: { id },
      data: { progress },
    });
  }

  // --- KPIs ---
  async createKpi(data: any) {
    return this.prisma.kpi.create({ data });
  }

  async findAllKpis(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.category) where.category = query.category;

    const [data, total] = await Promise.all([
      this.prisma.kpi.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      this.prisma.kpi.count({ where }),
    ]);
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }
}
