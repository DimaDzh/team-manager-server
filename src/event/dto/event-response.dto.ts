import { ApiProperty } from '@nestjs/swagger';
import { EventType, ParticipationStatus } from '@prisma/client';

export class UserSummaryDto {
  @ApiProperty({ description: 'User ID' })
  id: string;

  @ApiProperty({ description: 'User email' })
  email: string;

  @ApiProperty({ description: 'Full name' })
  fullName: string;

  @ApiProperty({ description: 'User role' })
  role: string;
}

export class EventParticipantResponseDto {
  @ApiProperty({ description: 'Participation ID' })
  id: string;

  @ApiProperty({ description: 'User ID' })
  userId: string;

  @ApiProperty({ description: 'Event ID' })
  eventId: string;

  @ApiProperty({
    enum: ParticipationStatus,
    description: 'Participation status',
  })
  status: ParticipationStatus;

  @ApiProperty({
    type: UserSummaryDto,
    description: 'Participant user details',
  })
  user: UserSummaryDto;

  @ApiProperty({ description: 'Join date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;
}

export class EventResponseDto {
  @ApiProperty({ description: 'Event ID' })
  id: string;

  @ApiProperty({ description: 'Event title' })
  title: string;

  @ApiProperty({
    enum: EventType,
    description: 'Event type (TRAINING or MATCH)',
  })
  type: EventType;

  @ApiProperty({ description: 'Event date and time' })
  date: Date;

  @ApiProperty({ description: 'Event location', nullable: true })
  location: string | null;

  @ApiProperty({ description: 'Event description', nullable: true })
  description: string | null;

  @ApiProperty({ description: 'Team ID' })
  teamId: string;

  @ApiProperty({ description: 'Creator user ID' })
  createdById: string;

  @ApiProperty({ type: UserSummaryDto, description: 'Event creator details' })
  createdBy: UserSummaryDto;

  @ApiProperty({
    type: [EventParticipantResponseDto],
    description: 'Event participants',
  })
  participants: EventParticipantResponseDto[];

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;
}
