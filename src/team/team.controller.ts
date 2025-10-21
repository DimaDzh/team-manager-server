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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { TeamService } from './team.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { AddUserToTeamDto } from './dto/add-user-to-team.dto';
import { CreatePlayerDto } from './dto/create-player.dto';
import { InviteCoachDto } from './dto/invite-coach.dto';
import {
  TeamResponseDto,
  CreatePlayerResponseDto,
  CreateCoachResponseDto,
} from './dto/response.dto';
import { UserResponseDto } from '../auth/dto/response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Teams')
@Controller('teams')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Create a new team (Admin only)' })
  @ApiBody({ type: CreateTeamDto })
  @ApiResponse({
    status: 201,
    description: 'Team created successfully',
    type: TeamResponseDto,
  })
  @ApiResponse({ status: 403, description: 'Only admins can create teams' })
  @ApiResponse({
    status: 409,
    description: 'Team with this name already exists',
  })
  async create(@Body() createTeamDto: CreateTeamDto, @Request() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.teamService.createTeam(createTeamDto, req.user.id);
  }

  @Get()
  @ApiOperation({
    summary: 'Get teams',
    description: "Get all teams (admin) or user's teams (others)",
  })
  @ApiResponse({
    status: 200,
    description: 'Teams retrieved successfully',
    type: [TeamResponseDto],
  })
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
  @ApiOperation({ summary: 'Create a new player for team (Admin only)' })
  @ApiParam({ name: 'id', description: 'Team ID' })
  @ApiBody({ type: CreatePlayerDto })
  @ApiResponse({
    status: 201,
    description: 'Player created successfully',
    type: CreatePlayerResponseDto,
  })
  @ApiResponse({ status: 403, description: 'Only admins can create players' })
  @ApiResponse({ status: 404, description: 'Team not found' })
  @ApiResponse({
    status: 409,
    description: 'User with this email already exists',
  })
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
  @ApiOperation({ summary: 'Create a new coach for team (Admin only)' })
  @ApiParam({ name: 'id', description: 'Team ID' })
  @ApiBody({ type: InviteCoachDto })
  @ApiResponse({
    status: 201,
    description: 'Coach created successfully with temporary password',
    type: CreateCoachResponseDto,
  })
  @ApiResponse({ status: 403, description: 'Only admins can create coaches' })
  @ApiResponse({ status: 404, description: 'Team not found' })
  @ApiResponse({
    status: 409,
    description: 'User with this email already exists',
  })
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
