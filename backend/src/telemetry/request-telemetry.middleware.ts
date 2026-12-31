import { createRequire } from 'node:module';
import { NextFunction, Request, Response } from 'express';

const requireFromMicrosoft = createRequire(
  require.resolve('@microsoft/opentelemetry'),
);
const { context, SpanKind, SpanStatusCode, trace } = requireFromMicrosoft(
  '@opentelemetry/api',
) as typeof import('@opentelemetry/api');
const tracer = trace.getTracer('church-management-api');

export function requestTelemetryMiddleware(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  if (request.path === '/metrics') {
    next();
    return;
  }

  const method = request.method;
  const span = tracer.startSpan(`${method} HTTP request`, {
    kind: SpanKind.SERVER,
    attributes: {
      'http.request.method': method,
      'http.method': method,
    },
  });

  let ended = false;
  const endSpan = () => {
    if (ended) return;
    ended = true;

    const route = (request as unknown as { route?: { path?: unknown } }).route
      ?.path;
    if (typeof route === 'string') {
      const routePath = `${request.baseUrl}${route}`;
      span.updateName(`${method} ${routePath}`);
      span.setAttribute('http.route', routePath);
      span.setAttribute('url.scheme', request.protocol);
      span.setAttribute('server.address', request.hostname);
      span.setAttribute('url.path', routePath);
      span.setAttribute(
        'url.full',
        `${request.protocol}://${request.hostname}${routePath}`,
      );
    }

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
  context.with(requestContext, next);
}
