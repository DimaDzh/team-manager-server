import { Role } from '@prisma/client';

export class ValidateInviteResponseDto {
  email: string;
  fullName: string;
  role: Role;
  teamId?: string;
  invitedById: string;
}
