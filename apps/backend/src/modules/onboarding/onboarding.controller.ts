import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OnboardingService } from './onboarding.service';
import { CreateOnboardingDto, UpdateOnboardingDto, OnboardingQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Onboarding')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create onboarding record for an employee' })
  create(@Body() dto: CreateOnboardingDto) {
    return this.onboardingService.create(dto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get all onboarding records' })
  findAll(@Query() query: OnboardingQueryDto) {
    return this.onboardingService.findAll(query);
  }

  @Get('templates')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get onboarding templates' })
  getTemplates() {
    return this.onboardingService.getTemplates();
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get onboarding record by ID' })
  findById(@Param('id') id: string) {
    return this.onboardingService.findById(id);
  }

  @Get(':id/welcome-portal')
  @ApiOperation({ summary: 'Generate welcome portal for onboarding' })
  generateWelcomePortal(@Param('id') id: string) {
    return this.onboardingService.generateWelcomePortal(id);
  }

  @Get(':id/provisioning')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get provisioning workflow' })
  getProvisioning(@Param('id') id: string) {
    return this.onboardingService.getProvisioningWorkflow(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update onboarding record' })
  update(@Param('id') id: string, @Body() dto: UpdateOnboardingDto) {
    return this.onboardingService.update(id, dto);
  }

  @Patch(':id/checklist')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update checklist item status' })
  updateChecklist(
    @Param('id') id: string,
    @Body('item') item: string,
    @Body('completed') completed: boolean,
  ) {
    return this.onboardingService.updateChecklist(id, item, completed);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete onboarding record' })
  remove(@Param('id') id: string) {
    return this.onboardingService.remove(id);
  }
}
