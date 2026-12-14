import { Injectable } from '@nestjs/common';
import {
  collectDefaultMetrics,
  Counter,
  Histogram,
  prometheusContentType,
  Registry,
} from '@prometheus-io/client';

@Injectable()
export class MetricsService {
  private readonly registry = new Registry();
  private readonly requestCounter = new Counter({
    name: 'church_api_http_requests_total',
    help: 'Total number of HTTP requests handled by the API',
    labelNames: ['method', 'route', 'status_code'],
    registers: [this.registry],
  });
  private readonly requestDuration = new Histogram({
    name: 'church_api_http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'route'],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [this.registry],
  });

  constructor() {
    collectDefaultMetrics({ register: this.registry });
  }

  recordRequest(
    method: string,
    route: string,
    statusCode: number,
    durationSeconds: number,
  ): void {
    this.requestCounter.inc({
      method,
      route,
      status_code: String(statusCode),
    });
    this.requestDuration.observe({ method, route }, durationSeconds);
  }

  async getMetrics(): Promise<{ contentType: string; body: string }> {
    return {
      contentType: prometheusContentType,
      body: await this.registry.metrics(),
    };
  }
}
