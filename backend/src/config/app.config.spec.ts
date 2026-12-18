jest.mock('@nestjs/config', () => ({
  registerAs: (_name: string, factory: () => unknown) => factory,
}));

import appConfig from './app.config';

const appEnvKeys = [
  'NODE_ENV',
  'CORS_ORIGIN',
  'REDIS_URL',
  'CACHE_ENABLED',
  'SWAGGER_ENABLED',
  'ALLOW_TEST_ADMIN',
];

describe('application configuration', () => {
  const originalValues = new Map<string, string | undefined>();

  beforeAll(() => {
    for (const key of appEnvKeys) {
      originalValues.set(key, process.env[key]);
    }
  });

  beforeEach(() => {
    for (const key of appEnvKeys) {
      delete process.env[key];
    }
    process.env.NODE_ENV = 'production';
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

  it('requires an explicit CORS origin in production', () => {
    expect(() => appConfig()).toThrow(
      'CORS_ORIGIN must be configured in production',
    );
  });

  it('requires a Redis URL when the production cache is enabled', () => {
    process.env.CORS_ORIGIN = 'https://church.example';

    expect(() => appConfig()).toThrow(
      'REDIS_URL must be configured when cache is enabled',
    );
  });

  it('defaults production Swagger to disabled', () => {
    process.env.CORS_ORIGIN = 'https://church.example';
    process.env.REDIS_URL = 'rediss://cache.example:6380';

    expect(appConfig().swagger.enabled).toBe(false);
  });

  it('rejects enabling the test administrator in production', () => {
    process.env.CORS_ORIGIN = 'https://church.example';
    process.env.REDIS_URL = 'rediss://cache.example:6380';
    process.env.ALLOW_TEST_ADMIN = 'true';

    expect(() => appConfig()).toThrow(
      'ALLOW_TEST_ADMIN must be false in production',
    );
  });

  it('keeps test admin disabled unless explicitly enabled', () => {
    process.env.CORS_ORIGIN = 'https://church.example';
    process.env.REDIS_URL = 'rediss://cache.example:6380';

    expect(appConfig().allowTestAdmin).toBe(false);
  });
});
