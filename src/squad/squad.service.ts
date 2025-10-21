import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateSquadDto } from './dto/create-squad.dto';
import {
  UpdateSquadStatsDto,
  UpdateSquadStatusDto,
} from './dto/squad-management.dto';
import { Role, PlayerStatus } from '@prisma/client';

@Injectable()
export class SquadService {
  private readonly logger = new Logger(SquadService.name);

  constructor(private prisma: PrismaService) {}

  // Add player to squad - only ADMIN or COACH can add
  async addToSquad(
    teamId: string,
    createSquadDto: CreateSquadDto,
    userId: string,
    userRole: Role,
  ) {
    this.logger.log(
      `Adding user ${createSquadDto.userId} to squad of team ${teamId}`,
    );

    // Verify the requesting user is admin or coach
    if (userRole !== Role.ADMIN && userRole !== Role.COACH) {
      throw new ForbiddenException('Only admins and coaches can manage squad');
    }

    // Verify team exists
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      include: { users: true },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // For coaches, verify they belong to this team
    if (userRole === Role.COACH && !team.users.some((u) => u.id === userId)) {
      throw new ForbiddenException(
        'You can only manage squad of your own team',
      );
    }

    // Verify the user to be added exists and is in the team
    const userToAdd = await this.prisma.user.findUnique({
      where: { id: createSquadDto.userId },
    });

    if (!userToAdd) {
      throw new NotFoundException('User not found');
    }

    if (!team.users.some((u) => u.id === createSquadDto.userId)) {
      throw new ForbiddenException('User is not a member of this team');
    }

    // Check if user is already in squad
    const existingSquadMember = await this.prisma.squad.findFirst({
      where: {
        userId: createSquadDto.userId,
        teamId: teamId,
      },
    });

    if (existingSquadMember) {
      throw new ConflictException('User is already in the squad');
    }

    const squadMember = await this.prisma.squad.create({
      data: {
        userId: createSquadDto.userId,
        teamId: teamId,
        status: createSquadDto.status || PlayerStatus.ACTIVE,
        goals: createSquadDto.goals || 0,
        assists: createSquadDto.assists || 0,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
      },
    });

    this.logger.log(
      `User ${createSquadDto.userId} added to squad successfully`,
    );
    return squadMember;
  }

  // Get squad for a team
  async getSquadByTeam(teamId: string, userId: string, userRole: Role) {
    this.logger.log(`Getting squad for team ${teamId} by user ${userId}`);

    // Verify team exists
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      include: { users: true },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check access permissions
    if (userRole !== Role.ADMIN && !team.users.some((u) => u.id === userId)) {
      throw new ForbiddenException('Access denied to this team');
    }

    return this.prisma.squad.findMany({
      where: { teamId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
      },
      orderBy: [
        { status: 'asc' }, // ACTIVE first
        { user: { fullName: 'asc' } },
      ],
    });
  }

  // Update squad member stats
  async updateSquadStats(
    teamId: string,
    squadMemberId: string,
    updateSquadStatsDto: UpdateSquadStatsDto,
    userId: string,
    userRole: Role,
  ) {
    this.logger.log(`Updating stats for squad member ${squadMemberId}`);

    // Only ADMIN or COACH can update stats
    if (userRole !== Role.ADMIN && userRole !== Role.COACH) {
      throw new ForbiddenException('Only admins and coaches can update stats');
    }

    const squadMember = await this.prisma.squad.findFirst({
      where: {
        id: squadMemberId,
        teamId: teamId,
      },
      include: {
        team: { include: { users: true } },
      },
    });

    if (!squadMember) {
      throw new NotFoundException('Squad member not found');
    }

    // For coaches, verify they belong to this team
    if (
      userRole === Role.COACH &&
      !squadMember.team.users.some((u) => u.id === userId)
    ) {
      throw new ForbiddenException(
        'You can only update stats of your own team',
      );
    }

    const updatedSquadMember = await this.prisma.squad.update({
      where: { id: squadMemberId },
      data: {
        ...(updateSquadStatsDto.goals !== undefined && {
          goals: updateSquadStatsDto.goals,
        }),
        ...(updateSquadStatsDto.assists !== undefined && {
          assists: updateSquadStatsDto.assists,
        }),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
      },
    });

    this.logger.log(`Stats updated for squad member ${squadMemberId}`);
    return updatedSquadMember;
  }

  // Update squad member status
  async updateSquadStatus(
    teamId: string,
    squadMemberId: string,
    updateSquadStatusDto: UpdateSquadStatusDto,
    userId: string,
    userRole: Role,
  ) {
    this.logger.log(`Updating status for squad member ${squadMemberId}`);

    // Only ADMIN or COACH can update status
    if (userRole !== Role.ADMIN && userRole !== Role.COACH) {
      throw new ForbiddenException('Only admins and coaches can update status');
    }

    const squadMember = await this.prisma.squad.findFirst({
      where: {
        id: squadMemberId,
        teamId: teamId,
      },
      include: {
        team: { include: { users: true } },
      },
    });

    if (!squadMember) {
      throw new NotFoundException('Squad member not found');
    }

    // For coaches, verify they belong to this team
    if (
      userRole === Role.COACH &&
      !squadMember.team.users.some((u) => u.id === userId)
    ) {
      throw new ForbiddenException(
        'You can only update status of your own team',
      );
    }

    const updatedSquadMember = await this.prisma.squad.update({
      where: { id: squadMemberId },
      data: { status: updateSquadStatusDto.status },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
      },
    });

    this.logger.log(`Status updated for squad member ${squadMemberId}`);
    return updatedSquadMember;
  }

  // Remove from squad
  async removeFromSquad(
    teamId: string,
    squadMemberId: string,
    userId: string,
    userRole: Role,
  ): Promise<void> {
    this.logger.log(
      `Removing squad member ${squadMemberId} from team ${teamId}`,
    );

    // Only ADMIN or COACH can remove from squad
    if (userRole !== Role.ADMIN && userRole !== Role.COACH) {
      throw new ForbiddenException('Only admins and coaches can manage squad');
    }

    const squadMember = await this.prisma.squad.findFirst({
      where: {
        id: squadMemberId,
        teamId: teamId,
      },
      include: {
        team: { include: { users: true } },
      },
    });

    if (!squadMember) {
      throw new NotFoundException('Squad member not found');
    }

    // For coaches, verify they belong to this team
    if (
      userRole === Role.COACH &&
      !squadMember.team.users.some((u) => u.id === userId)
    ) {
      throw new ForbiddenException(
        'You can only manage squad of your own team',
      );
    }

    await this.prisma.squad.delete({
      where: { id: squadMemberId },
    });

    this.logger.log(`Squad member ${squadMemberId} removed successfully`);
  }

  // Get all squad members for adding to events
  async getActiveSquadMembers(teamId: string) {
    return this.prisma.squad.findMany({
      where: {
        teamId,
        status: { in: [PlayerStatus.ACTIVE, PlayerStatus.BENCH] }, // Don't include injured
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
      },
    });
  }
}
