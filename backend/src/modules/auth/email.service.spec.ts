jest.mock('@nestjs/config', () => ({
  ConfigService: class ConfigService {},
}));

import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';
import { EmailService } from './email.service';

describe('EmailService', () => {
  const sendMail = jest.fn<() => Promise<void>>();
  const settings: Record<string, string | undefined> = {};
  let emailService: EmailService;

  beforeEach(() => {
    jest.clearAllMocks();
    Object.assign(settings, {
      MAIL_ENABLED: 'true',
      MAIL_HOST: 'localhost',
      MAIL_PORT: '1025',
      MAIL_SECURE: 'false',
      MAIL_AUTH_REQUIRED: 'false',
      MAIL_FROM: 'noreply@church.local',
      MAIL_USER: undefined,
      MAIL_PASSWORD: undefined,
    });
    jest
      .spyOn(nodemailer, 'createTransport')
      .mockReturnValue({ sendMail } as unknown as ReturnType<
        typeof nodemailer.createTransport
      >);
    emailService = new EmailService({
      get: (key: string) => settings[key],
    } as unknown as ConfigService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sends local development mail without SMTP authentication', async () => {
    await emailService.sendInvitation(
      'leader@example.com',
      'http://localhost:5173/accept#token',
    );

    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: 'localhost',
      port: 1025,
      secure: false,
    });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'leader@example.com',
        subject: 'Convite para acessar o sistema da igreja',
      }),
    );
  });

  it('continues to require SMTP authentication by default', async () => {
    settings.MAIL_AUTH_REQUIRED = undefined;

    await expect(
      emailService.sendInvitation('leader@example.com', 'http://localhost'),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('rejects sending when mail delivery is disabled', async () => {
    settings.MAIL_ENABLED = 'false';

    await expect(
      emailService.sendInvitation('leader@example.com', 'http://localhost'),
    ).rejects.toThrow('Email delivery is disabled');
  });
});
