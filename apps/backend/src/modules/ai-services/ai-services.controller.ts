import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AIServicesService } from './ai-services.service';
import { AiQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('AI Services')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('ai')
export class AIServicesController {
  constructor(private readonly aiServicesService: AIServicesService) {}

  @Post('chat')
  @ApiOperation({ summary: 'Send a message to AI assistant' })
  sendMessage(
    @CurrentUser('id') userId: string,
    @Body() dto: AiQueryDto,
  ) {
    return this.aiServicesService.sendMessage(
      userId,
      dto.message,
      dto.conversationId,
      dto.context,
    );
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get all conversations' })
  getConversations(@CurrentUser('id') userId: string) {
    return this.aiServicesService.getConversations(userId);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get conversation by ID' })
  getConversation(@Param('id') id: string) {
    return this.aiServicesService.getConversation(id);
  }

  @Delete('conversations/:id')
  @ApiOperation({ summary: 'Delete conversation' })
  deleteConversation(@Param('id') id: string) {
    return this.aiServicesService.deleteConversation(id);
  }

  @Post('analyze-resume')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Analyze a resume' })
  analyzeResume(@Body('resumeText') resumeText: string) {
    return this.aiServicesService.analyzeResume(resumeText);
  }

  @Post('match-candidate')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Match candidate to job' })
  matchCandidate(
    @Body('candidateId') candidateId: string,
    @Body('jobId') jobId: string,
  ) {
    return this.aiServicesService.matchCandidate(candidateId, jobId);
  }

  @Post('generate-job-description')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiOperation({ summary: 'Generate job description using AI' })
  generateJobDescription(
    @Body('title') title: string,
    @Body('requirements') requirements: string,
  ) {
    return this.aiServicesService.generateJobDescription(title, requirements);
  }

  @Get('performance-summary/:employeeId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER')
  @ApiOperation({ summary: 'Generate performance summary' })
  generatePerformanceSummary(@Param('employeeId') employeeId: string) {
    return this.aiServicesService.generatePerformanceSummary(employeeId);
  }
}
