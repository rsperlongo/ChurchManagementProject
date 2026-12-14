import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, catchError, tap, throwError } from 'rxjs';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RequestLoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const startedAt = performance.now();
    const route: unknown = request.route;
    const routePath =
      typeof route === 'object' && route !== null && 'path' in route
        ? route.path
        : undefined;
    const path = typeof routePath === 'string' ? routePath : request.path;

    return next.handle().pipe(
      tap({
        complete: () =>
          this.logger.log(
            JSON.stringify({
              event: 'http_request',
              method: request.method,
              path,
              statusCode: response.statusCode,
              durationMs: Math.round(performance.now() - startedAt),
            }),
          ),
      }),
      catchError((error: unknown) => {
        const statusCode =
          error instanceof HttpException ? error.getStatus() : 500;
        if (statusCode < 500) {
          this.logger.warn(
            JSON.stringify({
              event: 'http_request',
              method: request.method,
              path,
              statusCode,
              durationMs: Math.round(performance.now() - startedAt),
            }),
          );
        }
        return throwError(() => error);
      }),
    );
  }
}
