import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsDateString,
  IsOptional,
  MinLength,
  IsBoolean,
  IsUUID,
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
    description: 'Event description',
    example: 'Weekly team training session focusing on tactics',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Event start date and time (ISO string)',
    example: '2025-10-25T18:00:00.000Z',
  })
  @IsDateString()
  start: string;

  @ApiProperty({
    description: 'Event end date and time (ISO string)',
    example: '2025-10-25T20:00:00.000Z',
  })
  @IsDateString()
  end: string;

  @ApiProperty({
    description: 'Is this an all-day event',
    example: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  isAllDay?: boolean;

  @ApiProperty({
    description: 'Location ID (from locations list)',
    example: 'a1b2c3d4-e5f6-7g8h-9i0j-k1l2m3n4o5p6',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  locationId?: string;

  @ApiProperty({
    description: 'Recurrence rule (RFC 5545 format)',
    example: 'FREQ=WEEKLY;BYDAY=MO,WE,FR',
    required: false,
  })
  @IsString()
  @IsOptional()
  recurrenceRule?: string;
}
