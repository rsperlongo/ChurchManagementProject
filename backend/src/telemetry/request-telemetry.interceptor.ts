import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { createRequire } from 'node:module';
import { Request, Response } from 'express';
import { Observable, finalize } from 'rxjs';

const requireFromMicrosoft = createRequire(
  require.resolve('@microsoft/opentelemetry'),
);
const { context, SpanKind, SpanStatusCode, trace } = requireFromMicrosoft(
  '@opentelemetry/api',
) as typeof import('@opentelemetry/api');
const tracer = trace.getTracer('church-management-api');

export class RequestTelemetryInterceptor implements NestInterceptor {
  intercept(
    executionContext: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    if (executionContext.getType() !== 'http') return next.handle();

    const request = executionContext.switchToHttp().getRequest<Request>();
    const response = executionContext.switchToHttp().getResponse<Response>();
    if (request.path === '/metrics') return next.handle();

    const method = request.method;
    const route = (request as unknown as { route?: { path?: unknown } }).route
      ?.path;
    const routePath =
      typeof route === 'string' ? `${request.baseUrl}${route}` : undefined;
    const span = tracer.startSpan(
      routePath ? `${method} ${routePath}` : `${method} HTTP request`,
      {
        kind: SpanKind.SERVER,
        attributes: {
          'http.request.method': method,
          'http.method': method,
          ...(routePath
            ? {
                'http.route': routePath,
                'url.scheme': request.protocol,
                'server.address': request.hostname,
                'url.path': routePath,
                'url.full': `${request.protocol}://${request.hostname}${routePath}`,
              }
            : {}),
        },
      },
    );

    let ended = false;
    const endSpan = () => {
      if (ended) return;
      ended = true;
      span.setAttribute('http.response.status_code', response.statusCode);
      span.setAttribute('http.status_code', response.statusCode);
      if (response.statusCode >= 500) {
        span.setStatus({ code: SpanStatusCode.ERROR });
      }
      span.end();
    };

    response.once('finish', endSpan);
    response.once('close', endSpan);

    const requestContext = trace.setSpan(context.active(), span);
    const result = next.handle();
    return new Observable<unknown>((subscriber) =>
      context.with(requestContext, () => result.subscribe(subscriber)),
    ).pipe(
      finalize(() => {
        if (!ended && response.writableEnded) endSpan();
      }),
    );
  }
}
