import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { pinoHttp } from 'pino-http';
import pino from 'pino';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  // Create pino logger instance for HTTP requests
  const pinoLogger = pino({
    level: process.env.LOG_LEVEL || 'info',
    transport:
      process.env.NODE_ENV === 'development'
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'SYS:standard',
              ignore: 'hostname,pid',
            },
          }
        : undefined,
  });

  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  // Add global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Add HTTP request logging middleware
  app.use(
    pinoHttp({
      logger: pinoLogger,
      customLogLevel: function (req, res, err) {
        if (res.statusCode >= 400 && res.statusCode < 500) {
          return 'warn';
        } else if (res.statusCode >= 500 || err) {
          return 'error';
        } else if (res.statusCode >= 300 && res.statusCode < 400) {
          return 'silent';
        }
        return 'info';
      },
      serializers: {
        req: (req: any) => ({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          method: req.method as string,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          url: req.url as string,
          headers: {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            host: req.headers?.host as string,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            'user-agent': req.headers?.['user-agent'] as string,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            'content-type': req.headers?.['content-type'] as string,
          },
        }),
        res: (res: any) => ({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          statusCode: res.statusCode as number,
        }),
      },
    }),
  );

  // Enable global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable CORS for frontend
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Setup Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Team Manager API')
    .setDescription(
      'A comprehensive API for managing football teams, players, coaches, and events',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Authentication', 'User authentication and authorization')
    .addTag('Teams', 'Team management operations')
    .addTag('Players', 'Player management operations')
    .addTag('Coaches', 'Coach management operations')
    .addTag('Users', 'User management operations')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(
    `Swagger documentation available at: http://localhost:${port}/docs`,
  );
}

void bootstrap();
