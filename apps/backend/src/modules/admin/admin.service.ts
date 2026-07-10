import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getSystemStats() {
    const [
      organizations,
      users,
      employees,
      jobs,
      candidates,
      applications,
      departments,
      courses,
      documents,
    ] = await Promise.all([
      this.prisma.organization.count(),
      this.prisma.user.count(),
      this.prisma.employee.count(),
      this.prisma.job.count({ where: { deletedAt: null } }),
      this.prisma.candidate.count({ where: { deletedAt: null } }),
      this.prisma.application.count({ where: { deletedAt: null } }),
      this.prisma.department.count({ where: { deletedAt: null } }),
      this.prisma.course.count({ where: { deletedAt: null } }),
      this.prisma.document.count({ where: { deletedAt: null } }),
    ]);

    return {
      organizations,
      users,
      employees,
      jobs,
      candidates,
      applications,
      departments,
      courses,
      documents,
    };
  }

  async getUsersByRole() {
    return this.prisma.user.groupBy({
      by: ['role'],
      _count: true,
    });
  }

  async getStorageUsage() {
    const documents = await this.prisma.document.findMany({
      where: { deletedAt: null },
      select: { fileSize: true },
    });
    const totalBytes = documents.reduce((sum, d) => sum + (d.fileSize || 0), 0);
    return {
      totalDocuments: documents.length,
      totalBytes,
      totalMB: Math.round((totalBytes / (1024 * 1024)) * 100) / 100,
      totalGB: Math.round((totalBytes / (1024 * 1024 * 1024)) * 100) / 100,
    };
  }

  async getActiveSessions() {
    return this.prisma.userSession.count({
      where: { isActive: true, expiresAt: { gte: new Date() } },
    });
  }

  async getRecentActivity(limit: number = 20) {
    return this.prisma.auditLog.findMany({
      take: limit,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async cleanupOldData(daysOld: number = 90) {
    const cutoff = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);
    const deletedAuditLogs = await this.prisma.auditLog.deleteMany({
      where: { createdAt: { lt: cutoff } },
    });
    const deletedSessions = await this.prisma.userSession.deleteMany({
      where: { lastActivity: { lt: cutoff } },
    });
    return {
      deletedAuditLogs: deletedAuditLogs.count,
      deletedSessions: deletedSessions.count,
    };
  }

  async toggleFeatureFlag(key: string, enabled: boolean) {
    const flag = await this.prisma.featureFlag.findUnique({ where: { key } });
    if (flag) {
      return this.prisma.featureFlag.update({
        where: { key },
        data: { enabled },
      });
    }
    return this.prisma.featureFlag.create({
      data: { key, name: key, enabled },
    });
  }

  async getFeatureFlags(organizationId?: string) {
    const where: any = {};
    if (organizationId) where.organizationId = organizationId;
    return this.prisma.featureFlag.findMany({ where });
  }

  async getSystemHealth() {
    const dbHealthy = await this.prisma.$queryRaw`SELECT 1`.catch(() => false);
    return {
      status: dbHealthy ? 'healthy' : 'degraded',
      database: dbHealthy ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
    };
  }

  async seedDemoData(organizationId: string) {
    // Create departments
    const departments = await Promise.all([
      this.prisma.department.create({
        data: { name: 'Engineering', code: 'ENG', organizationId },
      }),
      this.prisma.department.create({
        data: { name: 'Marketing', code: 'MKT', organizationId },
      }),
      this.prisma.department.create({
        data: { name: 'Sales', code: 'SAL', organizationId },
      }),
      this.prisma.department.create({
        data: { name: 'Human Resources', code: 'HR', organizationId },
      }),
    ]);

    this.logger.log(`Created ${departments.length} departments`);
    return { departments: departments.length };
  }
}
