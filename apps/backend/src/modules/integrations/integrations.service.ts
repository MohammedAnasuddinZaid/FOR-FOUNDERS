import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateIntegrationDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class IntegrationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateIntegrationDto) {
    return this.prisma.integration.create({
      data: { ...dto, status: 'ACTIVE' },
    });
  }

  async findAll(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;
    if (query.organizationId) where.organizationId = query.organizationId;

    const [data, total] = await Promise.all([
      this.prisma.integration.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          name: true,
          type: true,
          status: true,
          isActive: true,
          lastSyncAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.integration.count({ where }),
    ]);
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const integration = await this.prisma.integration.findFirst({
      where: { id, deletedAt: null },
      include: { webhooks: true },
    });
    if (!integration) throw new NotFoundException('Integration not found');
    return integration;
  }

  async update(id: string, dto: Partial<CreateIntegrationDto>) {
    await this.findById(id);
    return this.prisma.integration.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.integration.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false, status: 'INACTIVE' },
    });
  }

  async sync(id: string) {
    const integration = await this.findById(id);
    return this.prisma.integration.update({
      where: { id },
      data: { lastSyncAt: new Date() },
    });
  }

  async createWebhook(data: {
    integrationId: string;
    name: string;
    url: string;
    secret?: string;
    events?: string[];
  }) {
    return this.prisma.webhook.create({
      data: {
        ...data,
        events: data.events || [],
      } as any,
    });
  }

  async getWebhooks(integrationId: string) {
    return this.prisma.webhook.findMany({
      where: { integrationId, deletedAt: null },
    });
  }

  async removeWebhook(id: string) {
    return this.prisma.webhook.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }
}
