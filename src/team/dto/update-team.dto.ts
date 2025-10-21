import { IsString, IsOptional, MinLength } from 'class-validator';

export class UpdateTeamDto {
  @IsString()
  @IsOptional()
  @MinLength(2)
  name?: string;

  @IsString()
  @IsOptional()
  city?: string;
}
