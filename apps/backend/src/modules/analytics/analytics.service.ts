import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getEmployeeStats(organizationId: string) {
    const [total, active, onLeave, terminated, byDepartment, byType] = await Promise.all([
      this.prisma.employee.count({ where: { organizationId } }),
      this.prisma.employee.count({ where: { organizationId, status: 'ACTIVE' } }),
      this.prisma.employee.count({ where: { organizationId, status: 'ON_LEAVE' } }),
      this.prisma.employee.count({ where: { organizationId, status: 'TERMINATED' } }),
      this.prisma.employee.groupBy({
        by: ['departmentId'],
        where: { organizationId, status: 'ACTIVE' },
        _count: true,
      }),
      this.prisma.employee.groupBy({
        by: ['employmentType'],
        where: { organizationId, status: 'ACTIVE' },
        _count: true,
      }),
    ]);

    return {
      total,
      active,
      onLeave,
      terminated,
      byDepartment,
      byType,
      headcountGrowth: await this.getHeadcountGrowth(organizationId),
    };
  }

  async getRecruitmentStats(organizationId: string) {
    const jobs = await this.prisma.job.findMany({
      where: { organizationId, deletedAt: null },
      include: { _count: { select: { applications: true } } },
    });

    const applications = await this.prisma.application.findMany({
      where: {
        job: { organizationId },
        deletedAt: null,
      },
      include: { job: { select: { title: true } } },
    });

    return {
      totalJobs: jobs.length,
      openJobs: jobs.filter((j) => j.status === 'PUBLISHED').length,
      totalApplications: applications.length,
      byStatus: {
        submitted: applications.filter((a) => a.status === 'SUBMITTED').length,
        screened: applications.filter((a) => a.status === 'SCREENING').length,
        interviewed: applications.filter((a) => a.status === 'INTERVIEWED').length,
        offered: applications.filter((a) => a.status === 'OFFER_MADE').length,
        hired: applications.filter((a) => a.status === 'HIRED').length,
        rejected: applications.filter((a) => a.status === 'REJECTED').length,
      },
      averageTimeToHire: await this.calculateAverageTimeToHire(organizationId),
    };
  }

  async getAttendanceStats(organizationId: string, fromDate: string, toDate: string) {
    const employees = await this.prisma.employee.findMany({
      where: { organizationId, status: 'ACTIVE' },
      select: { id: true },
    });
    const employeeIds = employees.map((e) => e.id);

    const records = await this.prisma.attendance.findMany({
      where: {
        employeeId: { in: employeeIds },
        date: {
          gte: new Date(fromDate),
          lte: new Date(toDate),
        },
        deletedAt: null,
      },
    });

    return {
      totalRecords: records.length,
      present: records.filter((r) => r.status === 'PRESENT').length,
      absent: records.filter((r) => r.status === 'ABSENT').length,
      late: records.filter((r) => r.status === 'LATE').length,
      wfh: records.filter((r) => r.status === 'WFH').length,
      averageHoursPerDay: records.length
        ? records.reduce((sum, r) => sum + (r.totalHours || 0), 0) / records.length
        : 0,
    };
  }

  async getLeaveStats(organizationId: string, year: number) {
    const employees = await this.prisma.employee.findMany({
      where: { organizationId },
      select: { id: true },
    });
    const employeeIds = employees.map((e) => e.id);

    const leaveRequests = await this.prisma.leaveRequest.findMany({
      where: {
        employeeId: { in: employeeIds },
        startDate: {
          gte: new Date(`${year}-01-01`),
          lte: new Date(`${year}-12-31`),
        },
        deletedAt: null,
      },
    });

    return {
      totalRequests: leaveRequests.length,
      approved: leaveRequests.filter((l) => l.status === 'APPROVED').length,
      pending: leaveRequests.filter((l) => l.status === 'PENDING').length,
      rejected: leaveRequests.filter((l) => l.status === 'REJECTED').length,
      totalDaysTaken: leaveRequests
        .filter((l) => l.status === 'APPROVED')
        .reduce((sum, l) => sum + (l.durationDays || 0), 0),
      byType: leaveRequests.reduce(
        (acc, l) => {
          acc[l.type] = (acc[l.type] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  }

  async getPerformanceStats(organizationId: string) {
    const reviews = await this.prisma.performanceReview.findMany({
      where: {
        employee: { organizationId },
        deletedAt: null,
      },
      select: { rating: true, score: true, type: true },
    });

    const completed = reviews.filter((r) => r.score !== null);
    return {
      totalReviews: reviews.length,
      completedReviews: completed.length,
      averageScore: completed.length
        ? completed.reduce((sum, r) => sum + (r.score || 0), 0) / completed.length
        : 0,
      byRating: completed.reduce(
        (acc, r) => {
          if (r.rating) acc[r.rating] = (acc[r.rating] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  }

  async getDashboardSummary(organizationId: string) {
    const [
      employeeStats,
      recruitmentStats,
      attendanceToday,
      pendingLeaves,
    ] = await Promise.all([
      this.getEmployeeStats(organizationId),
      this.getRecruitmentStats(organizationId),
      this.getAttendanceStats(organizationId, new Date().toISOString().split('T')[0], new Date().toISOString().split('T')[0]),
      this.prisma.leaveRequest.count({
        where: {
          employee: { organizationId },
          status: 'PENDING',
          deletedAt: null,
        },
      }),
    ]);

    return {
      employees: employeeStats,
      recruitment: recruitmentStats,
      attendance: attendanceToday,
      pendingLeaves,
    };
  }

  private async getHeadcountGrowth(organizationId: string) {
    const monthly = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      const count = await this.prisma.employee.count({
        where: {
          organizationId,
          hireDate: { lte: endOfMonth },
          OR: [
            { terminationDate: null },
            { terminationDate: { gte: startOfMonth } },
          ],
        },
      });
      monthly.push({
        month: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        count,
      });
    }
    return monthly;
  }

  private async calculateAverageTimeToHire(organizationId: string) {
    const hired = await this.prisma.application.findMany({
      where: {
        job: { organizationId },
        status: 'HIRED',
        deletedAt: null,
        appliedAt: { not: null },
      },
      select: { appliedAt: true, updatedAt: true },
    });
    if (hired.length === 0) return 0;
    const totalDays = hired.reduce((sum, app) => {
      const diff = app.updatedAt.getTime() - app.appliedAt.getTime();
      return sum + diff / (1000 * 60 * 60 * 24);
    }, 0);
    return Math.round(totalDays / hired.length);
  }
}
