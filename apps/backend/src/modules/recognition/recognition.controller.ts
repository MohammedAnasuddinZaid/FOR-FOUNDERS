import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RecognitionService } from './recognition.service';
import { CreateRecognitionDto, UpdateRecognitionDto, RecognitionQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Recognition')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('recognition')
export class RecognitionController {
  constructor(private readonly recognitionService: RecognitionService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Create a recognition' })
  create(@Body() dto: CreateRecognitionDto) {
    return this.recognitionService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all recognitions' })
  findAll(@Query() query: RecognitionQueryDto) {
    return this.recognitionService.findAll(query);
  }

  @Get('badges')
  @ApiOperation({ summary: 'Get available badges' })
  getBadges() {
    return this.recognitionService.getBadges();
  }

  @Get('feed/:organizationId')
  @ApiOperation({ summary: 'Get recognition feed' })
  getFeed(@Param('organizationId') organizationId: string, @Query() query: RecognitionQueryDto) {
    return this.recognitionService.getFeed(organizationId, query);
  }

  @Get('analytics/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get recognition analytics' })
  getAnalytics(@Param('organizationId') organizationId: string) {
    return this.recognitionService.getAnalytics(organizationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get recognition by ID' })
  findById(@Param('id') id: string) {
    return this.recognitionService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update recognition' })
  update(@Param('id') id: string, @Body() dto: UpdateRecognitionDto) {
    return this.recognitionService.update(id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete recognition' })
  remove(@Param('id') id: string) {
    return this.recognitionService.remove(id);
  }
}
