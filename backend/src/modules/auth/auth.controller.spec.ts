jest.mock('./auth.service', () => ({
  AuthService: class AuthService {},
}));
jest.mock('../../common/guards/jwt-auth.guard', () => ({
  JwtAuthGuard: class JwtAuthGuard {
    canActivate() {
      return true;
    }
  },
}));
jest.mock('../../common/guards/roles.guard', () => ({
  RolesGuard: class RolesGuard {
    canActivate() {
      return true;
    }
  },
}));

import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { App } from 'supertest/types';
import request from 'supertest';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController refresh', () => {
  let app: INestApplication<App>;
  const refreshTokens = jest.fn();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: { refreshTokens },
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    refreshTokens.mockReset();
  });

  it('rejects a missing refresh-token payload before calling the service', async () => {
    await request(app.getHttpServer())
      .post('/auth/refresh')
      .send({})
      .expect(400);

    expect(refreshTokens).not.toHaveBeenCalled();
  });

  it('passes a valid refresh-token payload to the service', async () => {
    const payload = {
      userId: '00000000-0000-4000-8000-000000000001',
      refreshToken: 'refresh-token',
    };
    refreshTokens.mockResolvedValue({
      user: { id: payload.userId },
      accessToken: 'access-token',
      refreshToken: 'next-refresh-token',
    });

    await request(app.getHttpServer())
      .post('/auth/refresh')
      .send(payload)
      .expect(200);

    expect(refreshTokens).toHaveBeenCalledWith(
      payload.userId,
      payload.refreshToken,
    );
  });
});
