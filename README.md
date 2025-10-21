# Team Manager Server

A NestJS application with Prisma ORM for managing football teams, players, matches, and events.

## 📚 API Documentation

Interactive Swagger/OpenAPI documentation is available at:
**http://localhost:3030/api**

The documentation includes:

- ✅ Complete API schema with request/response examples
- ✅ Interactive testing interface
- ✅ JWT authentication setup
- ✅ All endpoints organized by tags (Authentication, Teams, Players, Coaches)
- ✅ Model definitions and validation rules

## 🚀 Quick Start w ```bash

    curl -X GET http://localhost:3030/teams/TEAM_ID/users \
      -H "Authorization: Bearer ANY_TEAM_MEMBER_JWT_TOKEN"
    ```

## Features

### 🔐 Authentication & Authorization

- JWT-based authentication with access and refresh tokens
- Role-based access control (ADMIN, COACH, PLAYER)
- User registration and login
- Protected routes with guards and decorators
- Password hashing with scrypt algorithm
- Brute force protection on login attempts

### 👥 Team Management

- Create, read, update, delete teams (Admin only)
- View all teams (Admin) or user's teams (Others)
- Add/remove existing users to/from teams
- Team-based data isolation and access control

### ⚽ Player Management

- Create players with custom passwords (Admin only)
- Players automatically assigned to specific team
- Players can login and access their team data
- Secure password creation and validation

### 🏃‍♂️ Coach Management

- Create coaches with auto-generated temporary passwords (Admin only)
- Coaches automatically assigned to specific team
- Coaches can login and access their team data
- Temporary password system for initial access

### 🛠️ Technical Features

- **Database:** PostgreSQL with Prisma ORM
- **Containerization:** Docker with automatic migrations
- **Logging:** Pino with structured JSON output
- **Validation:** Input validation with class-validator
- **Exception Handling:** Global exception filters
- **Hot Reload:** Development mode with file watching
- **API Documentation:** RESTful endpoints with proper HTTP methods

## Database Schema

The application uses the following main entities:

### User Roles

- **ADMIN**: Can create/manage teams, create players and coaches
- **COACH**: Can view their team information and members
- **PLAYER**: Can view their team information and members

### Core Models

- **User**: Stores user information with role and team assignment
- **Team**: Represents a football team with admin, players, and coaches
- **Event**: Training sessions and matches (future implementation)
- **Squad**: Player roster with statistics (future implementation)

### 4. View Logs

````bash
# Application logs
docker logs team-manager-app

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
````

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

### Testing the API

1. **Start the application:**

   ```bash
   docker-compose up --build -d
   ```

   Once started, you can access:
   - **API:** http://localhost:3030
   - **Swagger Documentation:** http://localhost:3030/api

2. **Create an admin user:**

   ```bash
   curl -X POST http://localhost:3030/auth/register
     -H "Content-Type: application/json"
     -d '{
       "email": "admin@teammanager.com",
       "password": "password123",
       "fullName": "Admin User",
       "role": "ADMIN"
     }'
   ```

3. **Login and get JWT token:**

   ```bash
   curl -X POST http://localhost:3030/auth/login
     -H "Content-Type: application/json"
     -d '{
       "email": "admin@teammanager.com",
       "password": "password123"
     }'
   ```

   Save the `access_token` from the response for subsequent requests.

4. **Create a team:**

   ```bash
   curl -X POST http://localhost:3030/teams
     -H "Content-Type: application/json"
     -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
     -d '{
       "name": "FC Barcelona",
       "city": "Barcelona"
     }'
   ```

   Save the team `id` from the response.

5. **Create a player for the team:**

   ```bash
   curl -X POST http://localhost:3030/teams/TEAM_ID/players
     -H "Content-Type: application/json"
     -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
     -d '{
       "email": "messi@fcbarcelona.com",
       "fullName": "Lionel Messi",
       "password": "player123"
     }'
   ```

6. **Create a coach for the team:**

   ```bash
   curl -X POST http://localhost:3030/teams/TEAM_ID/coaches
     -H "Content-Type: application/json"
     -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
     -d '{
       "email": "guardiola@fcbarcelona.com",
       "fullName": "Pep Guardiola"
     }'
   ```

   Note the temporary password in the response.

7. **Test player login:**

   ```bash
   curl -X POST http://localhost:3030/auth/login
     -H "Content-Type: application/json"
     -d '{
       "email": "messi@fcbarcelona.com",
       "password": "player123"
     }'
   ```

8. **Test coach login (try twice due to brute force protection):**

   ```bash
   curl -X POST http://localhost:3030/auth/login
     -H "Content-Type: application/json"
     -d '{
       "email": "guardiola@fcbarcelona.com",
       "password": "TEMPORARY_PASSWORD_FROM_STEP_6"
     }'
   ```

9. **Test team access as player/coach:**

   ```bash
   curl -X GET http://localhost:3030/teams
     -H "Authorization: Bearer PLAYER_OR_COACH_JWT_TOKEN"
   ```

10. **View team members:**
    ```bash
    curl -X GET http://localhost:3030/teams/TEAM_ID/users
      -H "Authorization: Bearer ANY_TEAM_MEMBER_JWT_TOKEN"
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

#### Authentication

```bash
# Register new user
POST /auth/register
{
  "email": "admin@teammanager.com",
  "password": "password123",
  "fullName": "Admin User",
  "role": "ADMIN"
}

# Login
POST /auth/login
{
  "email": "admin@teammanager.com",
  "password": "password123"
}

# Get current user profile (requires JWT token)
GET /auth/profile
Authorization: Bearer <your-jwt-token>

# Verify JWT token
POST /auth/verify
{
  "token": "your-jwt-token"
}
```

#### Team Management (Admin Only)

```bash
# Create a new team
POST /teams
Authorization: Bearer <admin-jwt-token>
{
  "name": "FC Barcelona",
  "city": "Barcelona"
}

# Get teams (all for admin, user's teams for others)
GET /teams
Authorization: Bearer <jwt-token>

# Get specific team details
GET /teams/:teamId
Authorization: Bearer <jwt-token>

# Update team
PATCH /teams/:teamId
Authorization: Bearer <admin-jwt-token>
{
  "name": "Updated Team Name",
  "city": "Updated City"
}

# Delete team
DELETE /teams/:teamId
Authorization: Bearer <admin-jwt-token>

# Get team users
GET /teams/:teamId/users
Authorization: Bearer <jwt-token>

# Add existing user to team
POST /teams/:teamId/users
Authorization: Bearer <admin-jwt-token>
{
  "userId": "user-uuid"
}

# Remove user from team
DELETE /teams/:teamId/users/:userId
Authorization: Bearer <admin-jwt-token>
```

#### Player Management (Admin Only)

```bash
# Create new player for team
POST /teams/:teamId/players
Authorization: Bearer <admin-jwt-token>
{
  "email": "player@example.com",
  "fullName": "Player Name",
  "password": "player123"
}
```

#### Coach Management (Admin Only)

```bash
# Create new coach for team (with temporary password)
POST /teams/:teamId/coaches
Authorization: Bearer <admin-jwt-token>
{
  "email": "coach@example.com",
  "fullName": "Coach Name"
}
# Response includes temporary password for coach to login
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

#nest g resource squad --no-spec
