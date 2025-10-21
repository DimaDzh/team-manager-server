import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsDateString,
  IsOptional,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EventType } from '@prisma/client';

export class CreateEventDto {
  @ApiProperty({
    description: 'Event title',
    example: 'Team Training Session',
    minLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  title: string;

  @ApiProperty({
    description: 'Event type',
    enum: EventType,
    example: EventType.TRAINING,
  })
  @IsEnum(EventType)
  type: EventType;

  @ApiProperty({
    description: 'Event date and time (ISO string)',
    example: '2025-10-25T18:00:00.000Z',
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    description: 'Event location',
    example: 'Camp Nou Training Ground',
    required: false,
  })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({
    description: 'Event description',
    example: 'Weekly team training session focusing on tactics',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;
}
