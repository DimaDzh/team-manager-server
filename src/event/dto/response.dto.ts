import { ApiProperty } from '@nestjs/swagger';
import { EventType, ParticipationStatus, Role } from '@prisma/client';

export class EventParticipantDto {
  @ApiProperty({ example: '3e328985-4177-4234-824f-8b7d56089d9f' })
  id: string;

  @ApiProperty({ example: '410dac01-0fbb-4648-a278-f4c9753dfedc' })
  userId: string;

  @ApiProperty({ example: '9dcabc8a-66dc-432a-8f4e-5b34c4e8a204' })
  eventId: string;

  @ApiProperty({
    enum: ParticipationStatus,
    example: ParticipationStatus.PENDING,
  })
  status: ParticipationStatus;

  @ApiProperty({ example: '2025-10-21T07:59:32.644Z' })
  createdAt: Date;

  @ApiProperty({
    type: 'object',
    properties: {
      id: { type: 'string', example: '410dac01-0fbb-4648-a278-f4c9753dfedc' },
      email: { type: 'string', example: 'messi@fcbarcelona.com' },
      fullName: { type: 'string', example: 'Lionel Messi' },
      role: { enum: Role, example: Role.PLAYER },
    },
  })
  user: {
    id: string;
    email: string;
    fullName: string;
    role: Role;
  };
}

export class EventCreatorDto {
  @ApiProperty({ example: '410dac01-0fbb-4648-a278-f4c9753dfedc' })
  id: string;

  @ApiProperty({ example: 'guardiola@fcbarcelona.com' })
  email: string;

  @ApiProperty({ example: 'Pep Guardiola' })
  fullName: string;

  @ApiProperty({ enum: Role, example: Role.COACH })
  role: Role;
}

export class LocationSummaryDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7g8h-9i0j-k1l2m3n4o5p6' })
  id: string;

  @ApiProperty({ example: 'Camp Nou Stadium' })
  name: string;

  @ApiProperty({
    example: "C. d'Arístides Maillol, 12, 08028 Barcelona, Spain",
    nullable: true,
  })
  address: string | null;
}

export class EventResponseDto {
  @ApiProperty({ example: '9dcabc8a-66dc-432a-8f4e-5b34c4e8a204' })
  id: string;

  @ApiProperty({ example: 'Team Training Session' })
  title: string;

  @ApiProperty({ enum: EventType, example: EventType.TRAINING })
  type: EventType;

  @ApiProperty({
    example: 'Weekly team training session focusing on tactics',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({ example: '2025-10-25T18:00:00.000Z' })
  start: Date;

  @ApiProperty({ example: '2025-10-25T20:00:00.000Z' })
  end: Date;

  @ApiProperty({ example: false })
  isAllDay: boolean;

  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7g8h-9i0j-k1l2m3n4o5p6',
    nullable: true,
  })
  locationId: string | null;

  @ApiProperty({
    type: LocationSummaryDto,
    nullable: true,
    description: 'Event location details',
  })
  location: LocationSummaryDto | null;

  @ApiProperty({
    example: 'FREQ=WEEKLY;BYDAY=MO,WE,FR',
    nullable: true,
    description: 'Recurrence rule in RFC 5545 format',
  })
  recurrenceRule: string | null;

  @ApiProperty({ example: '9dcabc8a-66dc-432a-8f4e-5b34c4e8a204' })
  teamId: string;

  @ApiProperty({ example: '410dac01-0fbb-4648-a278-f4c9753dfedc' })
  createdById: string;

  @ApiProperty({ example: '2025-10-21T07:59:11.545Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-10-21T07:59:11.545Z' })
  updatedAt: Date;

  @ApiProperty({
    type: EventCreatorDto,
    description: 'User who created the event',
  })
  createdBy: EventCreatorDto;

  @ApiProperty({
    type: [EventParticipantDto],
    description: 'Event participants',
  })
  participants: EventParticipantDto[];
}
