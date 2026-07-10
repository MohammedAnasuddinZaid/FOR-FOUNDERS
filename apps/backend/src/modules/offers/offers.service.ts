import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOfferDto, UpdateOfferDto, OfferQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class OffersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOfferDto) {
    const offer = await this.prisma.offer.create({
      data: {
        title: dto.title,
        baseSalary: dto.baseSalary,
        bonus: dto.bonus,
        equity: dto.equity,
        benefits: dto.benefits,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        offerLetterUrl: dto.offerLetterUrl,
        notes: dto.notes,
        jobId: dto.jobId,
        applicationId: dto.applicationId,
        candidateId: dto.candidateId,
        createdById: dto.createdById,
        status: 'DRAFT',
      },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true } },
        job: { select: { id: true, title: true } },
      },
    });

    if (dto.approverIds?.length) {
      await this.prisma.offerApproval.createMany({
        data: dto.approverIds.map((approverId) => ({
          offerId: offer.id,
          approverId,
          status: 'PENDING',
        })),
      });
    }

    return this.findById(offer.id);
  }

  async findAll(query: OfferQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.jobId) where.jobId = query.jobId;
    if (query.candidateId) where.candidateId = query.candidateId;
    if (query.applicationId) where.applicationId = query.applicationId;

    const [data, total] = await Promise.all([
      this.prisma.offer.findMany({
        where,
        skip,
        take,
        include: {
          candidate: { select: { id: true, firstName: true, lastName: true } },
          job: { select: { id: true, title: true } },
          approvals: {
            include: { approver: { select: { id: true, firstName: true, lastName: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.offer.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const offer = await this.prisma.offer.findFirst({
      where: { id, deletedAt: null },
      include: {
        candidate: true,
        job: { include: { department: { select: { name: true } } } },
        application: {
          include: { candidate: { select: { id: true, firstName: true, lastName: true } } },
        },
        approvals: {
          include: { approver: { select: { id: true, firstName: true, lastName: true, email: true } } },
        },
      },
    });
    if (!offer) throw new NotFoundException('Offer not found');
    return offer;
  }

  async update(id: string, dto: UpdateOfferDto) {
    await this.findById(id);
    const data: any = { ...dto };
    if (dto.startDate) data.startDate = new Date(dto.startDate);
    if (dto.expiryDate) data.expiryDate = new Date(dto.expiryDate);
    return this.prisma.offer.update({
      where: { id },
      data,
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true } },
        job: { select: { id: true, title: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.offer.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'WITHDRAWN' },
    });
  }

  async send(id: string) {
    await this.findById(id);
    return this.prisma.offer.update({
      where: { id },
      data: { status: 'SENT', sentAt: new Date() },
    });
  }

  async accept(id: string) {
    await this.findById(id);
    return this.prisma.offer.update({
      where: { id },
      data: { status: 'ACCEPTED', respondedAt: new Date() },
    });
  }

  async decline(id: string) {
    await this.findById(id);
    return this.prisma.offer.update({
      where: { id },
      data: { status: 'DECLINED', respondedAt: new Date() },
    });
  }

  async approve(offerId: string, approverId: string, comment?: string) {
    await this.findById(offerId);
    const approval = await this.prisma.offerApproval.findFirst({
      where: { offerId, approverId },
    });
    if (!approval) throw new NotFoundException('Approval record not found');

    await this.prisma.offerApproval.update({
      where: { id: approval.id },
      data: { status: 'APPROVED', comment, signedAt: new Date() },
    });

    const allApprovals = await this.prisma.offerApproval.findMany({
      where: { offerId },
    });
    const allApproved = allApprovals.every((a) => a.status === 'APPROVED');
    if (allApproved) {
      await this.prisma.offer.update({
        where: { id: offerId },
        data: { status: 'APPROVED' },
      });
    }

    return this.findById(offerId);
  }

  async reject(offerId: string, approverId: string, comment?: string) {
    await this.findById(offerId);
    const approval = await this.prisma.offerApproval.findFirst({
      where: { offerId, approverId },
    });
    if (!approval) throw new NotFoundException('Approval record not found');

    await this.prisma.offerApproval.update({
      where: { id: approval.id },
      data: { status: 'REJECTED', comment, signedAt: new Date() },
    });

    return this.prisma.offer.update({
      where: { id: offerId },
      data: { status: 'DECLINED' },
    });
  }
}
