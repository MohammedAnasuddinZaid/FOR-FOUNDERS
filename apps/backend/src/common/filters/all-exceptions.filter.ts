import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { Prisma } from '@prisma/client';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();

    let httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorCode = 'INTERNAL_ERROR';
    let details: any = undefined;

    if (exception instanceof HttpException) {
      httpStatus = exception.getStatus();
      const response = exception.getResponse();
      if (typeof response === 'string') {
        message = response;
      } else if (typeof response === 'object') {
        const respObj = response as Record<string, any>;
        message = respObj.message || exception.message;
        errorCode = respObj.error || 'HTTP_ERROR';
        details = respObj.details || respObj.errors || undefined;
        if (Array.isArray(message)) {
          details = message;
          message = 'Validation failed';
        }
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      httpStatus = HttpStatus.BAD_REQUEST;
      errorCode = 'DATABASE_ERROR';
      switch (exception.code) {
        case 'P2002':
          httpStatus = HttpStatus.CONFLICT;
          message = 'Resource already exists';
          errorCode = 'CONFLICT';
          details = { fields: exception.meta?.target };
          break;
        case 'P2025':
          httpStatus = HttpStatus.NOT_FOUND;
          message = 'Resource not found';
          errorCode = 'NOT_FOUND';
          break;
        case 'P2003':
          httpStatus = HttpStatus.BAD_REQUEST;
          message = 'Foreign key constraint failed';
          errorCode = 'FOREIGN_KEY_ERROR';
          break;
        case 'P2014':
          httpStatus = HttpStatus.BAD_REQUEST;
          message = 'Required relation violation';
          errorCode = 'RELATION_ERROR';
          break;
        default:
          message = `Database error: ${exception.code}`;
          break;
      }
    } else if (exception instanceof Prisma.PrismaClientValidationError) {
      httpStatus = HttpStatus.BAD_REQUEST;
      message = 'Invalid data provided';
      errorCode = 'VALIDATION_ERROR';
    } else if (exception instanceof Error) {
      message = exception.message;
      if (exception.name === 'JsonWebTokenError') {
        httpStatus = HttpStatus.UNAUTHORIZED;
        errorCode = 'INVALID_TOKEN';
        message = 'Invalid authentication token';
      } else if (exception.name === 'TokenExpiredError') {
        httpStatus = HttpStatus.UNAUTHORIZED;
        errorCode = 'TOKEN_EXPIRED';
        message = 'Authentication token has expired';
      }
    }

    const responseBody = {
      statusCode: httpStatus,
      error: errorCode,
      message,
      details,
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(ctx.getRequest()),
      requestId: request.id,
    };

    if (httpStatus >= 500) {
      this.logger.error(
        `${request.method} ${request.url} - ${httpStatus} ${message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else {
      this.logger.warn(`${request.method} ${request.url} - ${httpStatus} ${message}`);
    }

    httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
  }
}
