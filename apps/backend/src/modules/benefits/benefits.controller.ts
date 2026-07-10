import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BenefitsService } from './benefits.service';
import { CreateBenefitDto, UpdateBenefitDto, BenefitQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Benefits')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('benefits')
export class BenefitsController {
  constructor(private readonly benefitsService: BenefitsService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create benefits record for employee' })
  create(@Body() dto: CreateBenefitDto) {
    return this.benefitsService.create(dto);
  }

  @Get('plans/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Get available benefit plans' })
  getPlans(@Param('organizationId') organizationId: string) {
    return this.benefitsService.getAvailablePlans(organizationId);
  }

  @Get('summary/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get enrollment summary' })
  getSummary(@Param('organizationId') organizationId: string) {
    return this.benefitsService.getEnrollmentSummary(organizationId);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get all benefits records' })
  findAll(@Query() query: BenefitQueryDto) {
    return this.benefitsService.findAll(query);
  }

  @Get('employee/:employeeId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Get benefits by employee' })
  getByEmployee(@Param('employeeId') employeeId: string) {
    return this.benefitsService.getEmployeeBenefits(employeeId);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Get benefits record by ID' })
  findById(@Param('id') id: string) {
    return this.benefitsService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update benefits record' })
  update(@Param('id') id: string, @Body() dto: UpdateBenefitDto) {
    return this.benefitsService.update(id, dto);
  }

  @Post(':id/enroll')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Enroll in a benefit plan' })
  enroll(@Param('id') id: string, @Body('planType') planType: string, @Body('planName') planName: string) {
    return this.benefitsService.enrollInPlan(id, planType, planName);
  }

  @Post(':id/disenroll')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Disenroll from a benefit plan' })
  disenroll(@Param('id') id: string, @Body('planType') planType: string) {
    return this.benefitsService.disenrollPlan(id, planType);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete benefits record' })
  remove(@Param('id') id: string) {
    return this.benefitsService.remove(id);
  }
}
