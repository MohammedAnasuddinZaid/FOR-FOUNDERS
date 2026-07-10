import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CalendarService } from './calendar.service';
import { CreateEventDto, UpdateEventDto, EventQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Calendar')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Post('events')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Create calendar event' })
  createEvent(@Body() dto: CreateEventDto) {
    return this.calendarService.create(dto);
  }

  @Get('events')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Get all events' })
  findAll(@Query() query: EventQueryDto) {
    return this.calendarService.findAll(query);
  }

  @Get('upcoming/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Get upcoming events' })
  getUpcoming(@Param('organizationId') organizationId: string, @Query('days') days?: number) {
    return this.calendarService.getUpcomingEvents(organizationId, days);
  }

  @Get('holidays/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Get holidays' })
  getHolidays(@Param('organizationId') organizationId: string, @Query('year') year?: number) {
    return this.calendarService.getHolidays(organizationId, year);
  }

  @Post('holidays/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create holiday' })
  createHoliday(@Param('organizationId') organizationId: string, @Body() data: any) {
    return this.calendarService.createHoliday(organizationId, data);
  }

  @Get('events/:id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: 'Get event by ID' })
  findById(@Param('id') id: string) {
    return this.calendarService.findById(id);
  }

  @Patch('events/:id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update event' })
  updateEvent(@Param('id') id: string, @Body() dto: UpdateEventDto) {
    return this.calendarService.update(id, dto);
  }

  @Patch('holidays/:id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update holiday' })
  updateHoliday(@Param('id') id: string, @Body() data: any) {
    return this.calendarService.updateHoliday(id, data);
  }

  @Post('sync/:organizationId')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Sync calendar with integration' })
  sync(@Param('organizationId') organizationId: string, @Body('integrationId') integrationId: string) {
    return this.calendarService.syncCalendar(organizationId, integrationId);
  }

  @Delete('events/:id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete event' })
  removeEvent(@Param('id') id: string) {
    return this.calendarService.remove(id);
  }

  @Delete('holidays/:id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete holiday' })
  removeHoliday(@Param('id') id: string) {
    return this.calendarService.deleteHoliday(id);
  }
}
