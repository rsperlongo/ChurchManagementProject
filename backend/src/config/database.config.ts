import { readFileSync } from 'node:fs';
import { registerAs } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';

export default registerAs('database', (): DataSourceOptions => {
  const isProduction = process.env.NODE_ENV === 'production';
  const requiredEnv = (name: string): string => {
    const value = process.env[name]?.trim();
    if (!value) {
      throw new Error(`${name} must be configured`);
    }
    return value;
  };
  const databaseSslEnabled = process.env.DB_SSL === 'true';
  const synchronizeEnabled = process.env.DB_SYNCHRONIZE === 'true';
  const caPath = process.env.DB_SSL_CA_PATH;

  if (isProduction && !databaseSslEnabled) {
    throw new Error('DB_SSL=true is required in production');
  }
  if (isProduction && synchronizeEnabled) {
    throw new Error('DB_SYNCHRONIZE must be false in production');
  }

  return {
    type: 'postgres',
    host: requiredEnv('DB_HOST'),
    port: Number.parseInt(process.env.DB_PORT || '5432', 10),
    username: requiredEnv('DB_USERNAME'),
    password: requiredEnv('DB_PASSWORD'),
    database: requiredEnv('DB_NAME'),
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    synchronize: synchronizeEnabled && !isProduction,
    logging: process.env.DB_LOGGING === 'true',
    extra: {
      options:
        '-c search_path=core,governance,finance,events,schedules,audit,public',
    },
    ssl: databaseSslEnabled
      ? {
          rejectUnauthorized: true,
          ...(caPath ? { ca: readFileSync(caPath, 'utf8') } : {}),
        }
      : false,
  };
});
