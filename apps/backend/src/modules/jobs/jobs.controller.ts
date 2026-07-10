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
import { JobsService } from './jobs.service';
import { CreateJobDto, UpdateJobDto, JobQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a new job posting' })
  create(@Body() dto: CreateJobDto) {
    return this.jobsService.create(dto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all jobs' })
  findAll(@Query() query: JobQueryDto) {
    return this.jobsService.findAll(query);
  }

  @Get('published')
  @Public()
  @ApiOperation({ summary: 'Get published jobs' })
  getPublished(@Query() query: JobQueryDto) {
    return this.jobsService.getPublished(query);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get job by ID' })
  findById(@Param('id') id: string) {
    return this.jobsService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update job' })
  update(@Param('id') id: string, @Body() dto: UpdateJobDto) {
    return this.jobsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Close/delete job' })
  remove(@Param('id') id: string) {
    return this.jobsService.remove(id);
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Publish a job' })
  publish(@Param('id') id: string) {
    return this.jobsService.publish(id);
  }

  @Post(':id/close')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Close a job' })
  close(@Param('id') id: string) {
    return this.jobsService.close(id);
  }

  @Post(':id/views')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Increment job view count' })
  incrementViews(@Param('id') id: string) {
    return this.jobsService.incrementViews(id);
  }

  @Post(':id/generate-description')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Generate AI job description for existing job' })
  generateDescription(@Param('id') id: string) {
    return this.jobsService.generateDescription(id);
  }

  @Post('generate-description')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Generate AI job description from scratch' })
  generateDescriptionFromScratch(@Body() dto: { title: string; employmentType?: string; location?: string; skills?: string[]; department?: string }) {
    return this.jobsService.generateDescriptionFromScratch(dto);
  }
}
