import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateArticleDto, UpdateArticleDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class KnowledgeService {
  constructor(private readonly prisma: PrismaService) {}

  async createArticle(dto: CreateArticleDto) {
    const slug = dto.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const existing = await this.prisma.knowledgeArticle.findUnique({
      where: { slug },
    });
    if (existing) throw new ConflictException('Article with similar title exists');
    return this.prisma.knowledgeArticle.create({
      data: { ...dto, slug },
      include: { author: { select: { id: true, firstName: true, lastName: true } } },
    });
  }

  async findAllArticles(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { content: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.category) where.category = query.category;
    if (query.status) where.status = query.status;
    if (query.organizationId) where.organizationId = query.organizationId;

    const [data, total] = await Promise.all([
      this.prisma.knowledgeArticle.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          category: true,
          tags: true,
          status: true,
          views: true,
          helpfulCount: true,
          createdAt: true,
          author: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.knowledgeArticle.count({ where }),
    ]);
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findArticleById(id: string) {
    const article = await this.prisma.knowledgeArticle.findFirst({
      where: { id, deletedAt: null },
      include: { author: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
    });
    if (!article) throw new NotFoundException('Article not found');
    await this.prisma.knowledgeArticle.update({
      where: { id },
      data: { views: { increment: 1 } },
    });
    return article;
  }

  async findBySlug(slug: string) {
    const article = await this.prisma.knowledgeArticle.findFirst({
      where: { slug, deletedAt: null },
      include: { author: { select: { id: true, firstName: true, lastName: true } } },
    });
    if (!article) throw new NotFoundException('Article not found');
    return article;
  }

  async updateArticle(id: string, dto: UpdateArticleDto) {
    await this.findArticleById(id);
    return this.prisma.knowledgeArticle.update({ where: { id }, data: dto });
  }

  async removeArticle(id: string) {
    await this.findArticleById(id);
    return this.prisma.knowledgeArticle.update({
      where: { id },
      data: { status: 'ARCHIVED', deletedAt: new Date() },
    });
  }

  async publishArticle(id: string) {
    await this.findArticleById(id);
    return this.prisma.knowledgeArticle.update({
      where: { id },
      data: { status: 'PUBLISHED', publishedAt: new Date() },
    });
  }

  async markHelpful(id: string, helpful: boolean) {
    await this.findArticleById(id);
    return this.prisma.knowledgeArticle.update({
      where: { id },
      data: {
        helpfulCount: helpful ? { increment: 1 } : undefined,
        notHelpfulCount: !helpful ? { increment: 1 } : undefined,
      },
    });
  }

  // --- Policies ---
  async createPolicy(data: any) {
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return this.prisma.policy.create({
      data: { ...data, slug },
    });
  }

  async findAllPolicies(query: any) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.category) where.category = query.category;
    if (query.status) where.status = query.status;
    if (query.organizationId) where.organizationId = query.organizationId;

    const [data, total] = await Promise.all([
      this.prisma.policy.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      this.prisma.policy.count({ where }),
    ]);
    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findPolicyById(id: string) {
    const policy = await this.prisma.policy.findFirst({ where: { id, deletedAt: null } });
    if (!policy) throw new NotFoundException('Policy not found');
    return policy;
  }
}
