import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRecognitionDto, UpdateRecognitionDto, RecognitionQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class RecognitionService {
  private readonly logger = new Logger(RecognitionService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRecognitionDto) {
    const givenBy = await this.prisma.user.findUnique({ where: { id: dto.givenById } });
    if (!givenBy) throw new NotFoundException('GivenBy user not found');

    const receivedBy = await this.prisma.user.findUnique({ where: { id: dto.receivedById } });
    if (!receivedBy) throw new NotFoundException('ReceivedBy user not found');

    const recognition = await this.prisma.recognition.create({
      data: dto as any,
      include: {
        givenBy: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        receivedBy: { select: { id: true, firstName: true, lastName: true, avatar: true } },
      },
    });

    this.logger.log(`Recognition created by ${dto.givenById} for ${dto.receivedById}`);
    return recognition;
  }

  async findAll(query: RecognitionQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { message: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.type) where.type = query.type;
    if (query.givenById) where.givenById = query.givenById;
    if (query.receivedById) where.receivedById = query.receivedById;
    if (query.organizationId) where.organizationId = query.organizationId;

    const [data, total] = await Promise.all([
      this.prisma.recognition.findMany({
        where,
        skip,
        take,
        include: {
          givenBy: { select: { id: true, firstName: true, lastName: true, avatar: true } },
          receivedBy: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.recognition.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const recognition = await this.prisma.recognition.findFirst({
      where: { id, deletedAt: null },
      include: {
        givenBy: { select: { id: true, firstName: true, lastName: true, avatar: true, email: true } },
        receivedBy: { select: { id: true, firstName: true, lastName: true, avatar: true, email: true } },
      },
    });
    if (!recognition) throw new NotFoundException('Recognition not found');
    return recognition;
  }

  async update(id: string, dto: UpdateRecognitionDto) {
    await this.findById(id);
    return this.prisma.recognition.update({
      where: { id },
      data: dto as any,
      include: {
        givenBy: { select: { id: true, firstName: true, lastName: true } },
        receivedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.recognition.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getFeed(organizationId: string, query: RecognitionQueryDto) {
    return this.findAll({ ...query, organizationId });
  }

  async getAnalytics(organizationId: string) {
    const [totalRecognitions, byType, topRecognizers, topReceivers, recent] = await Promise.all([
      this.prisma.recognition.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.recognition.groupBy({
        by: ['type'],
        _count: { id: true },
        where: { organizationId, deletedAt: null },
      }),
      this.prisma.recognition.groupBy({
        by: ['givenById'],
        _count: { id: true },
        where: { organizationId, deletedAt: null },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      this.prisma.recognition.groupBy({
        by: ['receivedById'],
        _count: { id: true },
        where: { organizationId, deletedAt: null },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      this.prisma.recognition.findMany({
        where: { organizationId, deletedAt: null },
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: {
          givenBy: { select: { id: true, firstName: true, lastName: true, avatar: true } },
          receivedBy: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        },
      }),
    ]);

    const topRecognizerIds = topRecognizers.map((r) => r.givenById);
    const topReceiverIds = topReceivers.map((r) => r.receivedById);
    const allUserIds = [...new Set([...topRecognizerIds, ...topReceiverIds])];
    const users = await this.prisma.user.findMany({
      where: { id: { in: allUserIds } },
      select: { id: true, firstName: true, lastName: true, avatar: true },
    });
    const userMap = new Map(users.map((u) => [u.id, u]));

    return {
      summary: { total: totalRecognitions },
      byType,
      topRecognizers: topRecognizers.map((r) => ({
        user: userMap.get(r.givenById),
        count: r._count.id,
      })),
      topReceivers: topReceivers.map((r) => ({
        user: userMap.get(r.receivedById),
        count: r._count.id,
      })),
      recent,
    };
  }

  async getBadges() {
    return [
      { id: 'star-performer', name: 'Star Performer', icon: '⭐', description: 'Outstanding performance' },
      { id: 'team-player', name: 'Team Player', icon: '🤝', description: 'Excellent collaboration' },
      { id: 'innovator', name: 'Innovator', icon: '💡', description: 'Innovative thinking' },
      { id: 'mentor', name: 'Mentor', icon: '🎓', description: 'Great mentorship' },
      { id: 'customer-hero', name: 'Customer Hero', icon: '🦸', description: 'Exceptional customer service' },
      { id: 'culture-champion', name: 'Culture Champion', icon: '🏆', description: 'Embodies company values' },
      { id: 'rockstar', name: 'Rockstar', icon: '🎸', description: 'Overall excellence' },
    ];
  }
}
