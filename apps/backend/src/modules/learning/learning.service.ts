import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCourseDto, CreateEnrollmentDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class LearningService {
  constructor(private readonly prisma: PrismaService) {}

  async createCourse(dto: CreateCourseDto) {
    const existing = await this.prisma.course.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Course code already exists');
    return this.prisma.course.create({ data: dto });
  }

  async findAllCourses(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.status) where.status = query.status;
    if (query.level) where.level = query.level;
    if (query.category) where.category = query.category;
    if (query.organizationId) where.organizationId = query.organizationId;

    const [data, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        skip,
        take,
        include: { _count: { select: { enrollments: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.course.count({ where }),
    ]);
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findCourseById(id: string) {
    const course = await this.prisma.course.findFirst({
      where: { id, deletedAt: null },
      include: {
        enrollments: {
          include: {
            employee: { select: { id: true, firstName: true, lastName: true } },
          },
        },
        assessments: true,
        certificates: true,
      },
    });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async updateCourse(id: string, dto: Partial<CreateCourseDto>) {
    await this.findCourseById(id);
    return this.prisma.course.update({ where: { id }, data: dto });
  }

  async removeCourse(id: string) {
    await this.findCourseById(id);
    return this.prisma.course.update({
      where: { id },
      data: { status: 'ARCHIVED', deletedAt: new Date() },
    });
  }

  async publishCourse(id: string) {
    await this.findCourseById(id);
    return this.prisma.course.update({
      where: { id },
      data: { status: 'PUBLISHED', publishedAt: new Date() },
    });
  }

  async createEnrollment(dto: CreateEnrollmentDto) {
    if (!dto.employeeId && !dto.userId) {
      throw new NotFoundException('Either employeeId or userId is required');
    }
    const existing = await this.prisma.enrollment.findFirst({
      where: {
        courseId: dto.courseId,
        OR: [
          { employeeId: dto.employeeId },
          { userId: dto.userId },
        ],
      },
    });
    if (existing) throw new ConflictException('Already enrolled');
    return this.prisma.enrollment.create({
      data: {
        courseId: dto.courseId,
        employeeId: dto.employeeId,
        userId: dto.userId,
        status: 'NOT_STARTED',
      },
      include: {
        course: { select: { id: true, title: true, code: true } },
      },
    });
  }

  async findAllEnrollments(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = {};
    if (query.courseId) where.courseId = query.courseId;
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.status) where.status = query.status;

    const [data, total] = await Promise.all([
      this.prisma.enrollment.findMany({
        where,
        skip,
        take,
        include: {
          course: { select: { id: true, title: true, code: true } },
          employee: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.enrollment.count({ where }),
    ]);
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async updateEnrollmentProgress(id: string, progress: number) {
    const enrollment = await this.prisma.enrollment.findUnique({ where: { id } });
    if (!enrollment) throw new NotFoundException('Enrollment not found');
    const status = progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS';
    return this.prisma.enrollment.update({
      where: { id },
      data: {
        progress,
        status: status as any,
        startedAt: enrollment.startedAt || (progress > 0 ? new Date() : null),
        completedAt: progress >= 100 ? new Date() : null,
      },
    });
  }

  async createAssessment(data: any) {
    return this.prisma.assessment.create({ data });
  }

  async createCertificate(data: { courseId: string; employeeId?: string }) {
    const credentialId = `CERT-${data.courseId}-${data.employeeId || Date.now()}`;
    return this.prisma.certificate.create({
      data: { ...data, credentialId },
      include: {
        course: { select: { id: true, title: true } },
      },
    });
  }
}
