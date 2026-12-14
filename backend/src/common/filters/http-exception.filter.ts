import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

interface ErrorResponseBody {
  statusCode: number;
  timestamp: string;
  path: string;
  message: string | string[];
  error?: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();
    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : undefined;
    const responseBody = this.createResponseBody(
      statusCode,
      request,
      exceptionResponse,
    );

    if (statusCode >= 500) {
      const error =
        exception instanceof Error
          ? (exception.stack ?? exception.message)
          : '';
      this.logger.error(
        JSON.stringify({
          event: 'http_exception',
          statusCode,
          method: request.method,
          path: this.getRoutePath(request),
        }),
        error,
      );
    }

    response.status(statusCode).json(responseBody);
  }

  private createResponseBody(
    statusCode: number,
    request: Request,
    exceptionResponse: string | object | undefined,
  ): ErrorResponseBody {
    const message = this.getMessage(statusCode, exceptionResponse);
    const error =
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'error' in exceptionResponse &&
      typeof exceptionResponse.error === 'string'
        ? exceptionResponse.error
        : undefined;

    return {
      statusCode,
      timestamp: new Date().toISOString(),
      path: request.originalUrl.split('?')[0],
      message,
      ...(error ? { error } : {}),
    };
  }

  private getMessage(
    statusCode: number,
    exceptionResponse: string | object | undefined,
  ): string | string[] {
    if (typeof exceptionResponse === 'string') {
      return exceptionResponse;
    }

    if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse &&
      (typeof exceptionResponse.message === 'string' ||
        (Array.isArray(exceptionResponse.message) &&
          exceptionResponse.message.every(
            (item): item is string => typeof item === 'string',
          )))
    ) {
      return exceptionResponse.message;
    }

    return statusCode >= 500 ? 'Internal server error' : 'Request failed';
  }

  private getRoutePath(request: Request): string {
    const route: unknown = request.route;
    if (typeof route === 'object' && route !== null && 'path' in route) {
      const routePath: unknown = route.path;
      if (typeof routePath === 'string') {
        return routePath;
      }
    }

    return request.path;
  }
}
