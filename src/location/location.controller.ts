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
import { LocationService } from './location.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { LocationResponseDto } from './dto/location-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@ApiTags('locations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('locations')
export class LocationController {
  private readonly logger = new Logger(LocationController.name);

  constructor(private readonly locationService: LocationService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new location' })
  @ApiResponse({
    status: 201,
    description: 'Location created successfully',
    type: LocationResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only admin can create locations',
  })
  async create(
    @Body() createLocationDto: CreateLocationDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<LocationResponseDto> {
    this.logger.log(`Creating location by user ${req.user.id}`);
    return this.locationService.create(
      createLocationDto,
      req.user.id,
      req.user.role,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all locations' })
  @ApiResponse({
    status: 200,
    description: 'Locations retrieved successfully',
    type: [LocationResponseDto],
  })
  async findAll(): Promise<LocationResponseDto[]> {
    this.logger.log('Getting all locations');
    return this.locationService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific location' })
  @ApiParam({ name: 'id', description: 'Location ID' })
  @ApiResponse({
    status: 200,
    description: 'Location retrieved successfully',
    type: LocationResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Location not found' })
  async findOne(@Param('id') id: string): Promise<LocationResponseDto> {
    this.logger.log(`Finding location ${id}`);
    return this.locationService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a location' })
  @ApiParam({ name: 'id', description: 'Location ID' })
  @ApiResponse({
    status: 200,
    description: 'Location updated successfully',
    type: LocationResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only admin can update locations',
  })
  @ApiResponse({ status: 404, description: 'Location not found' })
  async update(
    @Param('id') id: string,
    @Body() updateLocationDto: UpdateLocationDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<LocationResponseDto> {
    this.logger.log(`Updating location ${id} by user ${req.user.id}`);
    return this.locationService.update(
      id,
      updateLocationDto,
      req.user.id,
      req.user.role,
    );
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a location' })
  @ApiParam({ name: 'id', description: 'Location ID' })
  @ApiResponse({ status: 200, description: 'Location deleted successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only admin can delete locations',
  })
  @ApiResponse({ status: 404, description: 'Location not found' })
  async remove(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    this.logger.log(`Deleting location ${id} by user ${req.user.id}`);
    return this.locationService.remove(id, req.user.id, req.user.role);
  }
}
