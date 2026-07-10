import { IsString, IsOptional, IsEnum, IsDateString, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ReviewType } from '@prisma/client';

export class CreateReviewDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty({ enum: ReviewType })
  @IsEnum(ReviewType)
  type: ReviewType;

  @ApiProperty()
  @IsString()
  employeeId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reviewerId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reviewPeriod?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  maxScore?: number;
}
