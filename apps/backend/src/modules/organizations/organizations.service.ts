import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrganizationDto, UpdateOrganizationDto, OrganizationQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOrganizationDto) {
    const existing = await this.prisma.organization.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Organization with this email already exists');
    }
    return this.prisma.organization.create({ data: dto });
  }

  async findAll(query: OrganizationQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await Promise.all([
      this.prisma.organization.findMany({
        where,
        skip,
        take,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.organization.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const org = await this.prisma.organization.findFirst({
      where: { id, deletedAt: null },
      include: {
        departments: true,
        locations: true,
        _count: { select: { users: true, employees: true, jobs: true } },
      },
    });
    if (!org) throw new NotFoundException('Organization not found');
    return org;
  }

  async update(id: string, dto: UpdateOrganizationDto) {
    await this.findById(id);
    return this.prisma.organization.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.organization.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  async getSettings(id: string) {
    const org = await this.findById(id);
    return org.settings || {};
  }

  async updateSettings(id: string, settings: Record<string, any>) {
    await this.findById(id);
    const org = await this.prisma.organization.findUnique({ where: { id } });
    const merged = { ...(org.settings as Record<string, any> || {}), ...settings };
    return this.prisma.organization.update({
      where: { id },
      data: { settings: merged },
    });
  }

  async getBranding(id: string) {
    const org = await this.findById(id);
    return org.branding || {};
  }

  async updateBranding(id: string, branding: Record<string, any>) {
    await this.findById(id);
    const org = await this.prisma.organization.findUnique({ where: { id } });
    const merged = { ...(org.branding as Record<string, any> || {}), ...branding };
    return this.prisma.organization.update({
      where: { id },
      data: { branding: merged },
    });
  }
}
