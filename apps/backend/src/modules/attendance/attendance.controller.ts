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
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto, UpdateAttendanceDto, AttendanceQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Attendance')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create attendance record' })
  create(@Body() dto: CreateAttendanceDto) {
    return this.attendanceService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all attendance records' })
  findAll(@Query() query: AttendanceQueryDto) {
    return this.attendanceService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get attendance record by ID' })
  findById(@Param('id') id: string) {
    return this.attendanceService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update attendance record' })
  update(@Param('id') id: string, @Body() dto: UpdateAttendanceDto) {
    return this.attendanceService.update(id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete attendance record' })
  remove(@Param('id') id: string) {
    return this.attendanceService.remove(id);
  }

  @Post('clock-in')
  @ApiOperation({ summary: 'Clock in' })
  clockIn(@Body() data: { employeeId: string; date: string; locationLat?: number; locationLng?: number; source?: string }) {
    return this.attendanceService.clockIn(data.employeeId, data);
  }

  @Post(':id/clock-out')
  @ApiOperation({ summary: 'Clock out' })
  clockOut(@Param('id') id: string) {
    return this.attendanceService.clockOut(id);
  }

  @Get('employee/:employeeId/summary')
  @ApiOperation({ summary: 'Get attendance summary for employee' })
  getSummary(
    @Param('employeeId') employeeId: string,
    @Query('fromDate') fromDate: string,
    @Query('toDate') toDate: string,
  ) {
    return this.attendanceService.getSummary(employeeId, fromDate, toDate);
  }
}
