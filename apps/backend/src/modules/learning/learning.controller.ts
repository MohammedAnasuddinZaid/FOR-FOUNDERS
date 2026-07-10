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
import { LearningService } from './learning.service';
import { CreateCourseDto, CreateEnrollmentDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Learning')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('learning')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  @Post('courses')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create a new course' })
  createCourse(@Body() dto: CreateCourseDto) {
    return this.learningService.createCourse(dto);
  }

  @Get('courses')
  @ApiOperation({ summary: 'Get all courses' })
  findAllCourses(@Query() query: any) {
    return this.learningService.findAllCourses(query);
  }

  @Get('courses/:id')
  @ApiOperation({ summary: 'Get course by ID' })
  findCourseById(@Param('id') id: string) {
    return this.learningService.findCourseById(id);
  }

  @Patch('courses/:id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update course' })
  updateCourse(@Param('id') id: string, @Body() dto: Partial<CreateCourseDto>) {
    return this.learningService.updateCourse(id, dto);
  }

  @Delete('courses/:id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'Archive course' })
  removeCourse(@Param('id') id: string) {
    return this.learningService.removeCourse(id);
  }

  @Post('courses/:id/publish')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Publish course' })
  publishCourse(@Param('id') id: string) {
    return this.learningService.publishCourse(id);
  }

  @Post('enrollments')
  @ApiOperation({ summary: 'Enroll in a course' })
  createEnrollment(@Body() dto: CreateEnrollmentDto) {
    return this.learningService.createEnrollment(dto);
  }

  @Get('enrollments')
  @ApiOperation({ summary: 'Get all enrollments' })
  findAllEnrollments(@Query() query: any) {
    return this.learningService.findAllEnrollments(query);
  }

  @Patch('enrollments/:id/progress')
  @ApiOperation({ summary: 'Update enrollment progress' })
  updateEnrollmentProgress(@Param('id') id: string, @Body('progress') progress: number) {
    return this.learningService.updateEnrollmentProgress(id, progress);
  }

  @Post('assessments')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create assessment' })
  createAssessment(@Body() data: any) {
    return this.learningService.createAssessment(data);
  }

  @Post('certificates')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Issue certificate' })
  createCertificate(@Body() data: any) {
    return this.learningService.createCertificate(data);
  }
}
