import { IsString, IsNotEmpty, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddUserToTeamDto {
  @ApiProperty({
    description: 'UUID of the user to add to the team',
    example: '410dac01-0fbb-4648-a278-f4c9753dfedc',
    format: 'uuid',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  userId: string;
}
