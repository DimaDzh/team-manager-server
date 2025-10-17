import { Injectable, ConsoleLogger } from '@nestjs/common';
import pino, { Logger } from 'pino';

@Injectable()
export class PinoLoggerService extends ConsoleLogger {
  private readonly pinoLogger: Logger;

  constructor() {
    super();
    this.pinoLogger = pino({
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
      formatters: {
        level: (label) => {
          return { level: label };
        },
      },
    });
  }

  log(message: any, context?: string) {
    super.log(message, context);
    this.pinoLogger.info({ context }, message);
  }

  error(message: any, trace?: string, context?: string) {
    super.error(message, trace, context);
    this.pinoLogger.error({ context, trace }, message);
  }

  warn(message: any, context?: string) {
    super.warn(message, context);
    this.pinoLogger.warn({ context }, message);
  }

  debug(message: any, context?: string) {
    super.debug(message, context);
    this.pinoLogger.debug({ context }, message);
  }

  verbose(message: any, context?: string) {
    super.verbose(message, context);
    this.pinoLogger.trace({ context }, message);
  }

  // Get the underlying pino logger for advanced usage
  getPinoLogger(): Logger {
    return this.pinoLogger;
  }
}
