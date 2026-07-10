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
import { InterviewsService } from './interviews.service';
import { CreateInterviewDto, UpdateInterviewDto, InterviewQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { InterviewStatus } from '@prisma/client';

@ApiTags('Interviews')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('interviews')
export class InterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Schedule a new interview' })
  create(@Body() dto: CreateInterviewDto) {
    return this.interviewsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all interviews' })
  findAll(@Query() query: InterviewQueryDto) {
    return this.interviewsService.findAll(query);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming interviews' })
  getUpcoming(@Query('days') days?: number) {
    return this.interviewsService.getUpcoming(days || 7);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get interview by ID' })
  findById(@Param('id') id: string) {
    return this.interviewsService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Update interview' })
  update(@Param('id') id: string, @Body() dto: UpdateInterviewDto) {
    return this.interviewsService.update(id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel interview' })
  remove(@Param('id') id: string) {
    return this.interviewsService.remove(id);
  }

  @Patch(':id/status')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER', 'INTERVIEWER')
  @ApiOperation({ summary: 'Update interview status' })
  updateStatus(@Param('id') id: string, @Body('status') status: InterviewStatus) {
    return this.interviewsService.updateStatus(id, status);
  }

  @Post(':id/feedback')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'INTERVIEWER')
  @ApiOperation({ summary: 'Add interview feedback' })
  addFeedback(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() feedback: any,
  ) {
    return this.interviewsService.addFeedback(id, userId, feedback);
  }

  @Post(':id/scorecard')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'INTERVIEWER')
  @ApiOperation({ summary: 'Add interview scorecard entry' })
  addScorecard(@Param('id') id: string, @Body() scorecard: any) {
    return this.interviewsService.addScorecard(id, scorecard);
  }
}
