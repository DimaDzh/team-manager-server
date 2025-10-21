import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class CreateLocationDto {
  @ApiProperty({
    description: 'Location name',
    example: 'Camp Nou Stadium',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Location address',
    example: "C. d'Arístides Maillol, 12, 08028 Barcelona, Spain",
    required: false,
  })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({
    description: 'Latitude coordinate',
    example: 41.3809,
    required: false,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  @IsOptional()
  latitude?: number;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: 2.1228,
    required: false,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  @IsOptional()
  longitude?: number;
}
