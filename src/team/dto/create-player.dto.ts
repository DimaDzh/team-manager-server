import {
  IsEmail,
  IsString,
  IsNotEmpty,
  MinLength,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class CreatePlayerDto {
  @ApiProperty({
    description: 'Player email address',
    example: 'messi@fcbarcelona.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Player full name',
    example: 'Lionel Messi',
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    description: 'Player password (minimum 6 characters)',
    example: 'player123',
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({
    description: 'Player role (defaults to PLAYER)',
    enum: Role,
    default: Role.PLAYER,
    required: false,
  })
  @IsEnum(Role)
  @IsOptional()
  role?: Role = Role.PLAYER;
}
