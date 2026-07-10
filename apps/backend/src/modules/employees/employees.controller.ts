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
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto, UpdateEmployeeDto, EmployeeQueryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Employees')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create a new employee' })
  create(@Body() dto: CreateEmployeeDto) {
    return this.employeesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all employees' })
  findAll(@Query() query: EmployeeQueryDto) {
    return this.employeesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by ID' })
  findById(@Param('id') id: string) {
    return this.employeesService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update employee' })
  update(@Param('id') id: string, @Body() dto: UpdateEmployeeDto) {
    return this.employeesService.update(id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Terminate/delete employee' })
  remove(@Param('id') id: string) {
    return this.employeesService.remove(id);
  }

  @Get(':id/hierarchy')
  @ApiOperation({ summary: 'Get employee reporting hierarchy' })
  getHierarchy(@Param('id') id: string) {
    return this.employeesService.getHierarchy(id);
  }

  @Get('department/:departmentId')
  @ApiOperation({ summary: 'Get employees by department' })
  getByDepartment(
    @Param('departmentId') departmentId: string,
    @Query() query: EmployeeQueryDto,
  ) {
    return this.employeesService.getByDepartment(departmentId, query);
  }

  @Get('manager/:managerId')
  @ApiOperation({ summary: 'Get direct reports of a manager' })
  getByManager(
    @Param('managerId') managerId: string,
    @Query() query: EmployeeQueryDto,
  ) {
    return this.employeesService.getByManager(managerId, query);
  }
}
