import { User as PrismaUser, Role } from '@prisma/client';
import { Exclude } from 'class-transformer';

export class UserEntity implements PrismaUser {
  id: string;
  email: string;

  @Exclude()
  password: string;

  fullName: string;
  role: Role;
  teamId: string | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
