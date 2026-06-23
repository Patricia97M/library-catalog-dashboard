import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../../domain/shared/errors/domain-error';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (exception instanceof DomainError) {
      this.logger.warn(`DomainError: ${exception.code} – ${exception.message}`);
      response.status(exception.statusCode).json({
        type: `https://api.libros.example.com/errors/${exception.code.toLowerCase()}`,
        title: exception.message,
        status: exception.statusCode,
        detail: exception.message,
        instance: request.url,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (exception instanceof HttpException) {
      this.logger.warn(`HttpException: ${exception.getStatus()} – ${exception.message}`);
      const status = exception.getStatus();
      const res = exception.getResponse();
      const message =
        typeof res === 'string'
          ? res
          : (res as Record<string, unknown>)?.message ?? exception.message;
      response.status(status).json({
        type: `https://api.libros.example.com/errors/http-${status}`,
        title: exception.message,
        status,
        detail: message,
        instance: request.url,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    this.logger.error(
      `Unhandled exception: ${exception instanceof Error ? exception.message : exception}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      type: 'https://api.libros.example.com/errors/internal-server-error',
      title: 'Internal Server Error',
      status: 500,
      detail: 'An unexpected error occurred',
      instance: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
