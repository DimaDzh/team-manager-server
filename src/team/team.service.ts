import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { PasswordService } from '../common/password.service';
import { Team, Role, User } from '@prisma/client';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { CreatePlayerDto } from './dto/create-player.dto';
import { InviteCoachDto } from './dto/invite-coach.dto';

@Injectable()
export class TeamService {
  private readonly logger = new Logger(TeamService.name);

  constructor(
    private prisma: PrismaService,
    private passwordService: PasswordService,
  ) {}

  // Create team - only ADMIN can create teams
  async createTeam(
    createTeamDto: CreateTeamDto,
    adminId: string,
  ): Promise<Team> {
    this.logger.log(
      `Creating team: ${createTeamDto.name} by admin: ${adminId}`,
    );

    // Verify the user is an admin
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || admin.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can create teams');
    }

    // Check if team name already exists
    const existingTeam = await this.prisma.team.findFirst({
      where: { name: createTeamDto.name },
    });

    if (existingTeam) {
      throw new ConflictException('Team with this name already exists');
    }

    const team = await this.prisma.team.create({
      data: {
        name: createTeamDto.name,
        city: createTeamDto.city,
        createdBy: adminId,
      },
      include: {
        admin: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        users: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        _count: {
          select: {
            users: true,
            events: true,
            squad: true,
          },
        },
      },
    });

    this.logger.log(`Team created successfully: ${team.name} (${team.id})`);
    return team;
  }

  // Get all teams (for admins) or user's teams (for others)
  async findAll(userId: string, userRole: Role): Promise<Team[]> {
    this.logger.log(`Finding teams for user: ${userId} with role: ${userRole}`);

    if (userRole === Role.ADMIN) {
      // Admins can see all teams
      return this.prisma.team.findMany({
        include: {
          admin: {
            select: {
              id: true,
              email: true,
              fullName: true,
              role: true,
            },
          },
          _count: {
            select: {
              users: true,
              events: true,
              squad: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } else {
      // Other users can only see teams they belong to
      return this.prisma.team.findMany({
        where: {
          users: {
            some: {
              id: userId,
            },
          },
        },
        include: {
          admin: {
            select: {
              id: true,
              email: true,
              fullName: true,
              role: true,
            },
          },
          _count: {
            select: {
              users: true,
              events: true,
              squad: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    }
  }

  // Get team by ID with full details
  async findOne(id: string, userId: string, userRole: Role): Promise<Team> {
    this.logger.log(`Finding team: ${id} for user: ${userId}`);

    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        admin: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        users: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            teamId: true,
          },
        },
        events: {
          select: {
            id: true,
            title: true,
            type: true,
            start: true,
            end: true,
            isAllDay: true,
            locationId: true,
            description: true,
            createdBy: true,
            createdAt: true,
          },
          include: {
            location: {
              select: {
                id: true,
                name: true,
                address: true,
              },
            },
          },
          orderBy: {
            start: 'desc',
          },
        },
        squad: {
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
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check access permissions
    if (
      userRole !== Role.ADMIN &&
      !(team as any).users?.some((user: any) => user.id === userId)
    ) {
      throw new ForbiddenException('Access denied to this team');
    }

    return team as any;
  }

  // Update team - only ADMIN can update teams
  async updateTeam(
    id: string,
    updateTeamDto: UpdateTeamDto,
    adminId: string,
  ): Promise<Team> {
    this.logger.log(`Updating team: ${id} by admin: ${adminId}`);

    // Verify the user is an admin
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || admin.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can update teams');
    }

    const team = await this.prisma.team.findUnique({
      where: { id },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check if new name conflicts with existing team
    if (updateTeamDto.name && updateTeamDto.name !== team.name) {
      const existingTeam = await this.prisma.team.findFirst({
        where: {
          name: updateTeamDto.name,
          id: { not: id },
        },
      });

      if (existingTeam) {
        throw new ConflictException('Team with this name already exists');
      }
    }

    const updatedTeam = await this.prisma.team.update({
      where: { id },
      data: updateTeamDto,
      include: {
        admin: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        users: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        _count: {
          select: {
            users: true,
            events: true,
            squad: true,
          },
        },
      },
    });

    this.logger.log(
      `Team updated successfully: ${updatedTeam.name} (${updatedTeam.id})`,
    );
    return updatedTeam;
  }

  // Delete team - only ADMIN can delete teams
  async deleteTeam(id: string, adminId: string): Promise<void> {
    this.logger.log(`Deleting team: ${id} by admin: ${adminId}`);

    // Verify the user is an admin
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || admin.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can delete teams');
    }

    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            events: true,
            squad: true,
          },
        },
      },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Remove team reference from all users
    await this.prisma.user.updateMany({
      where: { teamId: id },
      data: { teamId: null },
    });

    // Delete the team (cascade will handle events and squad)
    await this.prisma.team.delete({
      where: { id },
    });

    this.logger.log(`Team deleted successfully: ${id}`);
  }

  // Add user to team - only ADMIN can add users to teams
  async addUserToTeam(
    teamId: string,
    userId: string,
    adminId: string,
  ): Promise<Partial<User>> {
    this.logger.log(
      `Adding user ${userId} to team ${teamId} by admin: ${adminId}`,
    );

    // Verify the user is an admin
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || admin.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can add users to teams');
    }

    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.teamId === teamId) {
      throw new ConflictException('User is already a member of this team');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { teamId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        teamId: true,
      },
    });

    this.logger.log(`User ${userId} added to team ${teamId} successfully`);
    return updatedUser;
  }

  // Remove user from team - only ADMIN can remove users from teams
  async removeUserFromTeam(
    teamId: string,
    userId: string,
    adminId: string,
  ): Promise<Partial<User>> {
    this.logger.log(
      `Removing user ${userId} from team ${teamId} by admin: ${adminId}`,
    );

    // Verify the user is an admin
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || admin.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can remove users from teams');
    }

    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.teamId !== teamId) {
      throw new ConflictException('User is not a member of this team');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { teamId: null },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        teamId: true,
      },
    });

    this.logger.log(`User ${userId} removed from team ${teamId} successfully`);
    return updatedUser;
  }

  // Get team users
  async getTeamUsers(
    teamId: string,
    userId: string,
    userRole: Role,
  ): Promise<Partial<User>[]> {
    this.logger.log(`Getting users for team: ${teamId}`);

    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      include: {
        users: true,
      },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check access permissions
    if (
      userRole !== Role.ADMIN &&
      !(team as any).users?.some((user: any) => user.id === userId)
    ) {
      throw new ForbiddenException('Access denied to this team');
    }

    return this.prisma.user.findMany({
      where: { teamId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        teamId: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  // Create player for team - only ADMIN can create players
  async createPlayerForTeam(
    teamId: string,
    createPlayerDto: CreatePlayerDto,
    adminId: string,
  ): Promise<Partial<User>> {
    this.logger.log(`Creating player for team ${teamId} by admin: ${adminId}`);

    // Verify the user is an admin
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || admin.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can create players');
    }

    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check if user with this email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createPlayerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password using the same method as AuthService
    const hashedPassword = await this.passwordService.hashPassword(
      createPlayerDto.password,
    );

    const player = await this.prisma.user.create({
      data: {
        email: createPlayerDto.email,
        fullName: createPlayerDto.fullName,
        password: hashedPassword,
        role: Role.PLAYER,
        teamId: teamId,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        teamId: true,
        createdAt: true,
      },
    });

    this.logger.log(
      `Player created successfully: ${player.email} for team ${teamId}`,
    );
    return player;
  }

  // Create coach for team - only ADMIN can create coaches
  async createCoachForTeam(
    teamId: string,
    inviteCoachDto: InviteCoachDto,
    adminId: string,
  ): Promise<{ message: string; coach: Partial<User> }> {
    this.logger.log(`Creating coach for team ${teamId} by admin: ${adminId}`);

    // Verify the user is an admin
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || admin.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can create coaches');
    }

    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check if user with this email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: inviteCoachDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Generate temporary password
    const tempPassword = this.passwordService.generateTemporaryPassword();
    const hashedPassword =
      await this.passwordService.hashPassword(tempPassword);

    // Create coach with temporary password
    const coach = await this.prisma.user.create({
      data: {
        email: inviteCoachDto.email,
        fullName: inviteCoachDto.fullName,
        password: hashedPassword,
        role: Role.COACH,
        teamId: teamId,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        teamId: true,
        createdAt: true,
      },
    });

    this.logger.log(
      `Coach created successfully: ${coach.email} for team ${teamId}`,
    );

    // In a real app, you would send an email with the temporary password
    return {
      message: `Coach ${inviteCoachDto.email} created successfully. Temporary password: ${tempPassword}`,
      coach: coach,
    };
  }
}
