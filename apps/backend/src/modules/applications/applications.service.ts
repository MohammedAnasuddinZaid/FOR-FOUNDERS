import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateApplicationDto, UpdateApplicationDto, ApplicationQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';
import { PipelineStage, ApplicationStatus } from '@prisma/client';

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateApplicationDto) {
    const existing = await this.prisma.application.findFirst({
      where: {
        candidateId: dto.candidateId,
        jobId: dto.jobId,
        deletedAt: null,
        status: { notIn: ['REJECTED', 'WITHDRAWN'] as ApplicationStatus[] },
      },
    });
    if (existing) {
      throw new ConflictException('Candidate already applied to this job');
    }
    return this.prisma.application.create({
      data: {
        ...dto,
        status: 'SUBMITTED',
      },
      include: {
        candidate: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        job: {
          select: { id: true, title: true, requisitionId: true },
        },
      },
    });
  }

  async findAll(query: ApplicationQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.currentStage) where.currentStage = query.currentStage;
    if (query.jobId) where.jobId = query.jobId;
    if (query.candidateId) where.candidateId = query.candidateId;
    if (query.source) where.source = query.source;

    const [data, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        skip,
        take,
        include: {
          candidate: {
            select: { id: true, firstName: true, lastName: true, email: true, photo: true },
          },
          job: {
            select: { id: true, title: true, requisitionId: true, department: { select: { name: true } } },
          },
        },
        orderBy: { appliedAt: 'desc' },
      }),
      this.prisma.application.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const app = await this.prisma.application.findFirst({
      where: { id, deletedAt: null },
      include: {
        candidate: true,
        job: {
          include: {
            department: true,
            hiringManager: {
              select: { id: true, firstName: true, lastName: true },
            },
          },
        },
        interviews: {
          include: {
            feedback: true,
            scorecards: true,
          },
          orderBy: { scheduledAt: 'asc' },
        },
        offers: true,
      },
    });
    if (!app) throw new NotFoundException('Application not found');
    return app;
  }

  async update(id: string, dto: UpdateApplicationDto) {
    await this.findById(id);
    return this.prisma.application.update({
      where: { id },
      data: { ...dto, lastActivityAt: new Date() },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true } },
        job: { select: { id: true, title: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.application.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'WITHDRAWN' },
    });
  }

  async updateStage(id: string, stage: PipelineStage) {
    await this.findById(id);
    return this.prisma.application.update({
      where: { id },
      data: { currentStage: stage, lastActivityAt: new Date() },
    });
  }

  async updateStatus(id: string, status: ApplicationStatus) {
    await this.findById(id);
    return this.prisma.application.update({
      where: { id },
      data: { status, lastActivityAt: new Date() },
    });
  }

  async getByJob(jobId: string, query: ApplicationQueryDto) {
    return this.findAll({ ...query, jobId });
  }

  async getByCandidate(candidateId: string, query: ApplicationQueryDto) {
    return this.findAll({ ...query, candidateId });
  }

  async getPipeline(jobId: string) {
    const stages = Object.values(PipelineStage);
    const pipeline = [];
    for (const stage of stages) {
      const count = await this.prisma.application.count({
        where: { jobId, currentStage: stage, deletedAt: null },
      });
      pipeline.push({ stage, count });
    }
    return pipeline;
  }

  async scoreApplication(id: string) {
    const app = await this.findById(id);
    const candidate = app.candidate;
    const job = app.job;

    let score = 0;
    const breakdown: Record<string, any> = {};

    const jobSkills = (job.skills as any) || {};
    const jobRequirements = (job.requirements || '').toLowerCase();
    const candidateSkills = candidate.skills || [];
    const candidateExp = candidate.experience as any;

    if (candidateSkills.length > 0) {
      const matchingSkills = candidateSkills.filter((s: string) => {
        const skillLower = s.toLowerCase();
        return (
          jobRequirements.includes(skillLower) ||
          JSON.stringify(jobSkills).toLowerCase().includes(skillLower)
        );
      });
      const skillScore = Math.min(30, (matchingSkills.length / Math.max(candidateSkills.length, 1)) * 30);
      score += skillScore;
      breakdown.skills = { matching: matchingSkills.length, total: candidateSkills.length, score: skillScore };
    }

    if (candidate.totalExperience) {
      const expScore = Math.min(25, (candidate.totalExperience / 10) * 25);
      score += expScore;
      breakdown.experience = { years: candidate.totalExperience, score: expScore };
    }

    if (candidate.education) {
      score += 15;
      breakdown.education = { score: 15 };
    }

    if (candidate.rating) {
      const ratingScore = (candidate.rating / 5) * 20;
      score += ratingScore;
      breakdown.rating = { value: candidate.rating, score: ratingScore };
    }

    if (candidate.headline) {
      const relevance = jobRequirements
        ? candidate.headline.toLowerCase().split(' ').filter((w: string) => jobRequirements.includes(w)).length > 0
          ? 1
          : 0.5
        : 0.5;
      score += 10 * relevance;
      breakdown.headline = { relevance, score: 10 * relevance };
    }

    const finalScore = Math.min(100, Math.round(score * 100) / 100);

    await this.prisma.application.update({
      where: { id },
      data: { fitScore: finalScore },
    });

    return {
      applicationId: id,
      candidateId: candidate.id,
      jobId: job.id,
      fitScore: finalScore,
      breakdown,
      rating: finalScore >= 80 ? 'HIGH' : finalScore >= 60 ? 'MEDIUM' : 'LOW',
    };
  }

  async scoreApplicationsForJob(jobId: string) {
    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job not found');

    const applications = await this.prisma.application.findMany({
      where: { jobId, deletedAt: null },
      include: { candidate: true },
    });

    const results = [];
    for (const app of applications) {
      const result = await this.scoreApplication(app.id);
      results.push(result);
    }

    return results.sort((a, b) => b.fitScore - a.fitScore);
  }

  async batchScore(candidateId: string) {
    const applications = await this.prisma.application.findMany({
      where: { candidateId, deletedAt: null },
      include: { job: true, candidate: true },
    });

    const results = [];
    for (const app of applications) {
      const result = await this.scoreApplication(app.id);
      results.push(result);
    }

    return results.sort((a, b) => b.fitScore - a.fitScore);
  }
}
