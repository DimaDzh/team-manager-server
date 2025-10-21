import { IsEnum, IsUUID, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ParticipationStatus } from '@prisma/client';

export class UpdateParticipationDto {
  @ApiProperty({
    description: 'Participation status',
    enum: ParticipationStatus,
    example: ParticipationStatus.CONFIRMED,
  })
  @IsEnum(ParticipationStatus)
  status: ParticipationStatus;
}

export class AddParticipantDto {
  @ApiProperty({
    description: 'User ID to add as participant',
    example: '410dac01-0fbb-4648-a278-f4c9753dfedc',
    format: 'uuid',
  })
  @IsString()
  @IsUUID()
  userId: string;
}
