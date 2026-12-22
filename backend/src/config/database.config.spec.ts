jest.mock('@nestjs/config', () => ({
  registerAs: (_name: string, factory: () => unknown) => factory,
}));

import databaseConfig from './database.config';

const databaseEnvKeys = [
  'NODE_ENV',
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_SSL',
  'DB_SSL_CA_PATH',
  'DB_SYNCHRONIZE',
  'DB_LOGGING',
];

describe('database configuration', () => {
  const originalValues = new Map<string, string | undefined>();

  beforeAll(() => {
    for (const key of databaseEnvKeys) {
      originalValues.set(key, process.env[key]);
    }
  });

  beforeEach(() => {
    for (const key of databaseEnvKeys) {
      delete process.env[key];
    }
    process.env.DB_HOST = 'localhost';
    process.env.DB_NAME = 'test_database';
    process.env.DB_USERNAME = 'test_user';
    process.env.DB_PASSWORD = 'test_password';
  });

  afterAll(() => {
    for (const [key, value] of originalValues) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  });

  it('requires database credentials instead of supplying defaults', () => {
    delete process.env.DB_PASSWORD;

    expect(() => databaseConfig()).toThrow('DB_PASSWORD must be configured');
  });

  it('requires verified PostgreSQL TLS and disables schema sync in production', () => {
    process.env.NODE_ENV = 'production';

    expect(() => databaseConfig()).toThrow(
      'DB_SSL=true is required in production',
    );

    process.env.DB_SSL = 'true';
    process.env.DB_SYNCHRONIZE = 'true';
    expect(() => databaseConfig()).toThrow(
      'DB_SYNCHRONIZE must be false in production',
    );
  });

  it('verifies the PostgreSQL certificate when TLS is enabled', () => {
    process.env.NODE_ENV = 'production';
    process.env.DB_SSL = 'true';

    const config = databaseConfig();

    expect(config.ssl).toMatchObject({ rejectUnauthorized: true });
  });

  it('disables SQL logging by default and enables it only when requested', () => {
    expect(databaseConfig().logging).toBe(false);

    process.env.DB_LOGGING = 'true';
    expect(databaseConfig().logging).toBe(true);
  });
});
