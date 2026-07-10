import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCandidateDto, UpdateCandidateDto, CandidateQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class CandidatesService {
  private readonly logger = new Logger(CandidatesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCandidateDto) {
    const existing = await this.prisma.candidate.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Candidate with this email already exists');
    }
    return this.prisma.candidate.create({ data: dto });
  }

  async findAll(query: CandidateQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { headline: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.skill) {
      where.skills = { has: query.skill };
    }
    if (query.source) where.source = query.source;
    if (query.organizationId) where.organizationId = query.organizationId;
    if (query.blacklisted !== undefined) where.blacklisted = query.blacklisted;

    const [data, total] = await Promise.all([
      this.prisma.candidate.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          headline: true,
          currentCompany: true,
          currentPosition: true,
          skills: true,
          rating: true,
          source: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.candidate.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const candidate = await this.prisma.candidate.findFirst({
      where: { id, deletedAt: null },
      include: {
        applications: {
          include: {
            job: { select: { id: true, title: true, requisitionId: true } },
          },
          orderBy: { appliedAt: 'desc' },
        },
        interviews: {
          include: {
            job: { select: { id: true, title: true } },
          },
          orderBy: { scheduledAt: 'desc' },
        },
        offers: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!candidate) throw new NotFoundException('Candidate not found');
    return candidate;
  }

  async update(id: string, dto: UpdateCandidateDto) {
    await this.findById(id);
    return this.prisma.candidate.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.candidate.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async blacklist(id: string, reason?: string) {
    await this.findById(id);
    return this.prisma.candidate.update({
      where: { id },
      data: { blacklisted: true, blacklistReason: reason },
    });
  }

  async whitelist(id: string) {
    await this.findById(id);
    return this.prisma.candidate.update({
      where: { id },
      data: { blacklisted: false, blacklistReason: null },
    });
  }

  async searchBySkills(skills: string[], query: CandidateQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = {
      deletedAt: null,
      skills: { hasSome: skills },
    };
    if (query.organizationId) where.organizationId = query.organizationId;

    const [data, total] = await Promise.all([
      this.prisma.candidate.findMany({ where, skip, take }),
      this.prisma.candidate.count({ where }),
    ]);
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async parseResume(candidateId: string) {
    const candidate = await this.findById(candidateId);
    if (!candidate.resumeText && !candidate.resumeUrl) {
      throw new NotFoundException('No resume found for this candidate');
    }

    const resumeContent = candidate.resumeText || 'Resume available at: ' + candidate.resumeUrl;
    const extracted = await this.extractResumeData(resumeContent);

    return this.prisma.candidate.update({
      where: { id: candidateId },
      data: {
        skills: extracted.skills,
        totalExperience: extracted.totalExperience,
        headline: extracted.headline || candidate.headline,
        education: extracted.education,
        experience: extracted.experience,
        certifications: extracted.certifications,
      },
    });
  }

  async parseResumeFromUrl(url: string, organizationId?: string) {
    const extracted = await this.extractResumeData(url);

    const existingCandidate = extracted.email
      ? await this.prisma.candidate.findUnique({ where: { email: extracted.email } })
      : null;

    if (existingCandidate) {
      return this.prisma.candidate.update({
        where: { id: existingCandidate.id },
        data: {
          skills: [...new Set([...existingCandidate.skills, ...extracted.skills])],
          totalExperience: extracted.totalExperience || existingCandidate.totalExperience,
          headline: extracted.headline || existingCandidate.headline,
          resumeUrl: url,
          education: extracted.education || existingCandidate.education,
          experience: extracted.experience || existingCandidate.experience,
          certifications: [...new Set([...(existingCandidate.certifications || []), ...extracted.certifications])],
        },
      });
    }

    return this.prisma.candidate.create({
      data: {
        firstName: extracted.firstName || 'Unknown',
        lastName: extracted.lastName || 'Candidate',
        email: extracted.email || `candidate-${Date.now()}@placeholder.com`,
        phone: extracted.phone,
        headline: extracted.headline,
        skills: extracted.skills,
        totalExperience: extracted.totalExperience,
        education: extracted.education,
        experience: extracted.experience,
        certifications: extracted.certifications,
        resumeUrl: url,
        source: 'RESUME_UPLOAD',
        organizationId: organizationId,
      },
    });
  }

  private async extractResumeData(content: string) {
    const text = (content || '').toLowerCase();
    const emailMatch = content.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = content.match(/\+?[\d\s-]{7,15}/);

    const commonSkills = [
      'javascript', 'typescript', 'python', 'java', 'react', 'angular', 'node.js', 'nodejs',
      'sql', 'aws', 'docker', 'kubernetes', 'go', 'rust', 'c++', 'c#', '.net', 'php',
      'ruby', 'swift', 'kotlin', 'scala', 'terraform', 'jenkins', 'git', 'linux',
      'machine learning', 'data science', 'ai', 'rest api', 'graphql', 'mongodb',
      'postgresql', 'redis', 'kafka', 'rabbitmq', 'agile', 'scrum', 'project management',
      'leadership', 'communication', 'teamwork', 'problem solving', 'critical thinking',
    ];
    const extractedSkills = commonSkills.filter((skill) => text.includes(skill.toLowerCase()));

    const yrExpMatch = text.match(/(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s*)?experience/i);
    const totalExperience = yrExpMatch ? parseInt(yrExpMatch[1]) : undefined;

    return {
      firstName: this.extractName(content, 'first'),
      lastName: this.extractName(content, 'last'),
      email: emailMatch ? emailMatch[0] : undefined,
      phone: phoneMatch ? phoneMatch[0].trim() : undefined,
      headline: extractedSkills.slice(0, 5).join(', '),
      skills: extractedSkills,
      totalExperience,
      education: { parsed: true, source: 'resume' },
      experience: { parsed: true, source: 'resume' },
      certifications: [],
    };
  }

  private extractName(text: string, part: 'first' | 'last'): string | undefined {
    const lines = text.split('\n').filter((l) => l.trim().length > 0);
    if (lines.length > 0) {
      const words = lines[0].trim().split(/\s+/);
      if (words.length >= 2) {
        return part === 'first' ? words[0] : words[words.length - 1];
      }
      if (words.length === 1) return words[0];
    }
    return undefined;
  }
}
