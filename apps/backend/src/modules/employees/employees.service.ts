import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEmployeeDto, UpdateEmployeeDto, EmployeeQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEmployeeDto) {
    const existing = await this.prisma.employee.findUnique({
      where: { employeeCode: dto.employeeCode },
    });
    if (existing) {
      throw new ConflictException('Employee code already exists');
    }
    const emailExists = await this.prisma.employee.findUnique({
      where: { email: dto.email },
    });
    if (emailExists) {
      throw new ConflictException('Email already in use');
    }
    return this.prisma.employee.create({
      data: dto,
      include: {
        department: { select: { id: true, name: true } },
        team: { select: { id: true, name: true } },
        location: { select: { id: true, name: true } },
      },
    });
  }

  async findAll(query: EmployeeQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = {};
    if (!query.includeInactive) {
      where.status = 'ACTIVE';
    }
    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { employeeCode: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.status) where.status = query.status;
    if (query.employmentType) where.employmentType = query.employmentType;
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.teamId) where.teamId = query.teamId;
    if (query.organizationId) where.organizationId = query.organizationId;

    const [data, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        skip,
        take,
        include: {
          department: { select: { id: true, name: true } },
          team: { select: { id: true, name: true } },
          location: { select: { id: true, name: true } },
          manager: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.employee.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const employee = await this.prisma.employee.findFirst({
      where: { id },
      include: {
        department: true,
        team: true,
        businessUnit: true,
        location: true,
        manager: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        subordinates: {
          select: { id: true, firstName: true, lastName: true, employeeCode: true },
        },
        user: {
          select: { id: true, email: true, role: true },
        },
      },
    });
    if (!employee) throw new NotFoundException('Employee not found');
    return employee;
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    await this.findById(id);
    return this.prisma.employee.update({
      where: { id },
      data: dto,
      include: {
        department: { select: { id: true, name: true } },
        team: { select: { id: true, name: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.employee.update({
      where: { id },
      data: { status: 'TERMINATED', deletedAt: new Date() },
    });
  }

  async getByDepartment(departmentId: string, query: EmployeeQueryDto) {
    return this.findAll({ ...query, departmentId });
  }

  async getByManager(managerId: string, query: EmployeeQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { managerId, status: 'ACTIVE' };
    const [data, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          employeeCode: true,
          firstName: true,
          lastName: true,
          email: true,
          photo: true,
          hireDate: true,
          department: { select: { id: true, name: true } },
        },
      }),
      this.prisma.employee.count({ where }),
    ]);
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async getHierarchy(id: string) {
    const employee = await this.findById(id);
    const directReports = await this.prisma.employee.findMany({
      where: { managerId: id, status: 'ACTIVE' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeCode: true,
        photo: true,
        department: { select: { name: true } },
      },
    });
    return {
      employee: {
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        employeeCode: employee.employeeCode,
      },
      manager: employee.manager,
      directReports,
    };
  }

  async getByOrganization(organizationId: string, query: EmployeeQueryDto) {
    return this.findAll({ ...query, organizationId });
  }
}
