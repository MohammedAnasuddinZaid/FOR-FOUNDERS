import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SurveysService } from './surveys.service';
import { CreateSurveyDto, UpdateSurveyDto, SurveyQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Surveys')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('surveys')
export class SurveysController {
  constructor(private readonly surveysService: SurveysService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create a survey' })
  create(@Body() dto: CreateSurveyDto) {
    return this.surveysService.create(dto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get all surveys' })
  findAll(@Query() query: SurveyQueryDto) {
    return this.surveysService.findAll(query);
  }

  @Get('pulse-defaults/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get pulse survey template' })
  getPulseDefaults(@Param('organizationId') organizationId: string, @Query('departmentId') departmentId?: string) {
    return this.surveysService.getPulseSurveyDefaults(organizationId, departmentId);
  }

  @Get('engagement-defaults/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get engagement survey template' })
  getEngagementDefaults(@Param('organizationId') organizationId: string, @Query('departmentId') departmentId?: string) {
    return this.surveysService.getEngagementSurveyDefaults(organizationId, departmentId);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Get survey by ID' })
  findById(@Param('id') id: string) {
    return this.surveysService.findById(id);
  }

  @Get(':id/analytics')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get survey analytics' })
  getAnalytics(@Param('id') id: string) {
    return this.surveysService.getAnalytics(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update survey' })
  update(@Param('id') id: string, @Body() dto: UpdateSurveyDto) {
    return this.surveysService.update(id, dto);
  }

  @Post(':id/questions')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Add questions to survey' })
  addQuestions(@Param('id') id: string, @Body('questions') questions: any[]) {
    return this.surveysService.addQuestions(id, questions);
  }

  @Post(':id/publish')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Publish survey' })
  publish(@Param('id') id: string) {
    return this.surveysService.publish(id);
  }

  @Post(':id/close')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Close survey' })
  close(@Param('id') id: string) {
    return this.surveysService.close(id);
  }

  @Post(':id/respond')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Submit survey response' })
  submitResponse(@Param('id') id: string, @Body() data: { answers: any; employeeId?: string; userId?: string; feedback?: string }) {
    return this.surveysService.submitResponse(id, data);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete survey' })
  remove(@Param('id') id: string) {
    return this.surveysService.remove(id);
  }
}
