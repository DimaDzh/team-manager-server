import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class AddUserToTeamDto {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  userId: string;
}
