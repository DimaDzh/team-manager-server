import { Injectable } from '@nestjs/common';
import { PrismaService } from './database/prisma.service';

@Injectable()
export class AppService {
  constructor(private prisma: PrismaService) {}

  getHello(): string {
    return 'Hello World!';
  }

  // Example method to demonstrate Prisma usage
  async getUsers() {
    return this.prisma.user.findMany({
      include: {
        team: true,
        player: true,
      },
    });
  }
}
