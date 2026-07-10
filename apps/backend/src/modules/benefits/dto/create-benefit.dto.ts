import { IsString, IsOptional, IsEnum, IsDateString, IsObject, IsArray, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBenefitDto {
  @ApiProperty()
  @IsString()
  employeeId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  healthInsurancePlan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  healthInsuranceStatus?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dentalInsurancePlan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  visionInsurancePlan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  retirementPlan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  retirementContribution?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  wellnessPrograms?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  enrollmentDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiProperty()
  @IsString()
  organizationId: string;
}
