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
import { CandidatesService } from './candidates.service';
import { CreateCandidateDto, UpdateCandidateDto, CandidateQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Candidates')
@Controller('candidates')
export class CandidatesController {
  constructor(private readonly candidatesService: CandidatesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a new candidate' })
  create(@Body() dto: CreateCandidateDto) {
    return this.candidatesService.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get all candidates' })
  findAll(@Query() query: CandidateQueryDto) {
    return this.candidatesService.findAll(query);
  }

  @Get('search/skills')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Search candidates by skills' })
  searchBySkills(
    @Query('skills') skills: string,
    @Query() query: CandidateQueryDto,
  ) {
    return this.candidatesService.searchBySkills(skills.split(','), query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get candidate by ID' })
  findById(@Param('id') id: string) {
    return this.candidatesService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update candidate' })
  update(@Param('id') id: string, @Body() dto: UpdateCandidateDto) {
    return this.candidatesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Delete candidate' })
  remove(@Param('id') id: string) {
    return this.candidatesService.remove(id);
  }

  @Post(':id/blacklist')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Blacklist candidate' })
  blacklist(@Param('id') id: string, @Body('reason') reason?: string) {
    return this.candidatesService.blacklist(id, reason);
  }

  @Post(':id/whitelist')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Remove blacklist from candidate' })
  whitelist(@Param('id') id: string) {
    return this.candidatesService.whitelist(id);
  }

  @Post(':id/parse-resume')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Parse resume for candidate' })
  parseResume(@Param('id') id: string) {
    return this.candidatesService.parseResume(id);
  }

  @Post('parse-resume')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'RECRUITER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Parse resume from URL and create/update candidate' })
  parseResumeFromUrl(@Body('url') url: string, @Body('organizationId') organizationId?: string) {
    return this.candidatesService.parseResumeFromUrl(url, organizationId);
  }
}
