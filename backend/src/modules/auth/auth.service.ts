import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'node:crypto';
import {
  DataSource,
  In,
  IsNull,
  LessThanOrEqual,
  MoreThan,
  Repository,
} from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { Person } from '../core/entities/person.entity';
import { EcclesiasticalRole } from '../governance/entities/ecclesiastical-role.entity';
import { User, UserRole, UserStatus } from '../users/entities/user.entity';
import { AcceptInvitationDto } from './dto/accept-invitation.dto';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { LoginDto } from './dto/login.dto';
import { UserInvitation } from './entities/user-invitation.entity';
import { EmailService } from './email.service';
import {
  eligibleLeadershipRoles,
  getLocalDateString,
  hasCurrentLeadershipRole,
  isTestAdminAccount,
} from './auth.rules';

export interface JwtPayload {
  sub: string;
  username: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface AuthResponse {
  user: Partial<User>;
  accessToken: string;
  refreshToken: string;
}

export interface EligibleLeader {
  id: string;
  fullName: string;
  email: string;
}

export type LeaderAccessStatus =
  | 'ACTIVE'
  | 'INVITATION_PENDING'
  | 'USER_ACCOUNT'
  | 'INACTIVE'
  | 'SUSPENDED'
  | 'NO_EMAIL'
  | 'AVAILABLE';

export interface LeaderAccess {
  personId: string;
  fullName: string;
  email: string | null;
  roleTypes: EcclesiasticalRole['roleType'][];
  userId: string | null;
  userRole: UserRole | null;
  status: LeaderAccessStatus;
  enabled: boolean;
  canToggle: boolean;
  invitationExpiresAt: Date | null;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Person)
    private readonly personRepository: Repository<Person>,
    @InjectRepository(EcclesiasticalRole)
    private readonly roleRepository: Repository<EcclesiasticalRole>,
    @InjectRepository(UserInvitation)
    private readonly invitationRepository: Repository<UserInvitation>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async findEligibleLeaders(): Promise<EligibleLeader[]> {
    return (await this.findLeadershipAccess())
      .filter(
        (leader): leader is LeaderAccess & { email: string } =>
          leader.status === 'AVAILABLE' && leader.email !== null,
      )
      .map((leader) => ({
        id: leader.personId,
        fullName: leader.fullName,
        email: leader.email,
      }));
  }

  async findLeadershipAccess(): Promise<LeaderAccess[]> {
    const today = getLocalDateString();
    const roles = await this.roleRepository.find({
      where: {
        isActive: true,
        roleType: In(eligibleLeadershipRoles),
        startDate: LessThanOrEqual(today),
      },
    });
    const currentRoles = roles.filter((role) =>
      hasCurrentLeadershipRole([role], today),
    );
    const personIds = [...new Set(currentRoles.map((role) => role.personId))];
    if (personIds.length === 0) return [];

    const [persons, users, pendingInvitations] = await Promise.all([
      this.personRepository.find({ where: { id: In(personIds) } }),
      this.userRepository.find({
        select: {
          id: true,
          personId: true,
          email: true,
          role: true,
          status: true,
        },
        where: { personId: In(personIds) },
      }),
      this.invitationRepository.find({
        select: { personId: true, expiresAt: true },
        where: {
          personId: In(personIds),
          acceptedAt: IsNull(),
          expiresAt: MoreThan(new Date()),
        },
      }),
    ]);

    const rolesByPerson = new Map<string, EcclesiasticalRole[]>();
    for (const role of currentRoles) {
      const personRoles = rolesByPerson.get(role.personId) ?? [];
      personRoles.push(role);
      rolesByPerson.set(role.personId, personRoles);
    }

    return persons
      .map((person): LeaderAccess => {
        const account = users.find((user) => user.personId === person.id);
        const invitation = pendingInvitations.find(
          (item) => item.personId === person.id,
        );
        const email = person.email?.trim() || account?.email?.trim() || null;
        const status: LeaderAccessStatus = account
          ? account.status === UserStatus.ACTIVE
            ? account.role === UserRole.ADMIN
              ? 'ACTIVE'
              : 'USER_ACCOUNT'
            : account.status === UserStatus.SUSPENDED
              ? 'SUSPENDED'
              : 'INACTIVE'
          : invitation
            ? 'INVITATION_PENDING'
            : email
              ? 'AVAILABLE'
              : 'NO_EMAIL';
        const enabled = status === 'ACTIVE' || status === 'INVITATION_PENDING';

        return {
          personId: person.id,
          fullName: person.preferredName || person.fullName,
          email,
          roleTypes: [
            ...new Set(
              (rolesByPerson.get(person.id) ?? []).map((role) => role.roleType),
            ),
          ],
          userId: account?.id ?? null,
          userRole: account?.role ?? null,
          status,
          enabled,
          canToggle:
            status !== 'SUSPENDED' &&
            (Boolean(account) || Boolean(email) || Boolean(invitation)),
          invitationExpiresAt: invitation?.expiresAt ?? null,
        };
      })
      .sort((left, right) => left.fullName.localeCompare(right.fullName));
  }

  async setLeaderAccess(
    personId: string,
    enabled: boolean,
    changedBy: string,
  ): Promise<LeaderAccess> {
    const leader = (await this.findLeadershipAccess()).find(
      (item) => item.personId === personId,
    );
    if (!leader) {
      throw new BadRequestException(
        'The person does not have a current eligible leadership appointment.',
      );
    }

    if (enabled) {
      if (leader.status === 'SUSPENDED') {
        throw new ConflictException(
          'A suspended account cannot be re-enabled from this screen.',
        );
      }

      if (leader.status === 'ACTIVE') return leader;

      if (leader.userId) {
        const account = await this.userRepository.findOne({
          where: { id: leader.userId },
        });
        if (!account) {
          throw new ConflictException(
            'The linked account changed. Refresh the leadership list and try again.',
          );
        }

        await this.emailService.sendAdminAccessEnabled(account.email);
        account.role = UserRole.ADMIN;
        account.status = UserStatus.ACTIVE;
        account.refreshToken = null;
        await this.userRepository.save(account);
      } else if (leader.status !== 'INVITATION_PENDING') {
        await this.createInvitation({ personId }, changedBy);
      }
    } else {
      if (leader.userId === changedBy) {
        throw new ConflictException(
          'You cannot disable your own account from this screen.',
        );
      }

      if (leader.status !== 'SUSPENDED') {
        await this.dataSource.transaction(async (manager) => {
          if (leader.userId) {
            const users = manager.getRepository(User);
            const account = await users.findOne({
              where: { id: leader.userId },
            });
            if (account && account.status !== UserStatus.SUSPENDED) {
              account.status = UserStatus.INACTIVE;
              account.refreshToken = null;
              await users.save(account);
            }
          }

          await manager
            .getRepository(UserInvitation)
            .update(
              { personId, acceptedAt: IsNull() },
              { expiresAt: new Date() },
            );
        });
      }
    }

    const updatedLeader = (await this.findLeadershipAccess()).find(
      (item) => item.personId === personId,
    );
    if (!updatedLeader) {
      throw new BadRequestException(
        'The leadership appointment is no longer current.',
      );
    }
    return updatedLeader;
  }

  async createInvitation(
    dto: CreateInvitationDto,
    invitedBy: string,
  ): Promise<{ email: string; expiresAt: Date }> {
    const person = await this.personRepository.findOne({
      where: { id: dto.personId },
    });
    if (!person?.email?.trim()) {
      throw new BadRequestException(
        'The leader must have an email address registered before an invitation can be sent.',
      );
    }

    const today = getLocalDateString();
    const roles = await this.roleRepository.find({
      where: {
        personId: person.id,
        isActive: true,
        roleType: In(eligibleLeadershipRoles),
      },
    });
    if (!hasCurrentLeadershipRole(roles, today)) {
      throw new BadRequestException(
        'Only pastors, elders, and deacons with a current appointment can be invited.',
      );
    }

    const email = person.email.trim().toLowerCase();
    const existingAccount = await this.userRepository.findOne({
      where: [{ personId: person.id }, { email }],
    });
    if (existingAccount) {
      throw new ConflictException(
        'This person or email address already has an account.',
      );
    }

    const now = new Date();
    await this.invitationRepository.update(
      { personId: person.id, acceptedAt: IsNull() },
      { expiresAt: now },
    );

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    const invitation = await this.invitationRepository.save(
      this.invitationRepository.create({
        personId: person.id,
        email,
        tokenHash: this.hashInvitationToken(token),
        expiresAt,
        invitedBy,
      }),
    );

    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL', 'http://localhost:5173')
      .replace(/\/$/, '');
    const invitationUrl = `${frontendUrl}/aceitar-convite#token=${encodeURIComponent(token)}`;

    try {
      await this.emailService.sendInvitation(email, invitationUrl);
    } catch (error) {
      await this.invitationRepository.update(invitation.id, {
        expiresAt: new Date(),
      });
      throw error;
    }

    return { email, expiresAt };
  }

  async acceptInvitation(
    dto: AcceptInvitationDto,
  ): Promise<{ message: string }> {
    const tokenHash = this.hashInvitationToken(dto.token);
    const pendingInvitation = await this.invitationRepository.findOne({
      where: {
        tokenHash,
        acceptedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
    });
    if (!pendingInvitation) {
      throw new BadRequestException(
        'This invitation is invalid, expired, or already used.',
      );
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const now = new Date();

    await this.dataSource.transaction(async (manager) => {
      const invitations = manager.getRepository(UserInvitation);
      const invitation = await invitations
        .createQueryBuilder('invitation')
        .setLock('pessimistic_write')
        .where('invitation.tokenHash = :tokenHash', { tokenHash })
        .getOne();

      if (!invitation || invitation.acceptedAt || invitation.expiresAt <= now) {
        throw new BadRequestException(
          'This invitation is invalid, expired, or already used.',
        );
      }

      const people = manager.getRepository(Person);
      const person = await people
        .createQueryBuilder('person')
        .setLock('pessimistic_write')
        .where('person.id = :personId', { personId: invitation.personId })
        .getOne();
      if (
        !person?.email ||
        person.email.trim().toLowerCase() !== invitation.email
      ) {
        throw new BadRequestException(
          'The invitation is no longer valid for this person.',
        );
      }

      const roles = await manager.getRepository(EcclesiasticalRole).find({
        where: {
          personId: person.id,
          isActive: true,
          roleType: In(eligibleLeadershipRoles),
        },
      });
      if (!hasCurrentLeadershipRole(roles)) {
        throw new BadRequestException(
          'The person no longer has a current leadership appointment.',
        );
      }

      const users = manager.getRepository(User);
      const existingAccount = await users.findOne({
        where: [
          { username: dto.username },
          { email: invitation.email },
          { personId: person.id },
        ],
      });
      if (existingAccount) {
        throw new ConflictException(
          'The username, email, or person already has an account.',
        );
      }

      await users.save(
        users.create({
          username: dto.username,
          email: invitation.email,
          password: hashedPassword,
          personId: person.id,
          role: UserRole.ADMIN,
          status: UserStatus.ACTIVE,
          emailVerified: true,
          createdBy: invitation.invitedBy,
        }),
      );

      invitation.acceptedAt = now;
      await invitations.save(invitation);
    });

    return {
      message: 'Conta criada com sucesso. Entre com seu usuário e senha.',
    };
  }

  async login(loginDto: LoginDto, ip?: string): Promise<AuthResponse> {
    const user = await this.userRepository.findOne({
      where: [{ username: loginDto.username }, { email: loginDto.username }],
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!(await this.isAccountEligible(user))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    user.lastLoginAt = new Date();
    user.lastLoginIp = ip;
    await this.userRepository.save(user);

    const tokens = await this.generateTokens(user);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async refreshTokens(
    userId: string,
    refreshToken: string,
  ): Promise<AuthResponse> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user || user.status !== UserStatus.ACTIVE || !user.refreshToken) {
      throw new UnauthorizedException('Access denied');
    }

    const refreshTokenMatches = await bcrypt.compare(
      refreshToken,
      user.refreshToken,
    );
    if (!refreshTokenMatches || !(await this.isAccountEligible(user))) {
      throw new UnauthorizedException('Access denied');
    }

    const tokens = await this.generateTokens(user);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async logout(userId: string): Promise<void> {
    await this.userRepository.update(userId, { refreshToken: null });
  }

  async validateUser(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (
      !user ||
      user.status !== UserStatus.ACTIVE ||
      !(await this.isAccountEligible(user))
    ) {
      throw new UnauthorizedException(
        'User account is inactive or is not eligible to access the system.',
      );
    }

    return user;
  }

  private async isAccountEligible(user: User): Promise<boolean> {
    if (
      this.configService.get<boolean>('app.allowTestAdmin') === true &&
      isTestAdminAccount(user)
    ) {
      return true;
    }
    if (!user.personId) return false;

    const roles = await this.roleRepository.find({
      where: {
        personId: user.personId,
        isActive: true,
        roleType: In(eligibleLeadershipRoles),
      },
    });
    return hasCurrentLeadershipRole(roles);
  }

  private hashInvitationToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private async generateTokens(user: User): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
        expiresIn: '24h',
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<void> {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.userRepository.update(userId, {
      refreshToken: hashedRefreshToken,
    });
  }

  private sanitizeUser(user: User): Partial<User> {
    const sanitized: Partial<User> = { ...user };
    delete sanitized.password;
    delete sanitized.refreshToken;
    delete sanitized.resetToken;
    delete sanitized.verificationToken;
    return sanitized;
  }
}
