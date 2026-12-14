import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly enabled: boolean;
  private readonly client: ReturnType<typeof createClient> | undefined;
  private unavailableWarningLogged = false;
  private connectionAttempt?: Promise<void>;

  constructor(configService: ConfigService) {
    this.enabled = configService.get<boolean>('app.cache.enabled') ?? true;
    const redisUrl = configService.get<string>('app.redis.url');
    this.client = this.enabled
      ? createClient({
          url: redisUrl || undefined,
          socket: redisUrl
            ? undefined
            : {
                host:
                  configService.get<string>('app.redis.host') || 'localhost',
                port: configService.get<number>('app.redis.port') || 6379,
                reconnectStrategy: (retries: number) =>
                  retries > 5 ? false : Math.min(retries * 200, 1_000),
              },
          password:
            configService.get<string>('app.redis.password') || undefined,
          database: configService.get<number>('app.redis.database') || 0,
        })
      : undefined;
  }

  async onModuleInit(): Promise<void> {
    if (!this.client) {
      this.logger.log('Redis cache is disabled by configuration');
      return;
    }

    this.client.on('error', (error: Error) => {
      this.logger.warn(`Redis client error: ${error.message}`);
    });
    this.client.on('ready', () => {
      this.unavailableWarningLogged = false;
      this.logger.log('Redis cache connection is ready');
    });

    await this.connect();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client?.isOpen) {
      await this.client.quit();
    }
  }

  async get<T>(key: string): Promise<T | undefined> {
    if (!this.isReady()) {
      return undefined;
    }

    try {
      const value = await this.client!.get(key);
      return value === null ? undefined : (JSON.parse(value) as T);
    } catch (error: unknown) {
      this.logger.warn(
        `Redis cache read failed for key "${key}": ${this.errorMessage(error)}`,
      );
      return undefined;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    if (!this.isReady()) {
      return;
    }

    try {
      await this.client!.set(key, JSON.stringify(value), { EX: ttlSeconds });
    } catch (error: unknown) {
      this.logger.warn(
        `Redis cache write failed for key "${key}": ${this.errorMessage(error)}`,
      );
    }
  }

  async delete(key: string): Promise<void> {
    if (!this.isReady()) {
      return;
    }

    try {
      await this.client!.del(key);
    } catch (error: unknown) {
      this.logger.warn(
        `Redis cache invalidation failed for key "${key}": ${this.errorMessage(error)}`,
      );
    }
  }

  private isReady(): boolean {
    if (!this.enabled) {
      return false;
    }

    if (this.client?.isReady) {
      return true;
    }

    if (this.client && !this.client.isOpen) {
      void this.connect();
    }
    this.logUnavailable();
    return false;
  }

  private async connect(): Promise<void> {
    if (!this.client || this.client.isOpen || this.connectionAttempt) {
      await this.connectionAttempt;
      return;
    }

    this.connectionAttempt = this.client
      .connect()
      .then(() => undefined)
      .catch((error: unknown) => {
        this.logUnavailable(error);
      })
      .finally(() => {
        this.connectionAttempt = undefined;
      });
    await this.connectionAttempt;
  }

  private logUnavailable(error?: unknown): void {
    if (this.unavailableWarningLogged) {
      return;
    }

    this.unavailableWarningLogged = true;
    this.logger.warn(
      `Redis cache unavailable; continuing without cache: ${this.errorMessage(error)}`,
    );
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'unknown error';
  }
}
