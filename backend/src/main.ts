import './instrumentation';
import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { RequestTelemetryInterceptor } from './telemetry/request-telemetry.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useGlobalInterceptors(new RequestTelemetryInterceptor());

  const configService = app.get(ConfigService);

  // Global prefix
  const apiPrefix = configService.get<string>('app.apiPrefix') || 'api/v1';
  app.setGlobalPrefix(apiPrefix, { exclude: ['metrics'] });

  // Validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // CORS
  const corsConfig = configService.get<{
    origin: string | string[];
    credentials: boolean;
  }>('app.cors');
  app.enableCors({
    origin: corsConfig?.origin,
    credentials: corsConfig?.credentials,
  });

  // Swagger Documentation
  if (configService.get<boolean>('app.swagger.enabled')) {
    const config = new DocumentBuilder()
      .setTitle('Church Management System API')
      .setDescription('API for Presbyterian Church Management System')
      .setVersion('1.0')
      .addTag('Core - People', 'Manage persons, members, and visitors')
      .addTag('Governance', 'Councils, meetings, and resolutions')
      .addTag('Finance', 'Financial transactions and reports')
      .addTag('Events', 'Church and Recanto events')
      .addTag('Schedules', 'Service schedules and departments')
      .addTag('Missions', 'Mission fields and support commitments')
      .addTag('Societies', 'Internal societies, memberships and boards')
      .addTag('Metrics', 'Prometheus application metrics')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    const swaggerPath =
      configService.get<string>('app.swagger.path') || 'api/docs';
    SwaggerModule.setup(swaggerPath, app, document);
  }

  const port = configService.get<number>('app.port') || 8080;
  await app.listen(port);
  const logger = new Logger('Bootstrap');
  logger.log(
    JSON.stringify({
      event: 'application_started',
      port,
      apiPrefix,
      swaggerPath: configService.get<string>('app.swagger.path'),
      environment: configService.get<string>('app.nodeEnv'),
    }),
  );
}

void bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');
  logger.error(
    'Failed to start the application',
    error instanceof Error ? error.stack : String(error),
  );
  process.exitCode = 1;
});
