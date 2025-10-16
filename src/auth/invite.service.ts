import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { InviteUserDto } from './dto/invite-user.dto';

interface InvitePayload {
  email: string;
  fullName: string;
  role: Role;
  teamId?: string;
  invitedById: string;
}

@Injectable()
export class InviteService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async inviteUser(inviteData: InviteUserDto, invitedById: string) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: inviteData.email },
    });

    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    // Create invitation token
    const inviteToken = this.jwtService.sign(
      {
        email: inviteData.email,
        fullName: inviteData.fullName,
        role: inviteData.role,
        teamId: inviteData.teamId,
        invitedById,
      },
      {
        expiresIn: '7d', // Token expires in 7 days
        secret: this.configService.get('JWT_INVITE_SECRET', 'invite-secret'),
      },
    );

    // Send invitation email
    this.sendInviteEmail(inviteData.email, inviteData.fullName, inviteToken);

    return {
      message: 'Invitation sent successfully',
      email: inviteData.email,
      inviteToken, // Only for development/testing
    };
  }

  async validateInviteToken(token: string): Promise<InvitePayload> {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_INVITE_SECRET', 'invite-secret'),
      }) as unknown as InvitePayload;

      // Check if user was already created
      const existingUser = await this.prisma.user.findUnique({
        where: { email: payload.email },
      });

      if (existingUser) {
        throw new BadRequestException('User already exists');
      }

      return payload;
    } catch {
      throw new BadRequestException('Invalid or expired invitation token');
    }
  }

  async completeInvitation(token: string, password: string) {
    const invitePayload = await this.validateInviteToken(token);

    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the user
    const user = await this.prisma.user.create({
      data: {
        email: invitePayload.email,
        password: hashedPassword,
        fullName: invitePayload.fullName,
        role: invitePayload.role,
        teamId: invitePayload.teamId || null,
      },
      include: {
        team: true,
      },
    });

    // If the invited user is a player, create player profile
    if (invitePayload.role === 'PLAYER' && invitePayload.teamId) {
      await this.prisma.player.create({
        data: {
          userId: user.id,
          teamId: invitePayload.teamId,
        },
      });
    }

    return {
      message: 'Account created successfully',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        teamId: user.teamId,
      },
    };
  }

  private sendInviteEmail(email: string, fullName: string, token: string) {
    // For now, just return the invite URL
    // In production, you would send this via email
    const inviteUrl = `${this.configService.get('FRONTEND_URL', 'http://localhost:3000')}/auth/complete-invitation?token=${token}`;

    console.log(`Invite email for ${fullName} (${email}): ${inviteUrl}`);

    // TODO: Implement actual email sending
    return { inviteUrl };
  }
}
