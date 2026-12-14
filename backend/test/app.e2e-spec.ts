import {
  BadRequestException,
  Controller,
  Get,
  INestApplication,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types';
import request from 'supertest';
import { AppController } from '../src/app.controller';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { RequestLoggingInterceptor } from '../src/common/interceptors/request-logging.interceptor';
import { MetricsController } from '../src/metrics/metrics.controller';
import { MetricsInterceptor } from '../src/metrics/metrics.interceptor';
import { MetricsService } from '../src/metrics/metrics.service';
import { AppService } from '../src/app.service';

@Controller('_test')
class TestErrorController {
  @Get('bad-request')
  throwBadRequest(): never {
    throw new BadRequestException('Invalid test request');
  }
}

describe('Application HTTP behavior (e2e)', () => {
  let app: INestApplication<App>;
  let metricsService: MetricsService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AppController, MetricsController, TestErrorController],
      providers: [AppService, MetricsService],
    }).compile();

    metricsService = moduleFixture.get(MetricsService);
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1', { exclude: ['metrics'] });
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(
      new RequestLoggingInterceptor(),
      new MetricsInterceptor(metricsService),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns the health response under the versioned API prefix', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual(
          expect.objectContaining({
            status: 'ok',
            service: 'Church Management System API',
          }),
        );
      });
  });

  it('returns the standard error response envelope', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/_test/bad-request')
      .expect(400)
      .expect(({ body }) => {
        expect(body).toEqual(
          expect.objectContaining({
            statusCode: 400,
            path: '/api/v1/_test/bad-request',
            message: 'Invalid test request',
          }),
        );
      });
  });

  it('serves Prometheus metrics outside the global API prefix', async () => {
    await request(app.getHttpServer())
      .get('/metrics')
      .expect(200)
      .expect('Content-Type', /text\/plain/)
      .expect(({ text }) => {
        expect(text).toContain('church_api_http_requests_total');
        expect(text).toContain('status_code="200"');
      });
  });
});
