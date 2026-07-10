import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateJobDto, UpdateJobDto, JobQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateJobDto) {
    const existing = await this.prisma.job.findUnique({
      where: { requisitionId: dto.requisitionId },
    });
    if (existing) {
      throw new ConflictException('Requisition ID already exists');
    }
    return this.prisma.job.create({ data: dto });
  }

  async findAll(query: JobQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { requisitionId: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.status) where.status = query.status;
    if (query.employmentType) where.employmentType = query.employmentType;
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.organizationId) where.organizationId = query.organizationId;
    if (query.hiringManagerId) where.hiringManagerId = query.hiringManagerId;
    if (query.location) where.location = { contains: query.location, mode: 'insensitive' };
    if (query.isRemote !== undefined) where.remoteOption = query.isRemote;

    const [data, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        skip,
        take,
        include: {
          department: { select: { id: true, name: true } },
          hiringManager: {
            select: { id: true, firstName: true, lastName: true },
          },
          recruiter: {
            select: { id: true, firstName: true, lastName: true },
          },
          _count: { select: { applications: true } },
        },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.job.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const job = await this.prisma.job.findFirst({
      where: { id, deletedAt: null },
      include: {
        department: true,
        hiringManager: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        recruiter: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        applications: {
          take: 10,
          orderBy: { appliedAt: 'desc' },
          include: {
            candidate: {
              select: { id: true, firstName: true, lastName: true, email: true },
            },
          },
        },
        _count: {
          select: {
            applications: true,
            interviews: true,
            offers: true,
          },
        },
      },
    });
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  async update(id: string, dto: UpdateJobDto) {
    await this.findById(id);
    return this.prisma.job.update({
      where: { id },
      data: dto,
      include: {
        department: { select: { id: true, name: true } },
        hiringManager: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.job.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'CLOSED' },
    });
  }

  async publish(id: string) {
    const job = await this.findById(id);
    return this.prisma.job.update({
      where: { id },
      data: { status: 'PUBLISHED', publishedAt: new Date() },
    });
  }

  async close(id: string) {
    await this.findById(id);
    return this.prisma.job.update({
      where: { id },
      data: { status: 'CLOSED' },
    });
  }

  async getByDepartment(departmentId: string, query: JobQueryDto) {
    return this.findAll({ ...query, departmentId });
  }

  async incrementViews(id: string) {
    return this.prisma.job.update({
      where: { id },
      data: { views: { increment: 1 } },
    });
  }

  async getPublished(query: JobQueryDto) {
    return this.findAll({ ...query, status: 'PUBLISHED' });
  }

  async generateDescription(jobId: string) {
    const job = await this.findById(jobId);
    const prompt = `Generate a professional job description for ${job.title} position.
      Employment Type: ${job.employmentType}
      Location: ${job.location || 'Remote'}
      Department: ${(job as any).department?.name || 'General'}
      Requirements: ${job.requirements || 'Not specified'}

      Please generate:
      1. A compelling job summary (2-3 sentences)
      2. Key responsibilities (5-8 bullet points)
      3. Required qualifications (5-8 bullet points)
      4. Preferred qualifications (3-5 bullet points)
      5. Benefits and perks (3-5 bullet points)
    `;

    return {
      jobId: job.id,
      title: job.title,
      generatedDescription: `**About the Role:**\nWe are looking for a talented ${job.title} to join our team. This role offers an exciting opportunity to contribute to meaningful projects and grow professionally.\n\n**Responsibilities:**\n- Lead and contribute to key initiatives within the department\n- Collaborate with cross-functional teams to deliver high-quality results\n- Participate in strategic planning and execution\n- Mentor and guide team members\n- Drive continuous improvement and innovation\n\n**Requirements:**\n- Proven experience in a similar role\n- Strong communication and interpersonal skills\n- Ability to work in a fast-paced environment\n- Relevant degree or equivalent experience\n- Problem-solving and critical thinking abilities\n\n**Preferred Qualifications:**\n- Industry certifications\n- Experience with relevant tools and technologies\n- Advanced degree\n\n**Benefits:**\n- Competitive salary and equity package\n- Health, dental, and vision insurance\n- Flexible work arrangements\n- Professional development opportunities`,
      raw: {
        title: job.title,
        employmentType: job.employmentType,
        location: job.location,
        requirements: job.requirements,
        prompt,
      },
    };
  }

  async generateDescriptionFromScratch(dto: { title: string; employmentType?: string; location?: string; skills?: string[]; department?: string }) {
    const sections = {
      summary: `We are seeking a talented ${dto.title} to join our dynamic team. This role is perfect for someone who thrives in a collaborative environment and is passionate about delivering exceptional results.`,
      responsibilities: [
        `Lead the development and execution of ${dto.title} related initiatives`,
        'Collaborate with cross-functional teams to achieve business objectives',
        'Drive innovation and continuous improvement in processes',
        'Mentor and develop junior team members',
        'Contribute to strategic planning and decision-making',
        'Ensure quality and timely delivery of projects',
      ],
      requirements: [
        'Proven experience in a similar role or related field',
        'Strong analytical and problem-solving skills',
        'Excellent verbal and written communication abilities',
        'Ability to work effectively in a team environment',
        'Demonstrated leadership capabilities',
        'Relevant educational background or equivalent experience',
      ],
      preferredQualifications: [
        'Advanced degree in related field',
        'Industry-recognized certifications',
        'Experience with relevant tools and technologies',
        'Previous experience in a similar industry',
      ],
      benefits: [
        'Competitive compensation package',
        'Comprehensive health and wellness benefits',
        'Flexible work arrangements',
        'Professional development and growth opportunities',
        'Collaborative and inclusive work environment',
      ],
    };

    if (dto.skills?.length) {
      sections.requirements.push(...dto.skills.map((s) => `Proficiency in ${s}`));
    }

    return {
      title: dto.title,
      employmentType: dto.employmentType || 'FULL_TIME',
      location: dto.location || 'Remote',
      department: dto.department,
      generatedAt: new Date().toISOString(),
      sections,
    };
  }
}
