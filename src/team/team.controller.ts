import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TeamService } from './team.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { AddUserToTeamDto } from './dto/add-user-to-team.dto';
import { CreatePlayerDto } from './dto/create-player.dto';
import { InviteCoachDto } from './dto/invite-coach.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  async create(@Body() createTeamDto: CreateTeamDto, @Request() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.teamService.createTeam(createTeamDto, req.user.id);
  }

  @Get()
  async findAll(@Request() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.teamService.findAll(req.user.id, req.user.role);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.teamService.findOne(id, req.user.id, req.user.role);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  async update(
    @Param('id') id: string,
    @Body() updateTeamDto: UpdateTeamDto,
    @Request() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.teamService.updateTeam(id, updateTeamDto, req.user.id);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Request() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    await this.teamService.deleteTeam(id, req.user.id);
  }

  @Post(':id/users')
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  async addUserToTeam(
    @Param('id') teamId: string,
    @Body() addUserDto: AddUserToTeamDto,
    @Request() req: any,
  ) {
    return this.teamService.addUserToTeam(
      teamId,
      addUserDto.userId,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      req.user.id,
    );
  }

  @Delete(':id/users/:userId')
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeUserFromTeam(
    @Param('id') teamId: string,
    @Param('userId') userId: string,
    @Request() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    await this.teamService.removeUserFromTeam(teamId, userId, req.user.id);
  }

  @Get(':id/users')
  async getTeamUsers(@Param('id') teamId: string, @Request() req: any) {
    return this.teamService.getTeamUsers(
      teamId,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      req.user.id,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      req.user.role,
    );
  }

  @Post(':id/players')
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  async createPlayer(
    @Param('id') teamId: string,
    @Body() createPlayerDto: CreatePlayerDto,
    @Request() req: any,
  ) {
    return this.teamService.createPlayerForTeam(
      teamId,
      createPlayerDto,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      req.user.id,
    );
  }

  @Post(':id/coaches')
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  async createCoach(
    @Param('id') teamId: string,
    @Body() inviteCoachDto: InviteCoachDto,
    @Request() req: any,
  ) {
    return this.teamService.createCoachForTeam(
      teamId,
      inviteCoachDto,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      req.user.id,
    );
  }
}
