import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  // Global prefix
  const apiPrefix = configService.get<string>('app.apiPrefix') || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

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
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    const swaggerPath =
      configService.get<string>('app.swagger.path') || 'api/docs';
    SwaggerModule.setup(swaggerPath, app, document);
  }

  const port = configService.get<number>('app.port') || 8080;
  await app.listen(port);

  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║        🏛️  CHURCH MANAGEMENT SYSTEM API 🏛️                      ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝

🚀 Server is running on: http://localhost:${port}
📚 API Prefix: ${apiPrefix}
📖 Swagger Docs: http://localhost:${port}/${configService.get<string>('app.swagger.path')}
🗄️  Database: Connected to PostgreSQL
🔐 Environment: ${configService.get<string>('app.nodeEnv')}

Ready to handle requests!
  `);
}

void bootstrap().catch((error: unknown) => {
  console.error('Failed to start the application', error);
  process.exitCode = 1;
});
