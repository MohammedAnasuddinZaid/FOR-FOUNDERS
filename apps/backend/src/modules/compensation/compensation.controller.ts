import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CompensationService } from './compensation.service';
import { CreateCompensationDto, UpdateCompensationDto, CompensationQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Compensation')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('compensation')
export class CompensationController {
  constructor(private readonly compensationService: CompensationService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'FINANCE')
  @ApiOperation({ summary: 'Create compensation record' })
  create(@Body() dto: CreateCompensationDto) {
    return this.compensationService.create(dto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'FINANCE')
  @ApiOperation({ summary: 'Get all compensation records' })
  findAll(@Query() query: CompensationQueryDto) {
    return this.compensationService.findAll(query);
  }

  @Get('bands/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'FINANCE')
  @ApiOperation({ summary: 'Get salary bands' })
  getSalaryBands(@Param('organizationId') organizationId: string) {
    return this.compensationService.getSalaryBands(organizationId);
  }

  @Get('history/:employeeId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'FINANCE')
  @ApiOperation({ summary: 'Get revision history for employee' })
  getHistory(@Param('employeeId') employeeId: string) {
    return this.compensationService.getRevisionHistory(employeeId);
  }

  @Get('current/:employeeId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'FINANCE', 'EMPLOYEE')
  @ApiOperation({ summary: 'Get current compensation for employee' })
  getCurrent(@Param('employeeId') employeeId: string) {
    return this.compensationService.getCurrentCompensation(employeeId);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'FINANCE')
  @ApiOperation({ summary: 'Get compensation record by ID' })
  findById(@Param('id') id: string) {
    return this.compensationService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'FINANCE')
  @ApiOperation({ summary: 'Update compensation record' })
  update(@Param('id') id: string, @Body() dto: UpdateCompensationDto) {
    return this.compensationService.update(id, dto);
  }

  @Post(':id/approve')
  @Roles('SUPER_ADMIN', 'ADMIN', 'FINANCE')
  @ApiOperation({ summary: 'Approve compensation' })
  approve(@Param('id') id: string, @Body('approvedById') approvedById: string) {
    return this.compensationService.approveCompensation(id, approvedById);
  }

  @Post(':id/reject')
  @Roles('SUPER_ADMIN', 'ADMIN', 'FINANCE')
  @ApiOperation({ summary: 'Reject compensation' })
  reject(@Param('id') id: string, @Body('reason') reason: string) {
    return this.compensationService.rejectCompensation(id, reason);
  }

  @Post('bands/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'FINANCE')
  @ApiOperation({ summary: 'Create salary band' })
  createSalaryBand(@Param('organizationId') organizationId: string, @Body() data: any) {
    return this.compensationService.createSalaryBand(organizationId, data);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete compensation record' })
  remove(@Param('id') id: string) {
    return this.compensationService.remove(id);
  }
}
