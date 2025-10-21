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

export class EventResponseDto {
  @ApiProperty({ example: '9dcabc8a-66dc-432a-8f4e-5b34c4e8a204' })
  id: string;

  @ApiProperty({ example: 'Team Training Session' })
  title: string;

  @ApiProperty({ enum: EventType, example: EventType.TRAINING })
  type: EventType;

  @ApiProperty({ example: '2025-10-25T18:00:00.000Z' })
  date: Date;

  @ApiProperty({ example: 'Camp Nou Training Ground', required: false })
  location: string | null;

  @ApiProperty({
    example: 'Weekly team training session focusing on tactics',
    required: false,
  })
  description: string | null;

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
