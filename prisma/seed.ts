import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Hash password for all users
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create admin user
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@teammanager.com',
      password: hashedPassword,
      fullName: 'System Administrator',
      role: Role.ADMIN,
    },
  });

  // Create a team
  const team = await prisma.team.create({
    data: {
      name: 'Example Football Club',
      logoUrl: 'https://example.com/logo.png',
      createdById: adminUser.id,
    },
  });

  // Create a coach user
  await prisma.user.create({
    data: {
      email: 'coach@teammanager.com',
      password: hashedPassword,
      fullName: 'Head Coach',
      role: Role.COACH,
      teamId: team.id,
    },
  });

  // Create player users
  const playerUser1 = await prisma.user.create({
    data: {
      email: 'player1@teammanager.com',
      password: hashedPassword,
      fullName: 'John Striker',
      role: Role.PLAYER,
      teamId: team.id,
    },
  });

  const playerUser2 = await prisma.user.create({
    data: {
      email: 'player2@teammanager.com',
      password: hashedPassword,
      fullName: 'Mike Defender',
      role: Role.PLAYER,
      teamId: team.id,
    },
  });

  // Create player profiles
  await prisma.player.create({
    data: {
      userId: playerUser1.id,
      teamId: team.id,
      position: 'Forward',
      number: 9,
      goals: 15,
      assists: 8,
    },
  });

  await prisma.player.create({
    data: {
      userId: playerUser2.id,
      teamId: team.id,
      position: 'Defender',
      number: 4,
      goals: 2,
      assists: 1,
    },
  });

  // Create an opponent
  const opponent = await prisma.opponent.create({
    data: {
      teamId: team.id,
      name: 'Rival FC',
      info: 'Strong attacking team with good midfield',
      youtubeLinks: ['https://youtube.com/watch?v=example1'],
    },
  });

  // Create a match
  await prisma.match.create({
    data: {
      teamId: team.id,
      opponentId: opponent.id,
      date: new Date('2024-12-01T15:00:00Z'),
      location: 'Home Stadium',
      result: '2-1',
      goalsFor: 2,
      goalsAgainst: 1,
    },
  });

  console.log('Seed data created successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
