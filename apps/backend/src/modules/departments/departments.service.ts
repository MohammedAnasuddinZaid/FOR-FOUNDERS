import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDepartmentDto, UpdateDepartmentDto, DepartmentQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class DepartmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDepartmentDto) {
    const existing = await this.prisma.department.findUnique({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException('Department code already exists');
    }
    return this.prisma.department.create({
      data: dto,
      include: {
        parent: { select: { id: true, name: true } },
        head: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async findAll(query: DepartmentQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.organizationId) where.organizationId = query.organizationId;
    if (query.parentId) where.parentId = query.parentId;

    const [data, total] = await Promise.all([
      this.prisma.department.findMany({
        where,
        skip,
        take,
        include: {
          parent: { select: { id: true, name: true } },
          head: { select: { id: true, firstName: true, lastName: true } },
          _count: { select: { employees: true, children: true } },
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.department.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const dept = await this.prisma.department.findFirst({
      where: { id, deletedAt: null },
      include: {
        parent: true,
        children: { where: { deletedAt: null } },
        head: { select: { id: true, firstName: true, lastName: true, email: true } },
        employees: {
          where: { status: 'ACTIVE' },
          select: { id: true, firstName: true, lastName: true, employeeCode: true },
        },
        _count: { select: { employees: true, jobs: true } },
      },
    });
    if (!dept) throw new NotFoundException('Department not found');
    return dept;
  }

  async update(id: string, dto: UpdateDepartmentDto) {
    await this.findById(id);
    return this.prisma.department.update({
      where: { id },
      data: dto,
      include: {
        parent: { select: { id: true, name: true } },
        head: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    const employeeCount = await this.prisma.employee.count({
      where: { departmentId: id, status: 'ACTIVE' },
    });
    if (employeeCount > 0) {
      throw new ConflictException('Cannot delete department with active employees');
    }
    return this.prisma.department.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  async getHierarchy(id: string) {
    const dept = await this.findById(id);
    return dept;
  }

  async getTree(organizationId: string) {
    const allDepts = await this.prisma.department.findMany({
      where: { organizationId, deletedAt: null, isActive: true },
      include: {
        head: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { employees: true } },
      },
      orderBy: { name: 'asc' },
    });

    const buildTree = (parentId: string | null): any[] => {
      return allDepts
        .filter((d) => d.parentId === parentId)
        .map((d) => ({
          ...d,
          children: buildTree(d.id),
        }));
    };

    return buildTree(null);
  }
}
