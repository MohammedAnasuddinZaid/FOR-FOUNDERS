import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateWorkflowDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class WorkflowsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateWorkflowDto) {
    const { steps, ...workflowData } = dto;
    return this.prisma.workflow.create({
      data: {
        ...workflowData,
        status: 'DRAFT',
        steps: steps?.length
          ? {
              create: steps.map((s) => ({
                name: s.name,
                type: s.type,
                config: s.config,
                orderIndex: s.orderIndex || 0,
                isRequired: s.isRequired ?? true,
                assigneeId: s.assigneeId,
              })),
            }
          : undefined,
      },
      include: { steps: { orderBy: { orderIndex: 'asc' } } },
    });
  }

  async findAll(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.triggerType) where.triggerType = query.triggerType;
    if (query.organizationId) where.organizationId = query.organizationId;

    const [data, total] = await Promise.all([
      this.prisma.workflow.findMany({
        where,
        skip,
        take,
        include: {
          steps: { orderBy: { orderIndex: 'asc' } },
          _count: { select: { executions: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.workflow.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const workflow = await this.prisma.workflow.findFirst({
      where: { id, deletedAt: null },
      include: {
        steps: { orderBy: { orderIndex: 'asc' } },
        executions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });
    if (!workflow) throw new NotFoundException('Workflow not found');
    return workflow;
  }

  async update(id: string, dto: Partial<CreateWorkflowDto>) {
    await this.findById(id);
    const { steps, ...workflowData } = dto;
    if (steps) {
      await this.prisma.workflowStep.deleteMany({ where: { workflowId: id } });
      await this.prisma.workflowStep.createMany({
        data: steps.map((s) => ({
          workflowId: id,
          name: s.name,
          type: s.type,
          config: s.config,
          orderIndex: s.orderIndex || 0,
          isRequired: s.isRequired ?? true,
          assigneeId: s.assigneeId,
        })),
      });
    }
    return this.prisma.workflow.update({
      where: { id },
      data: workflowData,
      include: { steps: { orderBy: { orderIndex: 'asc' } } },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.workflow.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'ARCHIVED' },
    });
  }

  async activate(id: string) {
    await this.findById(id);
    return this.prisma.workflow.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });
  }

  async deactivate(id: string) {
    await this.findById(id);
    return this.prisma.workflow.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });
  }

  async execute(workflowId: string, input: any, initiatedById?: string) {
    const workflow = await this.findById(workflowId);
    return this.prisma.workflowExecution.create({
      data: {
        workflowId,
        input,
        status: 'PENDING',
        initiatedById,
      },
      include: { workflow: { select: { id: true, name: true, steps: true } } },
    });
  }

  async getExecutions(workflowId: string, query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { workflowId };
    if (query.status) where.status = query.status;

    const [data, total] = await Promise.all([
      this.prisma.workflowExecution.findMany({
        where,
        skip,
        take,
        include: {
          initiatedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.workflowExecution.count({ where }),
    ]);
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }
}
