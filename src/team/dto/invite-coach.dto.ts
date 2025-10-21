import {
  IsEmail,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class InviteCoachDto {
  @ApiProperty({
    description: 'Coach email address',
    example: 'guardiola@fcbarcelona.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Coach full name',
    example: 'Pep Guardiola',
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    description: 'Coach role (defaults to COACH)',
    enum: Role,
    default: Role.COACH,
    required: false,
  })
  @IsEnum(Role)
  @IsOptional()
  role?: Role = Role.COACH;
}
