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
import { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { EventService } from './event.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import {
  AddParticipantDto,
  UpdateParticipationDto,
} from './dto/participation.dto';
import { EventResponseDto } from './dto/response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('events')
export class EventController {
  private readonly logger = new Logger(EventController.name);

  constructor(private readonly eventService: EventService) {}

  @Post('team/:teamId')
  @Roles(Role.ADMIN, Role.COACH)
  @ApiOperation({ summary: 'Create a new event for a team' })
  @ApiParam({ name: 'teamId', description: 'Team ID' })
  @ApiResponse({
    status: 201,
    description: 'Event created successfully',
    type: EventResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only admin or coach can create events',
  })
  @ApiResponse({ status: 404, description: 'Team not found' })
  async createEvent(
    @Param('teamId') teamId: string,
    @Body() createEventDto: CreateEventDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<EventResponseDto> {
    this.logger.log(`Creating event for team ${teamId} by user ${req.user.id}`);
    return this.eventService.createEvent(teamId, createEventDto, req.user.id);
  }

  @Get('team/:teamId')
  @ApiOperation({ summary: 'Get all events for a team' })
  @ApiParam({ name: 'teamId', description: 'Team ID' })
  @ApiResponse({
    status: 200,
    description: 'Events retrieved successfully',
    type: [EventResponseDto],
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Access denied to this team',
  })
  @ApiResponse({ status: 404, description: 'Team not found' })
  async findEventsByTeam(
    @Param('teamId') teamId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<EventResponseDto[]> {
    this.logger.log(`Finding events for team ${teamId} by user ${req.user.id}`);
    return this.eventService.findEventsByTeam(
      teamId,
      req.user.id,
      req.user.role,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({
    status: 200,
    description: 'Event retrieved successfully',
    type: EventResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Access denied to this event',
  })
  @ApiResponse({ status: 404, description: 'Event not found' })
  async findOne(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<EventResponseDto> {
    this.logger.log(`Finding event ${id} by user ${req.user.id}`);
    return this.eventService.findOne(id, req.user.id, req.user.role);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.COACH)
  @ApiOperation({ summary: 'Update an event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({
    status: 200,
    description: 'Event updated successfully',
    type: EventResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only event creator or admin can update',
  })
  @ApiResponse({ status: 404, description: 'Event not found' })
  async updateEvent(
    @Param('id') id: string,
    @Body() updateEventDto: UpdateEventDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<EventResponseDto> {
    this.logger.log(`Updating event ${id} by user ${req.user.id}`);
    return this.eventService.updateEvent(
      id,
      updateEventDto,
      req.user.id,
      req.user.role,
    );
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.COACH)
  @ApiOperation({ summary: 'Delete an event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Event deleted successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only event creator or admin can delete',
  })
  @ApiResponse({ status: 404, description: 'Event not found' })
  async deleteEvent(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    this.logger.log(`Deleting event ${id} by user ${req.user.id}`);
    return this.eventService.deleteEvent(id, req.user.id, req.user.role);
  }

  @Post(':id/participants')
  @Roles(Role.ADMIN, Role.COACH)
  @ApiOperation({ summary: 'Add a participant to an event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({
    status: 201,
    description: 'Participant added successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only event creator or admin can add participants',
  })
  @ApiResponse({ status: 404, description: 'Event or user not found' })
  @ApiResponse({
    status: 409,
    description: 'Conflict - User is already a participant',
  })
  async addParticipant(
    @Param('id') id: string,
    @Body() addParticipantDto: AddParticipantDto,
    @Request() req: AuthenticatedRequest,
  ) {
    this.logger.log(
      `Adding participant ${addParticipantDto.userId} to event ${id}`,
    );
    return this.eventService.addParticipant(
      id,
      addParticipantDto.userId,
      req.user.id,
      req.user.role,
    );
  }

  @Patch(':id/participants/:userId')
  @ApiOperation({ summary: 'Update participation status' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiParam({ name: 'userId', description: 'Participant User ID' })
  @ApiResponse({
    status: 200,
    description: 'Participation status updated successfully',
  })
  @ApiResponse({ status: 403, description: 'Forbidden - Access denied' })
  @ApiResponse({ status: 404, description: 'Event or participation not found' })
  async updateParticipation(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Body() updateParticipationDto: UpdateParticipationDto,
    @Request() req: AuthenticatedRequest,
  ) {
    this.logger.log(`Updating participation for user ${userId} in event ${id}`);
    return this.eventService.updateParticipation(
      id,
      userId,
      updateParticipationDto,
      req.user.id,
      req.user.role,
    );
  }

  @Delete(':id/participants/:userId')
  @Roles(Role.ADMIN, Role.COACH)
  @ApiOperation({ summary: 'Remove a participant from an event' })
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiParam({ name: 'userId', description: 'Participant User ID' })
  @ApiResponse({
    status: 200,
    description: 'Participant removed successfully',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - Only event creator or admin can remove participants',
  })
  @ApiResponse({ status: 404, description: 'Event or participation not found' })
  async removeParticipant(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    this.logger.log(`Removing participant ${userId} from event ${id}`);
    return this.eventService.removeParticipant(
      id,
      userId,
      req.user.id,
      req.user.role,
    );
  }
}
