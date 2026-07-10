import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEventDto, UpdateEventDto, EventQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class CalendarService {
  private readonly logger = new Logger(CalendarService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEventDto) {
    const event = await this.prisma.document.create({
      data: {
        name: dto.title,
        fileName: `event-${Date.now()}.json`,
        type: 'OTHER' as any,
        category: 'OTHER' as any,
        description: dto.description,
        metadata: {
          type: 'calendar_event',
          title: dto.title,
          description: dto.description,
          startDate: dto.startDate,
          endDate: dto.endDate,
          isAllDay: dto.isAllDay || false,
          location: dto.location,
          meetingLink: dto.meetingLink,
          attendees: dto.attendees || [],
          createdById: dto.createdById,
        },
        organizationId: dto.organizationId,
      },
    });

    this.logger.log(`Calendar event created: ${event.id}`);
    return event;
  }

  async findAll(query: EventQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = {
      metadata: { path: ['type'], equals: 'calendar_event' },
      deletedAt: null,
    };
    if (query.organizationId) where.organizationId = query.organizationId;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.document.count({ where }),
    ]);

    const filtered = data.filter((d) => {
      const meta = d.metadata as any;
      if (query.startDate && meta.startDate && new Date(meta.startDate) < new Date(query.startDate)) return false;
      if (query.endDate && meta.endDate && new Date(meta.endDate) > new Date(query.endDate)) return false;
      return true;
    });

    return { data: filtered, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const event = await this.prisma.document.findFirst({
      where: { id, metadata: { path: ['type'], equals: 'calendar_event' }, deletedAt: null },
    });
    if (!event) throw new NotFoundException('Calendar event not found');
    return event;
  }

  async update(id: string, dto: UpdateEventDto) {
    await this.findById(id);
    const metadata = { ...dto };
    return this.prisma.document.update({
      where: { id },
      data: { name: dto.title || undefined, description: dto.description || undefined, metadata },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.document.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getUpcomingEvents(organizationId: string, days: number = 30) {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    const events = await this.prisma.document.findMany({
      where: {
        organizationId,
        metadata: { path: ['type'], equals: 'calendar_event' },
        deletedAt: null,
      },
    });

    return events.filter((e) => {
      const meta = e.metadata as any;
      const eventStart = meta.startDate ? new Date(meta.startDate) : null;
      return eventStart && eventStart >= startDate && eventStart <= endDate;
    }).sort((a, b) => {
      const aStart = new Date((a.metadata as any).startDate).getTime();
      const bStart = new Date((b.metadata as any).startDate).getTime();
      return aStart - bStart;
    });
  }

  async getHolidays(organizationId: string, year?: number) {
    const targetYear = year || new Date().getFullYear();
    const startDate = new Date(targetYear, 0, 1);
    const endDate = new Date(targetYear, 11, 31);

    return this.prisma.holiday.findMany({
      where: {
        organizationId,
        date: { gte: startDate, lte: endDate },
      },
      orderBy: { date: 'asc' },
    });
  }

  async createHoliday(organizationId: string, data: { name: string; date: string; type?: string; isRecurring?: boolean; isPaid?: boolean; description?: string }) {
    return this.prisma.holiday.create({
      data: {
        name: data.name,
        date: new Date(data.date),
        type: data.type,
        isRecurring: data.isRecurring || false,
        isPaid: data.isPaid ?? true,
        description: data.description,
        organizationId,
      },
    });
  }

  async updateHoliday(id: string, data: any) {
    const holiday = await this.prisma.holiday.findUnique({ where: { id } });
    if (!holiday) throw new NotFoundException('Holiday not found');

    return this.prisma.holiday.update({
      where: { id },
      data: {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
      },
    });
  }

  async deleteHoliday(id: string) {
    const holiday = await this.prisma.holiday.findUnique({ where: { id } });
    if (!holiday) throw new NotFoundException('Holiday not found');

    return this.prisma.holiday.delete({ where: { id } });
  }

  async syncCalendar(organizationId: string, integrationId: string) {
    const integration = await this.prisma.integration.findUnique({
      where: { id: integrationId },
    });
    if (!integration) throw new NotFoundException('Integration not found');

    this.logger.log(`Calendar sync initiated for organization ${organizationId} via integration ${integrationId}`);
    return {
      message: 'Calendar sync initiated',
      integrationId,
      organizationId,
      status: 'SYNCING',
    };
  }
}
