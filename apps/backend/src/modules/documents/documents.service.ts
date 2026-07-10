import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDocumentDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDocumentDto) {
    return this.prisma.document.create({
      data: dto,
      include: {
        employee: { select: { id: true, firstName: true, lastName: true } },
        uploadedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async findAll(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null, isArchived: false };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { fileName: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.type) where.type = query.type;
    if (query.category) where.category = query.category;
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.organizationId) where.organizationId = query.organizationId;
    if (query.isConfidential !== undefined) where.isConfidential = query.isConfidential;

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          name: true,
          fileName: true,
          fileSize: true,
          mimeType: true,
          type: true,
          category: true,
          isConfidential: true,
          version: true,
          createdAt: true,
          employee: { select: { id: true, firstName: true, lastName: true } },
          uploadedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.document.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const doc = await this.prisma.document.findFirst({
      where: { id, deletedAt: null },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true } },
        uploadedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    if (!doc) throw new NotFoundException('Document not found');
    return doc;
  }

  async update(id: string, dto: Partial<CreateDocumentDto>) {
    await this.findById(id);
    return this.prisma.document.update({
      where: { id },
      data: { ...dto, version: { increment: 1 } },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.document.update({
      where: { id },
      data: { deletedAt: new Date(), isArchived: true },
    });
  }

  async archive(id: string) {
    await this.findById(id);
    return this.prisma.document.update({
      where: { id },
      data: { isArchived: true },
    });
  }

  async getByEmployee(employeeId: string, query: any) {
    return this.findAll({ ...query, employeeId });
  }

  async getByOrganization(organizationId: string, query: any) {
    return this.findAll({ ...query, organizationId });
  }
}
