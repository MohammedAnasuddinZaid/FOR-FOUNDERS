import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    userId: string;
    title: string;
    message?: string;
    type?: string;
    channel?: string;
    priority?: string;
    link?: string;
    metadata?: any;
  }) {
    return this.prisma.notification.create({ data: data as any });
  }

  async findAll(query: NotificationQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = {};
    if (query.userId) where.userId = query.userId;
    if (query.isRead !== undefined) where.isRead = query.isRead;
    if (query.type) where.type = query.type;
    if (query.channel) where.channel = query.channel;
    if (query.priority) where.priority = query.priority;

    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    return this.prisma.notification.findUnique({ where: { id } });
  }

  async markAsRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async archive(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isArchived: true },
    });
  }

  async getUnreadCount(userId: string) {
    return this.prisma.notification.count({
      where: { userId, isRead: false, isArchived: false },
    });
  }

  async getPreferences(userId: string) {
    return this.prisma.notificationPreference.findMany({
      where: { userId },
    });
  }

  async updatePreference(userId: string, channel: string, data: any) {
    const pref = await this.prisma.notificationPreference.findUnique({
      where: { userId_channel: { userId, channel: channel as any } },
    });
    if (pref) {
      return this.prisma.notificationPreference.update({
        where: { id: pref.id },
        data,
      });
    }
    return this.prisma.notificationPreference.create({
      data: { userId, channel: channel as any, ...data },
    });
  }

  async sendBulk(userIds: string[], data: {
    title: string;
    message?: string;
    type?: string;
    channel?: string;
    priority?: string;
    link?: string;
  }) {
    return this.prisma.notification.createMany({
      data: userIds.map((userId) => ({
        userId,
        ...data,
      }) as any),
    });
  }
}
