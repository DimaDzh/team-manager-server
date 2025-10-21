import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsInt, Min } from 'class-validator';
import { PlayerStatus } from '@prisma/client';

export class CreateSquadDto {
  @ApiProperty({
    description: 'User ID to add to squad',
    example: '3e328985-4177-4234-824f-8b7d56089d9f',
  })
  @IsString()
  userId: string;

  @ApiProperty({
    enum: PlayerStatus,
    description: 'Player status in the squad',
    example: PlayerStatus.ACTIVE,
    default: PlayerStatus.ACTIVE,
  })
  @IsEnum(PlayerStatus)
  @IsOptional()
  status?: PlayerStatus;

  @ApiProperty({
    description: 'Number of goals scored',
    example: 0,
    default: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  goals?: number;

  @ApiProperty({
    description: 'Number of assists made',
    example: 0,
    default: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  assists?: number;
}
