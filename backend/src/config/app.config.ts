import { registerAs } from '@nestjs/config';

export default registerAs('app', () => {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const redisUrl = process.env.REDIS_URL;
  const allowTestAdmin = process.env.ALLOW_TEST_ADMIN === 'true';
  const corsOrigins = process.env.CORS_ORIGIN?.split(',').map((origin) =>
    origin.trim(),
  );

  if (nodeEnv === 'production' && !corsOrigins?.some(Boolean)) {
    throw new Error('CORS_ORIGIN must be configured in production');
  }
  if (
    nodeEnv === 'production' &&
    process.env.CACHE_ENABLED !== 'false' &&
    !redisUrl
  ) {
    throw new Error('REDIS_URL must be configured when cache is enabled');
  }
  if (nodeEnv === 'production' && allowTestAdmin) {
    throw new Error('ALLOW_TEST_ADMIN must be false in production');
  }
  if (
    nodeEnv === 'production' &&
    process.env.MAIL_ENABLED === 'true' &&
    process.env.MAIL_AUTH_REQUIRED === 'false'
  ) {
    throw new Error('MAIL_AUTH_REQUIRED must be true in production');
  }

  return {
    nodeEnv,
    allowTestAdmin,
    port: parseInt(process.env.PORT || '8080', 10),
    apiPrefix: process.env.API_PREFIX || 'api/v1',
    cache: {
      enabled: process.env.CACHE_ENABLED !== 'false',
      ttlSeconds: (() => {
        const ttlSeconds = Number.parseInt(process.env.CACHE_TTL || '30', 10);
        return Number.isFinite(ttlSeconds) && ttlSeconds > 0 ? ttlSeconds : 30;
      })(),
    },
    redis: {
      url: redisUrl,
      host: process.env.REDIS_HOST || 'localhost',
      port: Number.parseInt(process.env.REDIS_PORT || '6379', 10),
      password: process.env.REDIS_PASSWORD,
      database: Number.parseInt(process.env.REDIS_DB || '0', 10),
    },
    cors: {
      origin: corsOrigins || ['http://localhost:3000'],
      credentials: process.env.CORS_CREDENTIALS !== 'false',
    },
    throttle: {
      ttl: parseInt(process.env.THROTTLE_TTL || '60', 10),
      limit: parseInt(process.env.THROTTLE_LIMIT || '100', 10),
    },
    pagination: {
      defaultPageSize: parseInt(process.env.DEFAULT_PAGE_SIZE || '20', 10),
      maxPageSize: parseInt(process.env.MAX_PAGE_SIZE || '100', 10),
    },
    upload: {
      maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10),
      path: process.env.UPLOAD_PATH || '../uploads',
    },
    swagger: {
      enabled:
        process.env.SWAGGER_ENABLED === 'true' ||
        (process.env.SWAGGER_ENABLED !== 'false' && nodeEnv !== 'production'),
      path: process.env.SWAGGER_PATH || 'api/docs',
    },
  };
});
