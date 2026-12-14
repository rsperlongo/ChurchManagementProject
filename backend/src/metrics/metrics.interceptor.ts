import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { HttpException } from '@nestjs/common';
import { MetricsService } from './metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly metricsService: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const path = request.path;
    if (path === '/metrics' || path.endsWith('/metrics')) {
      return next.handle();
    }

    const requestRoute: unknown = request.route;
    const routePath =
      typeof requestRoute === 'object' &&
      requestRoute !== null &&
      'path' in requestRoute
        ? requestRoute.path
        : undefined;
    const route =
      typeof routePath === 'string'
        ? `${request.baseUrl}${routePath}`
        : 'unmatched';
    const startedAt = performance.now();
    const record = (statusCode: number): void => {
      this.metricsService.recordRequest(
        request.method,
        route,
        statusCode,
        (performance.now() - startedAt) / 1000,
      );
    };

    return next.handle().pipe(
      tap(() => record(response.statusCode)),
      catchError((error: unknown) => {
        record(error instanceof HttpException ? error.getStatus() : 500);
        return throwError(() => error);
      }),
    );
  }
}
