import { Injectable, NotFoundException, ConflictException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAssetDto, UpdateAssetDto, AssetQueryDto } from './dto';
import { parsePagination, buildPaginationMeta } from '../../common/helpers';

@Injectable()
export class AssetsService {
  private readonly logger = new Logger(AssetsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAssetDto) {
    const existing = await this.prisma.asset.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Asset code already exists');

    return this.prisma.asset.create({ data: dto as any });
  }

  async findAll(query: AssetQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
        { serialNumber: { contains: query.search, mode: 'insensitive' } },
        { model: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;
    if (query.location) where.location = { contains: query.location, mode: 'insensitive' };

    const [data, total] = await Promise.all([
      this.prisma.asset.findMany({
        where,
        skip,
        take,
        include: {
          assignments: {
            where: { returnedAt: null },
            include: {
              employee: { select: { id: true, firstName: true, lastName: true } },
            },
            take: 1,
          },
        },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.asset.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const asset = await this.prisma.asset.findFirst({
      where: { id, deletedAt: null },
      include: {
        assignments: {
          include: {
            employee: { select: { id: true, firstName: true, lastName: true, email: true } },
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
          orderBy: { assignedAt: 'desc' },
        },
      },
    });
    if (!asset) throw new NotFoundException('Asset not found');
    return asset;
  }

  async update(id: string, dto: UpdateAssetDto) {
    await this.findById(id);
    return this.prisma.asset.update({
      where: { id },
      data: dto as any,
      include: { assignments: { take: 1, orderBy: { assignedAt: 'desc' } } },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.asset.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'RETIRED' },
    });
  }

  async assignAsset(assetId: string, employeeId: string, notes?: string) {
    const asset = await this.findById(assetId);
    if (asset.status !== 'AVAILABLE') throw new BadRequestException('Asset is not available');

    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });
    if (!employee) throw new NotFoundException('Employee not found');

    const [assignment] = await this.prisma.$transaction([
      this.prisma.assetAssignment.create({
        data: { assetId, employeeId, notes, assignedAt: new Date() },
        include: {
          asset: true,
          employee: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
      this.prisma.asset.update({
        where: { id: assetId },
        data: { status: 'ASSIGNED' },
      }),
    ]);

    this.logger.log(`Asset ${assetId} assigned to employee ${employeeId}`);
    return assignment;
  }

  async returnAsset(assignmentId: string, condition?: string) {
    const assignment = await this.prisma.assetAssignment.findUnique({
      where: { id: assignmentId },
      include: { asset: true },
    });
    if (!assignment) throw new NotFoundException('Assignment not found');
    if (assignment.returnedAt) throw new BadRequestException('Asset already returned');

    await this.prisma.$transaction([
      this.prisma.assetAssignment.update({
        where: { id: assignmentId },
        data: { returnedAt: new Date(), condition: condition || 'RETURNED' },
      }),
      this.prisma.asset.update({
        where: { id: assignment.assetId },
        data: { status: 'AVAILABLE' },
      }),
    ]);

    this.logger.log(`Asset ${assignment.assetId} returned`);
    return { message: 'Asset returned successfully' };
  }

  async getInventory(query: AssetQueryDto) {
    const { skip, take, page, limit } = parsePagination(query);
    const where: any = { deletedAt: null };

    const [byType, byStatus, recent, total] = await Promise.all([
      this.prisma.asset.groupBy({ by: ['type'], _count: { id: true }, where }),
      this.prisma.asset.groupBy({ by: ['status'], _count: { id: true }, where }),
      this.prisma.asset.findMany({ where, take: 5, orderBy: { createdAt: 'desc' } }),
      this.prisma.asset.count({ where }),
    ]);

    return {
      summary: { total, byType, byStatus },
      recent,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getAssetHistory(assetId: string) {
    await this.findById(assetId);
    return this.prisma.assetAssignment.findMany({
      where: { assetId },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { assignedAt: 'desc' },
    });
  }

  async getEmployeeAssets(employeeId: string) {
    return this.prisma.assetAssignment.findMany({
      where: { employeeId, returnedAt: null },
      include: { asset: true },
    });
  }

  async maintainAsset(id: string) {
    await this.findById(id);
    return this.prisma.asset.update({
      where: { id },
      data: { status: 'MAINTENANCE' },
    });
  }

  async retireAsset(id: string) {
    await this.findById(id);
    return this.prisma.asset.update({
      where: { id },
      data: { status: 'RETIRED' },
    });
  }
}
