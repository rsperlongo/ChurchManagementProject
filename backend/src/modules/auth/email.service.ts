import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  constructor(private readonly configService: ConfigService) {}

  async sendInvitation(email: string, invitationUrl: string): Promise<void> {
    await this.sendMail(
      email,
      'Convite para acessar o sistema da igreja',
      `Você foi convidado para criar sua conta de acesso. Este convite expira em 48 horas. Acesse: ${invitationUrl}`,
      `<p>Você foi convidado para criar sua conta de acesso ao sistema da igreja.</p><p>Este convite expira em 48 horas.</p><p><a href="${invitationUrl}">Criar minha conta</a></p>`,
    );
  }

  async sendAdminAccessEnabled(email: string): Promise<void> {
    await this.sendMail(
      email,
      'Acesso administrativo habilitado',
      'Seu acesso administrativo ao sistema da igreja foi habilitado. Você já pode entrar com sua conta existente.',
      '<p>Seu acesso administrativo ao sistema da igreja foi habilitado.</p><p>Você já pode entrar com sua conta existente.</p>',
    );
  }

  private async sendMail(
    email: string,
    subject: string,
    text: string,
    html: string,
  ): Promise<void> {
    if (this.configService.get<string>('MAIL_ENABLED') !== 'true') {
      throw new ServiceUnavailableException(
        'Email delivery is disabled; configure MAIL_ENABLED and SMTP settings.',
      );
    }

    const host = this.configService.get<string>('MAIL_HOST');
    const port = Number(this.configService.get<string>('MAIL_PORT'));
    const user = this.configService.get<string>('MAIL_USER');
    const password = this.configService.get<string>('MAIL_PASSWORD');
    const fromAddress = this.configService.get<string>('MAIL_FROM');
    const authRequired =
      this.configService.get<string>('MAIL_AUTH_REQUIRED') !== 'false';
    const hasUser = Boolean(user);
    const hasPassword = Boolean(password);

    if (
      !host ||
      !Number.isInteger(port) ||
      !fromAddress ||
      (authRequired && (!hasUser || !hasPassword)) ||
      hasUser !== hasPassword
    ) {
      throw new ServiceUnavailableException(
        'Email delivery is enabled but SMTP settings are incomplete.',
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: this.configService.get<string>('MAIL_SECURE') === 'true',
      ...(hasUser && hasPassword ? { auth: { user, pass: password } } : {}),
    });
    const fromName =
      this.configService.get<string>('MAIL_FROM_NAME') ??
      'Church Management System';
    await transporter.sendMail({
      from: { name: fromName, address: fromAddress },
      to: email,
      subject,
      text,
      html,
    });
  }
}
