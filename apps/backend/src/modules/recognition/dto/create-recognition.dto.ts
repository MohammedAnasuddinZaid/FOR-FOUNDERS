import { IsString, IsOptional, IsEnum, IsNumber, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RecognitionType } from '@prisma/client';

export class CreateRecognitionDto {
  @ApiProperty({ example: 'Great teamwork on project X' })
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  message?: string;

  @ApiPropertyOptional({ enum: RecognitionType, default: 'SHOUTOUT' })
  @IsOptional()
  @IsEnum(RecognitionType)
  type?: RecognitionType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  badge?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  points?: number;

  @ApiProperty()
  @IsString()
  givenById: string;

  @ApiProperty()
  @IsString()
  receivedById: string;

  @ApiProperty()
  @IsString()
  organizationId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
