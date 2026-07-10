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
import { KnowledgeService } from './knowledge.service';
import { CreateArticleDto, UpdateArticleDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Knowledge')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('knowledge')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Post('articles')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create knowledge article' })
  createArticle(@Body() dto: CreateArticleDto) {
    return this.knowledgeService.createArticle(dto);
  }

  @Get('articles')
  @ApiOperation({ summary: 'Get all articles' })
  findAllArticles(@Query() query: any) {
    return this.knowledgeService.findAllArticles(query);
  }

  @Get('articles/:id')
  @ApiOperation({ summary: 'Get article by ID' })
  findArticleById(@Param('id') id: string) {
    return this.knowledgeService.findArticleById(id);
  }

  @Get('articles/slug/:slug')
  @ApiOperation({ summary: 'Get article by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.knowledgeService.findBySlug(slug);
  }

  @Patch('articles/:id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update article' })
  updateArticle(@Param('id') id: string, @Body() dto: UpdateArticleDto) {
    return this.knowledgeService.updateArticle(id, dto);
  }

  @Delete('articles/:id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'Archive article' })
  removeArticle(@Param('id') id: string) {
    return this.knowledgeService.removeArticle(id);
  }

  @Post('articles/:id/publish')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Publish article' })
  publishArticle(@Param('id') id: string) {
    return this.knowledgeService.publishArticle(id);
  }

  @Post('articles/:id/helpful')
  @ApiOperation({ summary: 'Mark article helpful or not' })
  markHelpful(@Param('id') id: string, @Body('helpful') helpful: boolean) {
    return this.knowledgeService.markHelpful(id, helpful);
  }

  @Post('policies')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'Create policy' })
  createPolicy(@Body() data: any) {
    return this.knowledgeService.createPolicy(data);
  }

  @Get('policies')
  @ApiOperation({ summary: 'Get all policies' })
  findAllPolicies(@Query() query: any) {
    return this.knowledgeService.findAllPolicies(query);
  }

  @Get('policies/:id')
  @ApiOperation({ summary: 'Get policy by ID' })
  findPolicyById(@Param('id') id: string) {
    return this.knowledgeService.findPolicyById(id);
  }
}
