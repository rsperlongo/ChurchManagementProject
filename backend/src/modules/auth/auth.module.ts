import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { User } from '../users/entities/user.entity';
import { Person } from '../core/entities/person.entity';
import { EcclesiasticalRole } from '../governance/entities/ecclesiastical-role.entity';
import { UserInvitation } from './entities/user-invitation.entity';
import { EmailService } from './email.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Person,
      EcclesiasticalRole,
      UserInvitation,
    ]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        const refreshSecret = configService.get<string>('JWT_REFRESH_SECRET');
        if (!secret || !refreshSecret) {
          throw new Error(
            'JWT_SECRET and JWT_REFRESH_SECRET must be configured',
          );
        }
        if (
          process.env.NODE_ENV === 'production' &&
          (secret.length < 32 ||
            refreshSecret.length < 32 ||
            secret === refreshSecret)
        ) {
          throw new Error(
            'Production JWT secrets must be distinct and at least 32 characters long',
          );
        }

        return {
          secret,
          signOptions: { expiresIn: '24h' },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, EmailService],
  exports: [AuthService, JwtStrategy, PassportModule],
})
export class AuthModule {}
