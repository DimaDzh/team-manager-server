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
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { SquadService } from './squad.service';
import { CreateSquadDto } from './dto/create-squad.dto';
import {
  UpdateSquadStatsDto,
  UpdateSquadStatusDto,
} from './dto/squad-management.dto';
import { SquadResponseDto } from './dto/squad-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@ApiTags('squad')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('squad')
export class SquadController {
  private readonly logger = new Logger(SquadController.name);

  constructor(private readonly squadService: SquadService) {}

  @Post('team/:teamId')
  @Roles(Role.ADMIN, Role.COACH)
  @ApiOperation({ summary: 'Add a player to team squad' })
  @ApiParam({ name: 'teamId', description: 'Team ID' })
  @ApiResponse({
    status: 201,
    description: 'Player added to squad successfully',
    type: SquadResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only admin or coach can manage squad',
  })
  @ApiResponse({ status: 404, description: 'Team or user not found' })
  @ApiResponse({
    status: 409,
    description: 'Conflict - User is already in the squad',
  })
  async addToSquad(
    @Param('teamId') teamId: string,
    @Body() createSquadDto: CreateSquadDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<SquadResponseDto> {
    this.logger.log(
      `Adding to squad for team ${teamId} by user ${req.user.id}`,
    );
    return this.squadService.addToSquad(
      teamId,
      createSquadDto,
      req.user.id,
      req.user.role,
    );
  }

  @Get('team/:teamId')
  @ApiOperation({ summary: 'Get squad for a team' })
  @ApiParam({ name: 'teamId', description: 'Team ID' })
  @ApiResponse({
    status: 200,
    description: 'Squad retrieved successfully',
    type: [SquadResponseDto],
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Access denied to this team',
  })
  @ApiResponse({ status: 404, description: 'Team not found' })
  async getSquadByTeam(
    @Param('teamId') teamId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<SquadResponseDto[]> {
    this.logger.log(`Getting squad for team ${teamId} by user ${req.user.id}`);
    return this.squadService.getSquadByTeam(teamId, req.user.id, req.user.role);
  }

  @Patch('team/:teamId/member/:squadMemberId/stats')
  @Roles(Role.ADMIN, Role.COACH)
  @ApiOperation({ summary: 'Update squad member statistics' })
  @ApiParam({ name: 'teamId', description: 'Team ID' })
  @ApiParam({ name: 'squadMemberId', description: 'Squad Member ID' })
  @ApiResponse({
    status: 200,
    description: 'Squad member stats updated successfully',
    type: SquadResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only admin or coach can update stats',
  })
  @ApiResponse({ status: 404, description: 'Squad member not found' })
  async updateSquadStats(
    @Param('teamId') teamId: string,
    @Param('squadMemberId') squadMemberId: string,
    @Body() updateSquadStatsDto: UpdateSquadStatsDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<SquadResponseDto> {
    this.logger.log(`Updating stats for squad member ${squadMemberId}`);
    return this.squadService.updateSquadStats(
      teamId,
      squadMemberId,
      updateSquadStatsDto,
      req.user.id,
      req.user.role,
    );
  }

  @Patch('team/:teamId/member/:squadMemberId/status')
  @Roles(Role.ADMIN, Role.COACH)
  @ApiOperation({ summary: 'Update squad member status' })
  @ApiParam({ name: 'teamId', description: 'Team ID' })
  @ApiParam({ name: 'squadMemberId', description: 'Squad Member ID' })
  @ApiResponse({
    status: 200,
    description: 'Squad member status updated successfully',
    type: SquadResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only admin or coach can update status',
  })
  @ApiResponse({ status: 404, description: 'Squad member not found' })
  async updateSquadStatus(
    @Param('teamId') teamId: string,
    @Param('squadMemberId') squadMemberId: string,
    @Body() updateSquadStatusDto: UpdateSquadStatusDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<SquadResponseDto> {
    this.logger.log(`Updating status for squad member ${squadMemberId}`);
    return this.squadService.updateSquadStatus(
      teamId,
      squadMemberId,
      updateSquadStatusDto,
      req.user.id,
      req.user.role,
    );
  }

  @Delete('team/:teamId/member/:squadMemberId')
  @Roles(Role.ADMIN, Role.COACH)
  @ApiOperation({ summary: 'Remove player from squad' })
  @ApiParam({ name: 'teamId', description: 'Team ID' })
  @ApiParam({ name: 'squadMemberId', description: 'Squad Member ID' })
  @ApiResponse({
    status: 200,
    description: 'Player removed from squad successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only admin or coach can manage squad',
  })
  @ApiResponse({ status: 404, description: 'Squad member not found' })
  async removeFromSquad(
    @Param('teamId') teamId: string,
    @Param('squadMemberId') squadMemberId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    this.logger.log(
      `Removing squad member ${squadMemberId} from team ${teamId}`,
    );
    return this.squadService.removeFromSquad(
      teamId,
      squadMemberId,
      req.user.id,
      req.user.role,
    );
  }
}
