import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class TeamUserDto {
  @ApiProperty({ example: '410dac01-0fbb-4648-a278-f4c9753dfedc' })
  id: string;

  @ApiProperty({ example: 'admin@teammanager.com' })
  email: string;

  @ApiProperty({ example: 'Admin User' })
  fullName: string;

  @ApiProperty({ enum: Role, example: Role.ADMIN })
  role: Role;
}

export class TeamCountDto {
  @ApiProperty({ example: 3, description: 'Number of users in the team' })
  users: number;

  @ApiProperty({ example: 0, description: 'Number of events for the team' })
  events: number;

  @ApiProperty({ example: 0, description: 'Number of squad members' })
  squad: number;
}

export class TeamResponseDto {
  @ApiProperty({ example: '9dcabc8a-66dc-432a-8f4e-5b34c4e8a204' })
  id: string;

  @ApiProperty({ example: 'FC Barcelona' })
  name: string;

  @ApiProperty({ example: 'Barcelona', required: false })
  city?: string;

  @ApiProperty({ example: '410dac01-0fbb-4648-a278-f4c9753dfedc' })
  createdBy: string;

  @ApiProperty({ example: '2025-10-21T07:59:11.545Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-10-21T07:59:11.545Z' })
  updatedAt: Date;

  @ApiProperty({ type: TeamUserDto, description: 'Team admin information' })
  admin: TeamUserDto;

  @ApiProperty({
    type: [TeamUserDto],
    description: 'List of team members',
    required: false,
  })
  users?: TeamUserDto[];

  @ApiProperty({ type: TeamCountDto, description: 'Count statistics' })
  _count: TeamCountDto;
}

export class CreatePlayerResponseDto {
  @ApiProperty({ example: '3e328985-4177-4234-824f-8b7d56089d9f' })
  id: string;

  @ApiProperty({ example: 'messi@fcbarcelona.com' })
  email: string;

  @ApiProperty({ example: 'Lionel Messi' })
  fullName: string;

  @ApiProperty({ enum: Role, example: Role.PLAYER })
  role: Role;

  @ApiProperty({ example: '9dcabc8a-66dc-432a-8f4e-5b34c4e8a204' })
  teamId: string;

  @ApiProperty({ example: '2025-10-21T07:59:32.644Z' })
  createdAt: Date;
}

export class CreateCoachResponseDto {
  @ApiProperty({
    example:
      'Coach guardiola@fcbarcelona.com created successfully. Temporary password: Uvs9ZX2r',
    description: 'Success message with temporary password',
  })
  message: string;

  @ApiProperty({
    type: CreatePlayerResponseDto,
    description: 'Created coach information',
  })
  coach: CreatePlayerResponseDto;
}
