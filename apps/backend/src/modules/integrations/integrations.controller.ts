import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IntegrationsService } from './integrations.service';
import { CreateIntegrationDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Integrations')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('integrations')
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Create a new integration' })
  create(@Body() dto: CreateIntegrationDto) {
    return this.integrationsService.create(dto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get all integrations' })
  findAll(@Query() query: any) {
    return this.integrationsService.findAll(query);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get integration by ID' })
  findById(@Param('id') id: string) {
    return this.integrationsService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Update integration' })
  update(@Param('id') id: string, @Body() dto: Partial<CreateIntegrationDto>) {
    return this.integrationsService.update(id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'Delete integration' })
  remove(@Param('id') id: string) {
    return this.integrationsService.remove(id);
  }

  @Post(':id/sync')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Trigger integration sync' })
  sync(@Param('id') id: string) {
    return this.integrationsService.sync(id);
  }

  @Post(':id/webhooks')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Create webhook for integration' })
  createWebhook(@Param('id') id: string, @Body() data: any) {
    return this.integrationsService.createWebhook({ integrationId: id, ...data });
  }

  @Get(':id/webhooks')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get webhooks for integration' })
  getWebhooks(@Param('id') id: string) {
    return this.integrationsService.getWebhooks(id);
  }

  @Delete('webhooks/:id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Delete webhook' })
  removeWebhook(@Param('id') id: string) {
    return this.integrationsService.removeWebhook(id);
  }
}
