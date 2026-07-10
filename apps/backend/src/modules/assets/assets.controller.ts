import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AssetsService } from './assets.service';
import { CreateAssetDto, UpdateAssetDto, AssetQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Assets')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Create a new asset' })
  create(@Body() dto: CreateAssetDto) {
    return this.assetsService.create(dto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get all assets' })
  findAll(@Query() query: AssetQueryDto) {
    return this.assetsService.findAll(query);
  }

  @Get('inventory')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get inventory summary' })
  getInventory(@Query() query: AssetQueryDto) {
    return this.assetsService.getInventory(query);
  }

  @Get('employee/:employeeId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN', 'HR_MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Get assets assigned to employee' })
  getEmployeeAssets(@Param('employeeId') employeeId: string) {
    return this.assetsService.getEmployeeAssets(employeeId);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get asset by ID' })
  findById(@Param('id') id: string) {
    return this.assetsService.findById(id);
  }

  @Get(':id/history')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Get asset assignment history' })
  getHistory(@Param('id') id: string) {
    return this.assetsService.getAssetHistory(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Update asset' })
  update(@Param('id') id: string, @Body() dto: UpdateAssetDto) {
    return this.assetsService.update(id, dto);
  }

  @Post(':id/assign')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Assign asset to employee' })
  assign(@Param('id') id: string, @Body('employeeId') employeeId: string, @Body('notes') notes?: string) {
    return this.assetsService.assignAsset(id, employeeId, notes);
  }

  @Post('return/:assignmentId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Return assigned asset' })
  returnAsset(@Param('assignmentId') assignmentId: string, @Body('condition') condition?: string) {
    return this.assetsService.returnAsset(assignmentId, condition);
  }

  @Post(':id/maintenance')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Mark asset for maintenance' })
  maintain(@Param('id') id: string) {
    return this.assetsService.maintainAsset(id);
  }

  @Post(':id/retire')
  @Roles('SUPER_ADMIN', 'ADMIN', 'IT_ADMIN')
  @ApiOperation({ summary: 'Retire asset' })
  retire(@Param('id') id: string) {
    return this.assetsService.retireAsset(id);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete asset' })
  remove(@Param('id') id: string) {
    return this.assetsService.remove(id);
  }
}
