import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInterviewDto, UpdateInterviewDto, InterviewQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';
import { InterviewStatus } from '@prisma/client';

@Injectable()
export class InterviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateInterviewDto) {
    return this.prisma.interview.create({
      data: {
        title: dto.title,
        type: dto.type,
        scheduledAt: new Date(dto.scheduledAt),
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        location: dto.location,
        meetingLink: dto.meetingLink,
        notes: dto.notes,
        duration: dto.duration,
        roundNumber: dto.roundNumber,
        jobId: dto.jobId,
        applicationId: dto.applicationId,
        candidateId: dto.candidateId,
        status: 'SCHEDULED',
      },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
        job: { select: { id: true, title: true } },
      },
    });
  }

  async findAll(query: InterviewQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.type) where.type = query.type;
    if (query.candidateId) where.candidateId = query.candidateId;
    if (query.jobId) where.jobId = query.jobId;
    if (query.applicationId) where.applicationId = query.applicationId;
    if (query.fromDate || query.toDate) {
      where.scheduledAt = {};
      if (query.fromDate) where.scheduledAt.gte = new Date(query.fromDate);
      if (query.toDate) where.scheduledAt.lte = new Date(query.toDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.interview.findMany({
        where,
        skip,
        take,
        include: {
          candidate: { select: { id: true, firstName: true, lastName: true, photo: true } },
          job: { select: { id: true, title: true } },
          rounds: true,
          _count: { select: { feedback: true } },
        },
        orderBy: { scheduledAt: 'asc' },
      }),
      this.prisma.interview.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const interview = await this.prisma.interview.findFirst({
      where: { id, deletedAt: null },
      include: {
        candidate: true,
        job: { include: { department: { select: { name: true } } } },
        application: {
          include: { candidate: { select: { id: true, firstName: true, lastName: true } } },
        },
        rounds: { orderBy: { orderIndex: 'asc' } },
        feedback: {
          include: { reviewer: { select: { id: true, firstName: true, lastName: true } } },
        },
        scorecards: true,
      },
    });
    if (!interview) throw new NotFoundException('Interview not found');
    return interview;
  }

  async update(id: string, dto: UpdateInterviewDto) {
    await this.findById(id);
    const data: any = { ...dto };
    if (dto.scheduledAt) data.scheduledAt = new Date(dto.scheduledAt);
    if (dto.startTime) data.startTime = new Date(dto.startTime);
    if (dto.endTime) data.endTime = new Date(dto.endTime);
    return this.prisma.interview.update({
      where: { id },
      data,
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.interview.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'CANCELLED' },
    });
  }

  async updateStatus(id: string, status: InterviewStatus) {
    await this.findById(id);
    return this.prisma.interview.update({ where: { id }, data: { status } });
  }

  async addFeedback(
    interviewId: string,
    reviewerId: string,
    feedback: { rating?: number; strengths?: string; weaknesses?: string; notes?: string; recommendation?: string },
  ) {
    await this.findById(interviewId);
    return this.prisma.interviewFeedback.create({
      data: {
        interviewId,
        reviewerId,
        ...feedback,
        isSubmitted: true,
        submittedAt: new Date(),
      },
      include: {
        reviewer: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async addScorecard(
    interviewId: string,
    scorecard: { category: string; criteria: string; score?: number; maxScore?: number; weight?: number; comments?: string },
  ) {
    await this.findById(interviewId);
    return this.prisma.interviewScorecard.create({
      data: { interviewId, ...scorecard },
    });
  }

  async getByCandidate(candidateId: string, query: InterviewQueryDto) {
    return this.findAll({ ...query, candidateId });
  }

  async getUpcoming(days: number = 7) {
    const now = new Date();
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return this.prisma.interview.findMany({
      where: {
        scheduledAt: { gte: now, lte: future },
        status: 'SCHEDULED',
        deletedAt: null,
      },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true } },
        job: { select: { id: true, title: true } },
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }
}
