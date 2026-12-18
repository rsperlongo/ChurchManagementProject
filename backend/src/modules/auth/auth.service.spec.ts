jest.mock('@nestjs/config', () => ({
  ConfigService: class ConfigService {},
}));
jest.mock('@nestjs/jwt', () => ({
  JwtService: class JwtService {},
}));
jest.mock('@nestjs/typeorm', () => ({
  InjectDataSource: () => () => undefined,
  InjectRepository: () => () => undefined,
}));

import { UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import type { DataSource, Repository } from 'typeorm';
import { Person } from '../core/entities/person.entity';
import { EcclesiasticalRole } from '../governance/entities/ecclesiastical-role.entity';
import { User, UserRole, UserStatus } from '../users/entities/user.entity';
import { UserInvitation } from './entities/user-invitation.entity';
import { AuthService } from './auth.service';
import { EmailService } from './email.service';

describe('AuthService access eligibility', () => {
  const findUser = jest.fn<() => Promise<User | null>>();
  const findRoles = jest.fn<() => Promise<EcclesiasticalRole[]>>();
  const getConfig = jest.fn<() => boolean | undefined>();
  const userRepository = {
    findOne: findUser,
  } as unknown as Repository<User>;
  const roleRepository = {
    find: findRoles,
  } as unknown as Repository<EcclesiasticalRole>;
  let authService: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    getConfig.mockReset();
    authService = new AuthService(
      userRepository,
      {} as Repository<Person>,
      roleRepository,
      {} as Repository<UserInvitation>,
      {} as DataSource,
      {} as JwtService,
      { get: getConfig } as unknown as ConfigService,
      {} as EmailService,
    );
  });

  it('denies an unlinked administrator without an ecclesiastical role', async () => {
    const unlinkedAdmin = Object.assign(new User(), {
      id: 'unlinked-admin-id',
      username: 'unlinked-admin',
      email: 'unlinked-admin@example.com',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    });
    findUser.mockResolvedValue(unlinkedAdmin);

    await expect(
      authService.validateUser(unlinkedAdmin.id),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(findRoles).not.toHaveBeenCalled();
  });

  it('allows the unlinked test admin only when explicitly enabled', async () => {
    const testAdmin = Object.assign(new User(), {
      id: 'test-admin-id',
      username: 'admin',
      email: 'admin@church.com',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    });
    findUser.mockResolvedValue(testAdmin);
    getConfig.mockReturnValue(true);

    await expect(authService.validateUser(testAdmin.id)).resolves.toBe(
      testAdmin,
    );
    expect(findRoles).not.toHaveBeenCalled();
  });

  it('denies an active account without an eligible current leadership role', async () => {
    const member = Object.assign(new User(), {
      id: 'member-id',
      username: 'member',
      email: 'member@example.com',
      personId: 'member-person-id',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    });
    findUser.mockResolvedValue(member);
    findRoles.mockResolvedValue([]);

    await expect(authService.validateUser(member.id)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('allows an active account with an eligible current leadership role', async () => {
    const leader = Object.assign(new User(), {
      id: 'leader-id',
      username: 'leader',
      email: 'leader@example.com',
      personId: 'leader-person-id',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    });
    findUser.mockResolvedValue(leader);
    findRoles.mockResolvedValue([
      Object.assign(new EcclesiasticalRole(), {
        personId: leader.personId,
        roleType: 'DEACON',
        startDate: '2020-01-01',
        endDate: null,
        isActive: true,
      }),
    ]);

    await expect(authService.validateUser(leader.id)).resolves.toBe(leader);
  });
});
