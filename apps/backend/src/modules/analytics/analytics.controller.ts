import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Analytics')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get dashboard summary' })
  getDashboard(@Query('organizationId') organizationId: string) {
    return this.analyticsService.getDashboardSummary(organizationId);
  }

  @Get('employees')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get employee statistics' })
  getEmployeeStats(@Query('organizationId') organizationId: string) {
    return this.analyticsService.getEmployeeStats(organizationId);
  }

  @Get('recruitment')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get recruitment statistics' })
  getRecruitmentStats(@Query('organizationId') organizationId: string) {
    return this.analyticsService.getRecruitmentStats(organizationId);
  }

  @Get('attendance')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get attendance statistics' })
  getAttendanceStats(
    @Query('organizationId') organizationId: string,
    @Query('fromDate') fromDate: string,
    @Query('toDate') toDate: string,
  ) {
    return this.analyticsService.getAttendanceStats(organizationId, fromDate, toDate);
  }

  @Get('leave')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get leave statistics' })
  getLeaveStats(
    @Query('organizationId') organizationId: string,
    @Query('year') year: number,
  ) {
    return this.analyticsService.getLeaveStats(organizationId, year || new Date().getFullYear());
  }

  @Get('performance')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get performance statistics' })
  getPerformanceStats(@Query('organizationId') organizationId: string) {
    return this.analyticsService.getPerformanceStats(organizationId);
  }
}
