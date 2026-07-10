import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { AuditQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Audit')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get audit logs' })
  findAll(@Query() query: AuditQueryDto) {
    return this.auditService.findAll(query);
  }

  @Get('stats')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get audit statistics' })
  getStats() {
    return this.auditService.getStats();
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get audit log by ID' })
  findById(@Param('id') id: string) {
    return this.auditService.findById(id);
  }

  @Get('entity/:entity/:entityId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get entity change history' })
  getEntityHistory(
    @Param('entity') entity: string,
    @Param('entityId') entityId: string,
  ) {
    return this.auditService.getEntityHistory(entity, entityId);
  }

  @Get('user/:userId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get user activity' })
  getUserActivity(@Param('userId') userId: string, @Query() query: AuditQueryDto) {
    return this.auditService.getUserActivity(userId, query);
  }
}
