import { IsOptional, IsString, IsEnum, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { RecognitionType } from '@prisma/client';

export class RecognitionQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: RecognitionType })
  @IsOptional()
  @IsEnum(RecognitionType)
  type?: RecognitionType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  givenById?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  receivedById?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  organizationId?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;
}
