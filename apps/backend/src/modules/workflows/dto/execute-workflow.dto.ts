import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ExecuteWorkflowDto {
  @ApiProperty()
  @IsString()
  workflowId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  input?: Record<string, any>;
}
