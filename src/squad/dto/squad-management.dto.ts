import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsInt, Min } from 'class-validator';
import { PlayerStatus } from '@prisma/client';

export class UpdateSquadStatsDto {
  @ApiProperty({
    description: 'Number of goals scored',
    example: 5,
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  goals?: number;

  @ApiProperty({
    description: 'Number of assists made',
    example: 3,
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  assists?: number;
}

export class UpdateSquadStatusDto {
  @ApiProperty({
    enum: PlayerStatus,
    description: 'Player status in the squad',
    example: PlayerStatus.ACTIVE,
  })
  @IsEnum(PlayerStatus)
  status: PlayerStatus;
}
