import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Admin')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get system statistics' })
  getSystemStats() {
    return this.adminService.getSystemStats();
  }

  @Get('users-by-role')
  @ApiOperation({ summary: 'Get user counts by role' })
  getUsersByRole() {
    return this.adminService.getUsersByRole();
  }

  @Get('storage')
  @ApiOperation({ summary: 'Get storage usage' })
  getStorageUsage() {
    return this.adminService.getStorageUsage();
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Get active session count' })
  getActiveSessions() {
    return this.adminService.getActiveSessions();
  }

  @Get('recent-activity')
  @ApiOperation({ summary: 'Get recent system activity' })
  getRecentActivity(@Query('limit') limit?: number) {
    return this.adminService.getRecentActivity(limit || 20);
  }

  @Get('health')
  @ApiOperation({ summary: 'Get system health status' })
  getSystemHealth() {
    return this.adminService.getSystemHealth();
  }

  @Get('feature-flags')
  @ApiOperation({ summary: 'Get all feature flags' })
  getFeatureFlags(@Query('organizationId') organizationId?: string) {
    return this.adminService.getFeatureFlags(organizationId);
  }

  @Post('feature-flags')
  @ApiOperation({ summary: 'Toggle feature flag' })
  toggleFeatureFlag(@Body('key') key: string, @Body('enabled') enabled: boolean) {
    return this.adminService.toggleFeatureFlag(key, enabled);
  }

  @Post('cleanup')
  @ApiOperation({ summary: 'Cleanup old data' })
  cleanup(@Body('daysOld') daysOld?: number) {
    return this.adminService.cleanupOldData(daysOld || 90);
  }

  @Post('seed-demo')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Seed demo data for an organization' })
  seedDemoData(@Body('organizationId') organizationId: string) {
    return this.adminService.seedDemoData(organizationId);
  }
}
