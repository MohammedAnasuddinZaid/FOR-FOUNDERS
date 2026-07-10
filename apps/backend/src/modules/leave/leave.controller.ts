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
import { LeaveService } from './leave.service';
import {
  CreateLeaveRequestDto,
  UpdateLeaveRequestDto,
  LeaveQueryDto,
} from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Leave')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('leave')
export class LeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  @Post('requests')
  @ApiOperation({ summary: 'Create a leave request' })
  create(@Body() dto: CreateLeaveRequestDto) {
    return this.leaveService.create(dto);
  }

  @Get('requests')
  @ApiOperation({ summary: 'Get all leave requests' })
  findAll(@Query() query: LeaveQueryDto) {
    return this.leaveService.findAll(query);
  }

  @Get('requests/pending')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'DEPARTMENT_HEAD')
  @ApiOperation({ summary: 'Get pending leave approvals' })
  getPendingApprovals(@CurrentUser('id') userId: string) {
    return this.leaveService.getPendingApprovals(userId);
  }

  @Get('requests/:id')
  @ApiOperation({ summary: 'Get leave request by ID' })
  findById(@Param('id') id: string) {
    return this.leaveService.findById(id);
  }

  @Patch('requests/:id')
  @ApiOperation({ summary: 'Update leave request' })
  update(@Param('id') id: string, @Body() dto: UpdateLeaveRequestDto) {
    return this.leaveService.update(id, dto);
  }

  @Delete('requests/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel leave request' })
  remove(@Param('id') id: string) {
    return this.leaveService.remove(id);
  }

  @Post('requests/:id/approve')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'DEPARTMENT_HEAD')
  @ApiOperation({ summary: 'Approve leave request' })
  approve(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.leaveService.approve(id, userId);
  }

  @Post('requests/:id/reject')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'DEPARTMENT_HEAD')
  @ApiOperation({ summary: 'Reject leave request' })
  reject(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body('reason') reason?: string,
  ) {
    return this.leaveService.reject(id, userId, reason);
  }

  @Get('balances/:employeeId')
  @ApiOperation({ summary: 'Get leave balances for employee' })
  getBalances(@Param('employeeId') employeeId: string) {
    return this.leaveService.getBalances(employeeId);
  }

  @Get('calendar')
  @ApiOperation({ summary: 'Get holiday calendar' })
  getCalendar(
    @Query('organizationId') organizationId: string,
    @Query('year') year?: number,
  ) {
    return this.leaveService.getCalendar(organizationId, year);
  }

  @Post('holidays')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create a holiday' })
  createHoliday(@Body() data: any) {
    return this.leaveService.createHoliday(data);
  }
}
