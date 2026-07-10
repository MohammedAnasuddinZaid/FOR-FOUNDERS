import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSurveyDto, UpdateSurveyDto, SurveyQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class SurveysService {
  private readonly logger = new Logger(SurveysService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSurveyDto) {
    const survey = await this.prisma.survey.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status || 'DRAFT',
        isAnonymous: dto.isAnonymous || false,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        maxResponses: dto.maxResponses,
        questions: { questions: [] } as any,
        metadata: dto.metadata,
        organizationId: dto.organizationId,
        departmentId: dto.departmentId,
      },
      include: {
        responses: { take: 0 },
      },
    });

    this.logger.log(`Survey created: ${survey.id}`);
    return survey;
  }

  async findAll(query: SurveyQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.status) where.status = query.status;
    if (query.organizationId) where.organizationId = query.organizationId;
    if (query.departmentId) where.departmentId = query.departmentId;

    const [data, total] = await Promise.all([
      this.prisma.survey.findMany({
        where,
        skip,
        take,
        include: {
          _count: { select: { responses: true } },
          department: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.survey.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const survey = await this.prisma.survey.findFirst({
      where: { id, deletedAt: null },
      include: {
        department: true,
        responses: {
          include: {
            employee: { select: { id: true, firstName: true, lastName: true } },
            user: { select: { id: true, firstName: true, lastName: true } },
          },
          orderBy: { submittedAt: 'desc' },
        },
        _count: { select: { responses: true } },
      },
    });
    if (!survey) throw new NotFoundException('Survey not found');
    return survey;
  }

  async update(id: string, dto: UpdateSurveyDto) {
    await this.findById(id);
    return this.prisma.survey.update({
      where: { id },
      data: {
        ...dto,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.survey.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async addQuestions(id: string, questions: any[]) {
    const survey = await this.findById(id);
    const existingQuestions = (survey.questions as any)?.questions || [];
    const updated = [...existingQuestions, ...questions];

    return this.prisma.survey.update({
      where: { id },
      data: { questions: { questions: updated } as any },
    });
  }

  async publish(id: string) {
    const survey = await this.findById(id);
    if (survey.status === 'ACTIVE') throw new BadRequestException('Survey is already active');

    return this.prisma.survey.update({
      where: { id },
      data: {
        status: 'ACTIVE',
        startDate: survey.startDate || new Date(),
      },
    });
  }

  async close(id: string) {
    await this.findById(id);
    return this.prisma.survey.update({
      where: { id },
      data: { status: 'CLOSED', endDate: new Date() },
    });
  }

  async submitResponse(surveyId: string, data: { answers: any; employeeId?: string; userId?: string; feedback?: string }) {
    const survey = await this.findById(surveyId);
    if (survey.status !== 'ACTIVE') throw new BadRequestException('Survey is not active');
    if (survey.endDate && new Date(survey.endDate) < new Date()) throw new BadRequestException('Survey has ended');

    if (survey.maxResponses) {
      const count = await this.prisma.surveyResponse.count({ where: { surveyId } });
      if (count >= survey.maxResponses) throw new BadRequestException('Survey response limit reached');
    }

    const response = await this.prisma.surveyResponse.create({
      data: {
        surveyId,
        answers: data.answers,
        feedback: data.feedback,
        employeeId: data.employeeId,
        userId: data.userId,
      },
    });

    const totalResponses = await this.prisma.surveyResponse.count({ where: { surveyId } });
    const scores = await this.calculateScores(surveyId);

    return { response, totalResponses, scores };
  }

  async getAnalytics(surveyId: string) {
    const survey = await this.findById(surveyId);
    const responses = survey.responses;
    const totalResponses = responses.length;

    const scores = await this.calculateScores(surveyId);

    return {
      survey: { id: survey.id, title: survey.title, status: survey.status },
      totalResponses,
      responseRate: survey.maxResponses ? Math.round((totalResponses / survey.maxResponses) * 100) : null,
      scores,
      responses: survey.isAnonymous ? totalResponses : responses,
      isAnonymous: survey.isAnonymous,
    };
  }

  async getPulseSurveyDefaults(organizationId: string, departmentId?: string) {
    return {
      title: 'Pulse Survey',
      description: 'Quick check on employee sentiment',
      type: 'pulse',
      isAnonymous: true,
      questions: [
        { id: 'q1', type: 'rating', text: 'How satisfied are you with your role?', scale: 1 },
        { id: 'q2', type: 'rating', text: 'How would you rate work-life balance?', scale: 2 },
        { id: 'q3', type: 'rating', text: 'Do you feel recognized for your work?', scale: 3 },
        { id: 'q4', type: 'rating', text: 'How is your relationship with your manager?', scale: 4 },
        { id: 'q5', type: 'text', text: 'Any additional feedback?' },
      ],
      frequency: 'weekly',
      organizationId,
      departmentId,
    };
  }

  async getEngagementSurveyDefaults(organizationId: string, departmentId?: string) {
    return {
      title: 'Employee Engagement Survey',
      description: 'Comprehensive engagement assessment',
      type: 'engagement',
      isAnonymous: true,
      questions: [
        { id: 'e1', type: 'rating', text: 'I am proud to work here', scale: 5 },
        { id: 'e2', type: 'rating', text: 'I would recommend this company as a great place to work', scale: 5 },
        { id: 'e3', type: 'rating', text: 'I have opportunities to learn and grow', scale: 5 },
        { id: 'e4', type: 'rating', text: 'My manager supports my development', scale: 5 },
        { id: 'e5', type: 'rating', text: 'I feel my work is meaningful', scale: 5 },
        { id: 'e6', type: 'rating', text: 'I receive timely feedback on my performance', scale: 5 },
        { id: 'e7', type: 'rating', text: 'The company communicates effectively', scale: 5 },
        { id: 'e8', type: 'text', text: 'What would make this a better workplace?' },
      ],
      organizationId,
      departmentId,
    };
  }

  private async calculateScores(surveyId: string) {
    const responses = await this.prisma.surveyResponse.findMany({
      where: { surveyId },
    });

    const allScores: number[] = [];
    for (const r of responses) {
      const answers = r.answers as any;
      if (answers && typeof answers === 'object') {
        for (const val of Object.values(answers)) {
          if (typeof val === 'number') allScores.push(val);
        }
      }
    }

    if (allScores.length === 0) return { average: null, max: null, min: null, count: 0 };

    return {
      average: Math.round((allScores.reduce((a, b) => a + b, 0) / allScores.length) * 100) / 100,
      max: Math.max(...allScores),
      min: Math.min(...allScores),
      count: allScores.length,
    };
  }
}
