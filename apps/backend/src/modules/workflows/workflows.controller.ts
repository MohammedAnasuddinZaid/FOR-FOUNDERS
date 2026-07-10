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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WorkflowsService } from './workflows.service';
import { CreateWorkflowDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Workflows')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('workflows')
export class WorkflowsController {
  constructor(private readonly workflowsService: WorkflowsService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Create a new workflow' })
  create(@Body() dto: CreateWorkflowDto) {
    return this.workflowsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all workflows' })
  findAll(@Query() query: any) {
    return this.workflowsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get workflow by ID' })
  findById(@Param('id') id: string) {
    return this.workflowsService.findById(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Update workflow' })
  update(@Param('id') id: string, @Body() dto: Partial<CreateWorkflowDto>) {
    return this.workflowsService.update(id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'Delete workflow' })
  remove(@Param('id') id: string) {
    return this.workflowsService.remove(id);
  }

  @Post(':id/activate')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Activate workflow' })
  activate(@Param('id') id: string) {
    return this.workflowsService.activate(id);
  }

  @Post(':id/deactivate')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Deactivate workflow' })
  deactivate(@Param('id') id: string) {
    return this.workflowsService.deactivate(id);
  }

  @Post(':id/execute')
  @Roles('SUPER_ADMIN', 'ADMIN', 'HR_MANAGER')
  @ApiOperation({ summary: 'Execute workflow' })
  execute(
    @Param('id') id: string,
    @Body() input: any,
    @CurrentUser('id') userId: string,
  ) {
    return this.workflowsService.execute(id, input, userId);
  }

  @Get(':id/executions')
  @ApiOperation({ summary: 'Get workflow executions' })
  getExecutions(@Param('id') id: string, @Query() query: any) {
    return this.workflowsService.getExecutions(id, query);
  }
}
