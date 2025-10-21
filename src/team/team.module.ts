import { Module } from '@nestjs/common';
import { TeamService } from './team.service';
import { TeamController } from './team.controller';
import { PrismaModule } from '../database/prisma.module';
import { PasswordService } from '../common/password.service';

@Module({
  imports: [PrismaModule],
  controllers: [TeamController],
  providers: [TeamService, PasswordService],
  exports: [TeamService],
})
export class TeamModule {}
