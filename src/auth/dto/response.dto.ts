import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class UserResponseDto {
  @ApiProperty({ example: '410dac01-0fbb-4648-a278-f4c9753dfedc' })
  id: string;

  @ApiProperty({ example: 'admin@teammanager.com' })
  email: string;

  @ApiProperty({ example: 'Admin User' })
  fullName: string;

  @ApiProperty({ enum: Role, example: Role.ADMIN })
  role: Role;

  @ApiProperty({
    example: '9dcabc8a-66dc-432a-8f4e-5b34c4e8a204',
    required: false,
  })
  teamId?: string;

  @ApiProperty({ example: '2025-10-21T07:59:32.644Z' })
  createdAt: Date;
}

export class LoginResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'JWT access token',
  })
  access_token: string;

  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'JWT refresh token',
  })
  refresh_token: string;

  @ApiProperty({ type: UserResponseDto })
  user: UserResponseDto;
}

export class RegisterResponseDto extends LoginResponseDto {}
