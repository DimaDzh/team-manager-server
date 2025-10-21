import { ApiProperty } from '@nestjs/swagger';

export class LocationResponseDto {
  @ApiProperty({ description: 'Location ID' })
  id: string;

  @ApiProperty({ description: 'Location name' })
  name: string;

  @ApiProperty({ description: 'Location address', nullable: true })
  address: string | null;

  @ApiProperty({ description: 'Latitude coordinate', nullable: true })
  latitude: number | null;

  @ApiProperty({ description: 'Longitude coordinate', nullable: true })
  longitude: number | null;

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;
}
