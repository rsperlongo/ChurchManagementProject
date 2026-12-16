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

import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import type { DataSource, Repository } from 'typeorm';
import { Person } from '../core/entities/person.entity';
import {
  EcclesiasticalRole,
  EcclesiasticalRoleType,
} from '../governance/entities/ecclesiastical-role.entity';
import { User, UserRole, UserStatus } from '../users/entities/user.entity';
import { UserInvitation } from './entities/user-invitation.entity';
import { AuthService } from './auth.service';
import { EmailService } from './email.service';

describe('AuthService leadership access', () => {
  const personId = 'leader-person-id';
  const leaderRole = Object.assign(new EcclesiasticalRole(), {
    personId,
    roleType: EcclesiasticalRoleType.DEACON,
    startDate: '2020-01-01',
    endDate: null,
    isActive: true,
  });
  const activePerson = Object.assign(new Person(), {
    id: personId,
    fullName: 'Ana da Silva',
    email: 'ana@example.com',
  });
  const findRoles = jest.fn<() => Promise<EcclesiasticalRole[]>>();
  const findPersons = jest.fn<() => Promise<Person[]>>();
  const findUsers = jest.fn<() => Promise<User[]>>();
  const findUser = jest.fn<() => Promise<User | null>>();
  const findInvitations = jest.fn<() => Promise<UserInvitation[]>>();
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    findRoles.mockResolvedValue([leaderRole]);
    findPersons.mockResolvedValue([activePerson]);
    findUsers.mockResolvedValue([]);
    findUser.mockResolvedValue(null);
    findInvitations.mockResolvedValue([]);
    service = new AuthService(
      {
        find: findUsers,
        findOne: findUser,
      } as unknown as Repository<User>,
      { find: findPersons } as unknown as Repository<Person>,
      { find: findRoles } as unknown as Repository<EcclesiasticalRole>,
      { find: findInvitations } as unknown as Repository<UserInvitation>,
      {} as DataSource,
      {} as JwtService,
      {} as ConfigService,
      { sendAdminAccessEnabled: jest.fn() } as unknown as EmailService,
    );
  });

  it('lists current leaders even when they have no email or account', async () => {
    const leaderWithoutEmail = Object.assign(new Person(), {
      id: 'leader-without-email',
      fullName: 'João Pereira',
    });
    findRoles.mockResolvedValue([
      leaderRole,
      Object.assign(new EcclesiasticalRole(), {
        ...leaderRole,
        personId: leaderWithoutEmail.id,
      }),
    ]);
    findPersons.mockResolvedValue([activePerson, leaderWithoutEmail]);

    const leaders = await service.findLeadershipAccess();

    expect(leaders).toHaveLength(2);
    expect(leaders.map((leader) => leader.status)).toEqual([
      'AVAILABLE',
      'NO_EMAIL',
    ]);
    expect(leaders[1].canToggle).toBe(false);
  });

  it('sends an invitation when an available leader is enabled', async () => {
    const createInvitation = jest
      .spyOn(service, 'createInvitation')
      .mockResolvedValue({
        email: activePerson.email,
        expiresAt: new Date(Date.now() + 60_000),
      });
    const invitation = Object.assign(new UserInvitation(), {
      personId,
      email: activePerson.email,
      expiresAt: new Date(Date.now() + 60_000),
    });
    findInvitations
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([invitation]);

    const result = await service.setLeaderAccess(personId, true, 'admin-id');

    expect(createInvitation).toHaveBeenCalledWith({ personId }, 'admin-id');
    expect(result.status).toBe('INVITATION_PENDING');
    expect(result.enabled).toBe(true);
  });

  it('revokes an existing account and expires pending invitations', async () => {
    const account = Object.assign(new User(), {
      id: 'leader-user-id',
      personId,
      email: activePerson.email,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      refreshToken: 'stored-refresh-token',
    });
    const saveAccount = jest.fn((user: User) => Promise.resolve(user));
    const updateInvitations = jest.fn();
    const transactionalUsers = {
      findOne: jest.fn().mockResolvedValue(account),
      save: saveAccount,
    };
    const transactionalInvitations = { update: updateInvitations };
    const manager = {
      getRepository: jest.fn((entity: unknown) =>
        entity === User ? transactionalUsers : transactionalInvitations,
      ),
    };
    const transaction = jest.fn(
      (callback: (value: typeof manager) => Promise<unknown>) =>
        callback(manager),
    );
    const invitation = Object.assign(new UserInvitation(), {
      personId,
      expiresAt: new Date(Date.now() + 60_000),
    });
    findUsers.mockResolvedValue([account]);
    findInvitations
      .mockResolvedValueOnce([invitation])
      .mockResolvedValueOnce([]);
    service = new AuthService(
      {
        find: findUsers,
        findOne: findUser,
      } as unknown as Repository<User>,
      { find: findPersons } as unknown as Repository<Person>,
      { find: findRoles } as unknown as Repository<EcclesiasticalRole>,
      { find: findInvitations } as unknown as Repository<UserInvitation>,
      { transaction } as unknown as DataSource,
      {} as JwtService,
      {} as ConfigService,
      { sendAdminAccessEnabled: jest.fn() } as unknown as EmailService,
    );

    const result = await service.setLeaderAccess(personId, false, 'admin-id');

    expect(transaction).toHaveBeenCalledTimes(1);
    expect(account.status).toBe(UserStatus.INACTIVE);
    expect(account.refreshToken).toBeNull();
    expect(saveAccount).toHaveBeenCalledWith(account);
    expect(updateInvitations).toHaveBeenCalled();
    expect(result.status).toBe('INACTIVE');
    expect(result.enabled).toBe(false);
  });
});
