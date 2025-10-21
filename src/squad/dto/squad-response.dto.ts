import { ApiProperty } from '@nestjs/swagger';
import { PlayerStatus, Role } from '@prisma/client';

export class UserSummaryDto {
  @ApiProperty({ description: 'User ID' })
  id: string;

  @ApiProperty({ description: 'User email' })
  email: string;

  @ApiProperty({ description: 'Full name' })
  fullName: string;

  @ApiProperty({ enum: Role, description: 'User role' })
  role: Role;
}

export class SquadResponseDto {
  @ApiProperty({ description: 'Squad ID' })
  id: string;

  @ApiProperty({ description: 'User ID' })
  userId: string;

  @ApiProperty({ description: 'Team ID' })
  teamId: string;

  @ApiProperty({
    enum: PlayerStatus,
    description: 'Player status in the squad',
  })
  status: PlayerStatus;

  @ApiProperty({ description: 'Number of goals scored' })
  goals: number;

  @ApiProperty({ description: 'Number of assists made' })
  assists: number;

  @ApiProperty({ type: UserSummaryDto, description: 'User details' })
  user: UserSummaryDto;

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;
}
