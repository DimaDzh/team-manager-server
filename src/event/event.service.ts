import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { Event, Role, ParticipationStatus } from '@prisma/client';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { UpdateParticipationDto } from './dto/participation.dto';
import { SquadService } from '../squad/squad.service';

@Injectable()
export class EventService {
  private readonly logger = new Logger(EventService.name);

  constructor(
    private prisma: PrismaService,
    private squadService: SquadService,
  ) {}

  // Create event - only ADMIN or COACH can create events
  async createEvent(
    teamId: string,
    createEventDto: CreateEventDto,
    userId: string,
  ) {
    this.logger.log(
      `Creating event: ${createEventDto.title} for team ${teamId} by user: ${userId}`,
    );

    // Verify the user is admin or coach
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || (user.role !== Role.ADMIN && user.role !== Role.COACH)) {
      throw new ForbiddenException('Only admins and coaches can create events');
    }

    // Verify team exists and user has access
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      include: { users: true },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check if user has access to this team
    if (user.role !== Role.ADMIN && !team.users.some((u) => u.id === userId)) {
      throw new ForbiddenException('You do not have access to this team');
    }

    // Create the event first
    const event = await this.prisma.event.create({
      data: {
        title: createEventDto.title,
        type: createEventDto.type,
        description: createEventDto.description,
        start: new Date(createEventDto.start),
        end: new Date(createEventDto.end),
        isAllDay: createEventDto.isAllDay || false,
        locationId: createEventDto.locationId,
        recurrenceRule: createEventDto.recurrenceRule,
        teamId: teamId,
        createdById: userId,
      },
    });

    // Get active squad members and add them to the event automatically
    const squadMembers = await this.squadService.getActiveSquadMembers(teamId);

    if (squadMembers.length > 0) {
      const participantsData = squadMembers.map((squadMember) => ({
        userId: squadMember.userId,
        eventId: event.id,
        status: ParticipationStatus.PENDING,
      }));

      await this.prisma.eventParticipant.createMany({
        data: participantsData,
      });

      this.logger.log(
        `Added ${squadMembers.length} squad members to event ${event.id}`,
      );
    }

    // Return the event with all included data
    const eventWithDetails = await this.prisma.event.findUnique({
      where: { id: event.id },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        location: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        participants: {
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
        },
      },
    });

    if (!eventWithDetails) {
      throw new NotFoundException('Event not found after creation');
    }

    this.logger.log(`Event created successfully: ${event.title} (${event.id})`);
    return eventWithDetails;
  }

  // Get events for a team
  async findEventsByTeam(teamId: string, userId: string, userRole: Role) {
    this.logger.log(`Finding events for team: ${teamId} by user: ${userId}`);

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

    return this.prisma.event.findMany({
      where: { teamId },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        location: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        participants: {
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
        },
      },
      orderBy: { start: 'desc' },
    });
  }

  // Get specific event
  async findOne(eventId: string, userId: string, userRole: Role) {
    this.logger.log(`Finding event: ${eventId} by user: ${userId}`);

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        team: { include: { users: true } },
        createdBy: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        location: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        participants: {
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
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Check access permissions
    if (
      userRole !== Role.ADMIN &&
      !event.team.users.some((u) => u.id === userId)
    ) {
      throw new ForbiddenException('Access denied to this event');
    }

    return event;
  }

  // Update event - only creator or ADMIN can update
  async updateEvent(
    eventId: string,
    updateEventDto: UpdateEventDto,
    userId: string,
    userRole: Role,
  ) {
    this.logger.log(`Updating event: ${eventId} by user: ${userId}`);

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        team: { include: { users: true } },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Check permissions: only creator or admin can update
    if (userRole !== Role.ADMIN && event.createdById !== userId) {
      throw new ForbiddenException(
        'Only event creator or admin can update events',
      );
    }

    const updatedEvent = await this.prisma.event.update({
      where: { id: eventId },
      data: {
        ...(updateEventDto.title && { title: updateEventDto.title }),
        ...(updateEventDto.type && { type: updateEventDto.type }),
        ...(updateEventDto.description !== undefined && {
          description: updateEventDto.description,
        }),
        ...(updateEventDto.start && { start: new Date(updateEventDto.start) }),
        ...(updateEventDto.end && { end: new Date(updateEventDto.end) }),
        ...(updateEventDto.isAllDay !== undefined && {
          isAllDay: updateEventDto.isAllDay,
        }),
        ...(updateEventDto.locationId !== undefined && {
          locationId: updateEventDto.locationId,
        }),
        ...(updateEventDto.recurrenceRule !== undefined && {
          recurrenceRule: updateEventDto.recurrenceRule,
        }),
      },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
          },
        },
        location: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        participants: {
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
        },
      },
    });

    this.logger.log(
      `Event updated successfully: ${updatedEvent.title} (${updatedEvent.id})`,
    );
    return updatedEvent;
  }

  // Delete event - only creator or ADMIN can delete
  async deleteEvent(
    eventId: string,
    userId: string,
    userRole: Role,
  ): Promise<void> {
    this.logger.log(`Deleting event: ${eventId} by user: ${userId}`);

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Check permissions: only creator or admin can delete
    if (userRole !== Role.ADMIN && event.createdById !== userId) {
      throw new ForbiddenException(
        'Only event creator or admin can delete events',
      );
    }

    await this.prisma.event.delete({
      where: { id: eventId },
    });

    this.logger.log(`Event deleted successfully: ${eventId}`);
  }

  // Add participant to event - only creator or ADMIN
  async addParticipant(
    eventId: string,
    participantUserId: string,
    userId: string,
    userRole: Role,
  ) {
    this.logger.log(
      `Adding participant ${participantUserId} to event ${eventId} by user: ${userId}`,
    );

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        team: { include: { users: true } },
        participants: true,
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Check permissions: only creator or admin can add participants
    if (userRole !== Role.ADMIN && event.createdById !== userId) {
      throw new ForbiddenException(
        'Only event creator or admin can add participants',
      );
    }

    // Verify participant user exists and is in the team
    const participantUser = await this.prisma.user.findUnique({
      where: { id: participantUserId },
    });

    if (!participantUser) {
      throw new NotFoundException('Participant user not found');
    }

    if (!event.team.users.some((u) => u.id === participantUserId)) {
      throw new ForbiddenException('User is not a member of this team');
    }

    // Check if already participant
    if (event.participants.some((p) => p.userId === participantUserId)) {
      throw new ConflictException(
        'User is already a participant in this event',
      );
    }

    const participant = await this.prisma.eventParticipant.create({
      data: {
        userId: participantUserId,
        eventId: eventId,
        status: ParticipationStatus.PENDING,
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
      `Participant added successfully: ${participantUserId} to event ${eventId}`,
    );
    return participant;
  }

  // Update participation status - participant themselves or creator/admin
  async updateParticipation(
    eventId: string,
    participantUserId: string,
    updateParticipationDto: UpdateParticipationDto,
    userId: string,
    userRole: Role,
  ) {
    this.logger.log(
      `Updating participation status for user ${participantUserId} in event ${eventId}`,
    );

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const participant = await this.prisma.eventParticipant.findFirst({
      where: {
        eventId: eventId,
        userId: participantUserId,
      },
    });

    if (!participant) {
      throw new NotFoundException('Participation not found');
    }

    // Check permissions: participant themselves, event creator, or admin
    if (
      userRole !== Role.ADMIN &&
      event.createdById !== userId &&
      participantUserId !== userId
    ) {
      throw new ForbiddenException('Access denied');
    }

    const updatedParticipant = await this.prisma.eventParticipant.update({
      where: { id: participant.id },
      data: { status: updateParticipationDto.status },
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
      `Participation updated: ${participantUserId} status is now ${updateParticipationDto.status}`,
    );
    return updatedParticipant;
  }

  // Remove participant from event - only creator or ADMIN
  async removeParticipant(
    eventId: string,
    participantUserId: string,
    userId: string,
    userRole: Role,
  ): Promise<void> {
    this.logger.log(
      `Removing participant ${participantUserId} from event ${eventId}`,
    );

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const participant = await this.prisma.eventParticipant.findFirst({
      where: {
        eventId: eventId,
        userId: participantUserId,
      },
    });

    if (!participant) {
      throw new NotFoundException('Participation not found');
    }

    // Check permissions: only creator or admin can remove participants
    if (userRole !== Role.ADMIN && event.createdById !== userId) {
      throw new ForbiddenException(
        'Only event creator or admin can remove participants',
      );
    }

    await this.prisma.eventParticipant.delete({
      where: { id: participant.id },
    });

    this.logger.log(
      `Participant removed successfully: ${participantUserId} from event ${eventId}`,
    );
  }
}
