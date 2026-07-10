import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OffboardingService } from './offboarding.service';
import { CreateOffboardingDto, UpdateOffboardingDto, OffboardingQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Offboarding')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('offboarding')
export class OffboardingController {
  constructor(private readonly offboardingService: OffboardingService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Initiate offboarding for an employee' })
  create(@Body() dto: CreateOffboardingDto) {
    return this.offboardingService.create(dto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get all offboarding records' })
  findAll(@Query() query: OffboardingQueryDto) {
    return this.offboardingService.findAll(query);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get offboarding record by ID' })
  findById(@Param('id') id: string) {
    return this.offboardingService.findById(id);
  }

  @Get(':id/clearance')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get clearance checklist' })
  getClearance(@Param('id') id: string) {
    return this.offboardingService.getClearanceChecklist(id);
  }

  @Get(':id/experience-letter')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Generate experience/relieving letter' })
  generateLetter(@Param('id') id: string) {
    return this.offboardingService.generateExperienceLetter(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update offboarding record' })
  update(@Param('id') id: string, @Body() dto: UpdateOffboardingDto) {
    return this.offboardingService.update(id, dto);
  }

  @Post(':id/resignation')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Submit resignation for employee' })
  submitResignation(
    @Param('id') id: string,
    @Body('lastWorkingDay') lastWorkingDay: string,
    @Body('reason') reason: string,
  ) {
    return this.offboardingService.submitResignation(id, lastWorkingDay, reason);
  }

  @Post(':id/exit-interview')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Complete exit interview' })
  completeExitInterview(
    @Param('id') id: string,
    @Body() data: Record<string, any>,
  ) {
    return this.offboardingService.completeExitInterview(id, data);
  }

  @Patch(':id/clearance')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'IT_ADMIN')
  @ApiOperation({ summary: 'Update clearance status' })
  updateClearance(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('notes') notes?: string,
  ) {
    return this.offboardingService.updateClearance(id, status, notes);
  }

  @Patch(':id/knowledge-transfer')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update knowledge transfer status' })
  updateKnowledgeTransfer(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('notes') notes?: string,
  ) {
    return this.offboardingService.updateKnowledgeTransfer(id, status, notes);
  }

  @Patch(':id/assets')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'IT_ADMIN')
  @ApiOperation({ summary: 'Update asset collection status' })
  updateAssetCollection(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('notes') notes?: string,
  ) {
    return this.offboardingService.updateAssetCollection(id, status, notes);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete offboarding record' })
  remove(@Param('id') id: string) {
    return this.offboardingService.remove(id);
  }
}
