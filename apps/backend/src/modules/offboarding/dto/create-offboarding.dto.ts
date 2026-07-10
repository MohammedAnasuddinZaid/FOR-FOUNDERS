import { IsString, IsOptional, IsEnum, IsDateString, IsObject, IsArray, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOffboardingDto {
  @ApiProperty()
  @IsString()
  employeeId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['RESIGNATION', 'TERMINATION', 'RETIREMENT', 'END_OF_CONTRACT', 'LAYOFF', 'MUTUAL'])
  offboardingType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  lastWorkingDay?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  resignationDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  details?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isEligibleForRehire?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  exitInterviewData?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  organizationId?: string;
}
