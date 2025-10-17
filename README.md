<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

# Team Manager Server

A NestJS application with Prisma ORM for managing football teams, players, matches, and events.

## 🚀 Quick Start with Docker

### Prerequisites

- Docker
- Docker Compose

### 1. Start the Application

```bash
# Build and start all services (database + app)
# This automatically:
# - Starts PostgreSQL database
# - Waits for database to be ready
# - Runs Prisma migrations to create tables
# - Generates Prisma client
# - Starts the NestJS application
docker-compose up --build -d

# Check if containers are running
docker ps
```

> **✨ Automatic Setup**: The Docker setup includes an entrypoint script that automatically handles database migrations, so you don't need to run them manually!

### 2. Verify Setup

```bash
# Check application logs to confirm migrations ran successfully
docker logs team-manager-app

# You should see:
# "Database is ready!"
# "Running database migrations..."
# "Generating Prisma client..."
# "Starting application..."
# "Application is running on: http://localhost:3030"
```

### 3. Test the API

```bash
# Test basic endpoint
curl http://localhost:3030/
# Expected: Hello World!

# Register a new user
curl -X POST http://localhost:3030/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "fullName": "Test User"
  }'
# Expected: JSON response with access_token, refresh_token, and user info

# Test authenticated endpoint (use token from registration response)
curl -X GET http://localhost:3030/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
# Expected: User profile information
```

### 4. View Logs

```bash
# Application logs
docker logs team-manager-app

# Database logs
docker logs team-manager-db

# Follow logs in real-time
docker logs -f team-manager-app
```

### 5. Stop the Application

```bash
# Stop containers
docker-compose down

# Stop and remove volumes (⚠️ deletes database data)
docker-compose down -v
```

## 📊 Database Management

```bash
# Open Prisma Studio (database GUI)
docker exec team-manager-app pnpm prisma studio
# Then visit: http://localhost:5555

# Reset database (⚠️ deletes all data)
docker exec team-manager-app pnpm prisma migrate reset --force

# Check migration status
docker exec team-manager-app pnpm prisma migrate status
```

## 🔧 Development Setup

If you prefer local development without Docker:

```bash
# Install dependencies
pnpm install

# Start PostgreSQL (or use Docker for DB only)
docker run -d \
  --name postgres-dev \
  -e POSTGRES_DB=team_manager \
  -e POSTGRES_USER=username \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:15-alpine

# Set environment variables
export DATABASE_URL="postgresql://username:password@localhost:5432/team_manager?schema=public"
export JWT_SECRET="your-super-secret-jwt-key-here"
export PORT="3030"

# Run migrations and start app
pnpm prisma migrate dev
pnpm start:dev
```

## Authentication

The application uses JWT-based authentication with role-based access control.

### Default Credentials (after seeding)

- **Admin**: `admin@teammanager.com` / `password123`
- **Coach**: `coach@teammanager.com` / `password123`
- **Player 1**: `player1@teammanager.com` / `password123`
- **Player 2**: `player2@teammanager.com` / `password123`

### API Endpoints

```bash
# Login
POST /auth/login
{
  "email": "admin@teammanager.com",
  "password": "password123"
}

# Get current user profile (requires JWT token)
GET /auth/profile
Authorization: Bearer <your-jwt-token>

# Invite new user (Admin only)
POST /auth/invite
Authorization: Bearer <admin-jwt-token>
{
  "email": "newuser@example.com",
  "fullName": "New User",
  "role": "COACH",
  "teamId": "optional-team-id"
}

# Complete invitation (set password)
POST /auth/complete-invitation
{
  "token": "invitation-token-from-email",
  "password": "newpassword123"
}

# Validate invitation token
POST /auth/validate-invite
{
  "token": "invitation-token-from-email"
}
```

### Roles

- **ADMIN**: Can invite users, manage all teams
- **COACH**: Can manage assigned team
- **ANALYST**: Can view analytics for assigned team
- **PLAYER**: Can view own profile and team information

## Prisma Commands

```bash
# Generate Prisma Client
$ pnpm run prisma:generate

# Create and apply a new migration
$ pnpm run prisma:migrate

# Deploy migrations (production)
$ pnpm run prisma:deploy

# Open Prisma Studio (database GUI)
$ pnpm run prisma:studio

# Seed the database
$ pnpm run prisma:seed
```

## Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## Run tests

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ pnpm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
