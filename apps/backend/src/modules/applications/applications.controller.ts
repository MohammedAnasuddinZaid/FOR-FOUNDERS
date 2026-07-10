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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto, UpdateApplicationDto, ApplicationQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { PipelineStage, ApplicationStatus } from '@prisma/client';

@ApiTags('Applications')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Create a new application' })
  create(@Body() dto: CreateApplicationDto) {
    return this.applicationsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all applications' })
  findAll(@Query() query: ApplicationQueryDto) {
    return this.applicationsService.findAll(query);
  }

  @Get('pipeline/:jobId')
  @ApiOperation({ summary: 'Get application pipeline for a job' })
  getPipeline(@Param('jobId') jobId: string) {
    return this.applicationsService.getPipeline(jobId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get application by ID' })
  findById(@Param('id') id: string) {
    return this.applicationsService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Update application' })
  update(@Param('id') id: string, @Body() dto: UpdateApplicationDto) {
    return this.applicationsService.update(id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete application' })
  remove(@Param('id') id: string) {
    return this.applicationsService.remove(id);
  }

  @Patch(':id/stage')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Update application pipeline stage' })
  updateStage(
    @Param('id') id: string,
    @Body('stage') stage: PipelineStage,
  ) {
    return this.applicationsService.updateStage(id, stage);
  }

  @Patch(':id/status')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update application status' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: ApplicationStatus,
  ) {
    return this.applicationsService.updateStatus(id, status);
  }

  @Post(':id/score')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Score an application' })
  score(@Param('id') id: string) {
    return this.applicationsService.scoreApplication(id);
  }

  @Post('score/job/:jobId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Score all applications for a job' })
  scoreByJob(@Param('jobId') jobId: string) {
    return this.applicationsService.scoreApplicationsForJob(jobId);
  }

  @Post('score/candidate/:candidateId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Score all applications for a candidate' })
  scoreByCandidate(@Param('candidateId') candidateId: string) {
    return this.applicationsService.batchScore(candidateId);
  }
}
