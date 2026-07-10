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
import { PerformanceService } from './performance.service';
import { CreateReviewDto, CreateGoalDto, CreateOkrDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Performance')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('performance')
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Post('reviews')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER')
  @ApiOperation({ summary: 'Create performance review' })
  createReview(@Body() dto: CreateReviewDto) {
    return this.performanceService.createReview(dto);
  }

  @Get('reviews')
  @ApiOperation({ summary: 'Get all performance reviews' })
  findAllReviews(@Query() query: any) {
    return this.performanceService.findAllReviews(query);
  }

  @Get('reviews/:id')
  @ApiOperation({ summary: 'Get performance review by ID' })
  findReviewById(@Param('id') id: string) {
    return this.performanceService.findReviewById(id);
  }

  @Patch('reviews/:id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER')
  @ApiOperation({ summary: 'Update performance review' })
  updateReview(@Param('id') id: string, @Body() dto: Partial<CreateReviewDto>) {
    return this.performanceService.updateReview(id, dto);
  }

  @Post('reviews/:id/submit')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER')
  @ApiOperation({ summary: 'Submit performance review' })
  submitReview(@Param('id') id: string) {
    return this.performanceService.submitReview(id);
  }

  @Post('goals')
  @ApiOperation({ summary: 'Create a goal' })
  createGoal(@Body() dto: CreateGoalDto) {
    return this.performanceService.createGoal(dto);
  }

  @Get('goals')
  @ApiOperation({ summary: 'Get all goals' })
  findAllGoals(@Query() query: any) {
    return this.performanceService.findAllGoals(query);
  }

  @Get('goals/:id')
  @ApiOperation({ summary: 'Get goal by ID' })
  findGoalById(@Param('id') id: string) {
    return this.performanceService.findGoalById(id);
  }

  @Patch('goals/:id')
  @ApiOperation({ summary: 'Update goal' })
  updateGoal(@Param('id') id: string, @Body() dto: Partial<CreateGoalDto>) {
    return this.performanceService.updateGoal(id, dto);
  }

  @Patch('goals/:id/progress')
  @ApiOperation({ summary: 'Update goal progress' })
  updateGoalProgress(@Param('id') id: string, @Body('progress') progress: number) {
    return this.performanceService.updateGoalProgress(id, progress);
  }

  @Post('okrs')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER')
  @ApiOperation({ summary: 'Create OKR' })
  createOkr(@Body() dto: CreateOkrDto) {
    return this.performanceService.createOkr(dto);
  }

  @Get('okrs')
  @ApiOperation({ summary: 'Get all OKRs' })
  findAllOkrs(@Query() query: any) {
    return this.performanceService.findAllOkrs(query);
  }

  @Get('okrs/:id')
  @ApiOperation({ summary: 'Get OKR by ID' })
  findOkrById(@Param('id') id: string) {
    return this.performanceService.findOkrById(id);
  }

  @Post('kpis')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create KPI' })
  createKpi(@Body() data: any) {
    return this.performanceService.createKpi(data);
  }

  @Get('kpis')
  @ApiOperation({ summary: 'Get all KPIs' })
  findAllKpis(@Query() query: any) {
    return this.performanceService.findAllKpis(query);
  }
}
