import {
  Injectable,
  NotFoundException,
  Logger,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { Role } from '@prisma/client';

@Injectable()
export class LocationService {
  private readonly logger = new Logger(LocationService.name);

  constructor(private prisma: PrismaService) {}

  async create(
    createLocationDto: CreateLocationDto,
    userId: string,
    userRole: Role,
  ) {
    this.logger.log(
      `Creating location: ${createLocationDto.name} by user: ${userId}`,
    );

    // Only ADMIN can create locations
    if (userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can create locations');
    }

    const location = await this.prisma.location.create({
      data: {
        name: createLocationDto.name,
        address: createLocationDto.address,
        latitude: createLocationDto.latitude,
        longitude: createLocationDto.longitude,
      },
    });

    this.logger.log(
      `Location created successfully: ${location.name} (${location.id})`,
    );
    return location;
  }

  async findAll() {
    this.logger.log('Getting all locations');
    return this.prisma.location.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    this.logger.log(`Finding location: ${id}`);

    const location = await this.prisma.location.findUnique({
      where: { id },
    });

    if (!location) {
      throw new NotFoundException('Location not found');
    }

    return location;
  }

  async update(
    id: string,
    updateLocationDto: UpdateLocationDto,
    userId: string,
    userRole: Role,
  ) {
    this.logger.log(`Updating location: ${id} by user: ${userId}`);

    // Only ADMIN can update locations
    if (userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can update locations');
    }

    const existingLocation = await this.prisma.location.findUnique({
      where: { id },
    });

    if (!existingLocation) {
      throw new NotFoundException('Location not found');
    }

    const updatedLocation = await this.prisma.location.update({
      where: { id },
      data: {
        ...(updateLocationDto.name && { name: updateLocationDto.name }),
        ...(updateLocationDto.address !== undefined && {
          address: updateLocationDto.address,
        }),
        ...(updateLocationDto.latitude !== undefined && {
          latitude: updateLocationDto.latitude,
        }),
        ...(updateLocationDto.longitude !== undefined && {
          longitude: updateLocationDto.longitude,
        }),
      },
    });

    this.logger.log(
      `Location updated successfully: ${updatedLocation.name} (${updatedLocation.id})`,
    );
    return updatedLocation;
  }

  async remove(id: string, userId: string, userRole: Role): Promise<void> {
    this.logger.log(`Deleting location: ${id} by user: ${userId}`);

    // Only ADMIN can delete locations
    if (userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can delete locations');
    }

    const location = await this.prisma.location.findUnique({
      where: { id },
    });

    if (!location) {
      throw new NotFoundException('Location not found');
    }

    await this.prisma.location.delete({
      where: { id },
    });

    this.logger.log(`Location deleted successfully: ${id}`);
  }
}
