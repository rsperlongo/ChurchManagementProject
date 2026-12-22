import type { DataSource, EntityManager, Repository } from 'typeorm';
import type { Person } from '../core/entities/person.entity';
import { MemberEcclesiasticalStatus } from './dto/update-member-status.dto';
import {
  EcclesiasticalRole,
  EcclesiasticalRoleType,
} from './entities/ecclesiastical-role.entity';
import { Council } from './entities/council.entity';
import { Meeting } from './entities/meeting.entity';
import { Resolution } from './entities/resolution.entity';
import { GovernanceService } from './governance.service';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

describe('GovernanceService member status', () => {
  const personId = 'c0d88d68-7375-4e02-b49a-377c26f4cfc5';
  const userId = '78d2f3c9-7768-4ea6-9e90-d5bc17019001';
  let service: GovernanceService;
  let roles: { find: jest.Mock };
  let people: { findBy: jest.Mock };
  let manager: {
    findOne: jest.Mock;
    find: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };

  beforeEach(() => {
    roles = { find: jest.fn().mockResolvedValue([]) };
    people = { findBy: jest.fn().mockResolvedValue([]) };
    manager = {
      findOne: jest.fn().mockResolvedValue({ id: personId }),
      find: jest.fn().mockResolvedValue([]),
      create: jest.fn(
        (
          _entity: typeof EcclesiasticalRole,
          values: Partial<EcclesiasticalRole>,
        ) => values,
      ),
      save: jest.fn((_entity: typeof EcclesiasticalRole, values: unknown) =>
        Promise.resolve(values),
      ),
    };
    const dataSource = {
      transaction: jest.fn(
        (callback: (entityManager: EntityManager) => Promise<unknown>) =>
          callback(manager as unknown as EntityManager),
      ),
    } as unknown as DataSource;

    service = new GovernanceService(
      roles as unknown as Repository<EcclesiasticalRole>,
      {} as Repository<Council>,
      {} as Repository<Meeting>,
      {} as Repository<Resolution>,
      people as unknown as Repository<Person>,
      dataSource,
    );
  });

  it('returns only active leadership roles with the corresponding person', async () => {
    roles.find.mockResolvedValue([
      {
        id: 'role-id',
        personId,
        roleType: EcclesiasticalRoleType.DEACON,
        startDate: '2024-01-01',
        endDate: null,
        isActive: true,
      },
    ]);
    people.findBy.mockResolvedValue([
      {
        id: personId,
        fullName: 'João da Silva',
        preferredName: 'João',
      },
    ]);

    await expect(service.findActiveLeadershipRoles()).resolves.toEqual([
      expect.objectContaining({
        personId,
        roleType: EcclesiasticalRoleType.DEACON,
        person: {
          id: personId,
          fullName: 'João da Silva',
          preferredName: 'João',
        },
      }),
    ]);
  });

  it('creates a new role and reports the selected status', async () => {
    await expect(
      service.updateMemberStatus(
        personId,
        MemberEcclesiasticalStatus.DEACON,
        userId,
      ),
    ).resolves.toEqual({
      personId,
      status: MemberEcclesiasticalStatus.DEACON,
    });

    expect(manager.create).toHaveBeenCalledWith(
      EcclesiasticalRole,
      expect.objectContaining({
        personId,
        roleType: EcclesiasticalRoleType.DEACON,
        isActive: true,
        createdBy: userId,
        updatedBy: userId,
      }),
    );
    expect(manager.save).toHaveBeenCalledTimes(1);
  });

  it('ends the previous leadership role before assigning another', async () => {
    const previousRole = {
      personId,
      roleType: EcclesiasticalRoleType.DEACON,
      isActive: true,
      endDate: null,
    };
    manager.find.mockResolvedValue([previousRole]);

    await service.updateMemberStatus(
      personId,
      MemberEcclesiasticalStatus.ELDER,
      userId,
    );

    expect(previousRole).toEqual(
      expect.objectContaining({
        isActive: false,
        endDate: new Date().toISOString().slice(0, 10),
        updatedBy: userId,
      }),
    );
    expect(manager.save).toHaveBeenNthCalledWith(1, EcclesiasticalRole, [
      previousRole,
    ]);
    expect(manager.create).toHaveBeenCalledWith(
      EcclesiasticalRole,
      expect.objectContaining({ roleType: EcclesiasticalRoleType.ELDER }),
    );
  });

  it('closes the current leadership role when returning to member status', async () => {
    const previousRole = {
      personId,
      roleType: EcclesiasticalRoleType.ELDER,
      isActive: true,
      endDate: null,
    };
    manager.find.mockResolvedValue([previousRole]);

    await service.updateMemberStatus(
      personId,
      MemberEcclesiasticalStatus.MEMBER,
      userId,
    );

    expect(manager.save).toHaveBeenCalledWith(EcclesiasticalRole, [
      expect.objectContaining({ isActive: false }),
    ]);
    expect(manager.create).not.toHaveBeenCalled();
  });

  it('rejects updates for a person that does not exist', async () => {
    manager.findOne.mockResolvedValue(null);

    await expect(
      service.updateMemberStatus(
        personId,
        MemberEcclesiasticalStatus.PASTOR,
        userId,
      ),
    ).rejects.toThrow(`Person with ID ${personId} not found`);
    expect(manager.save).not.toHaveBeenCalled();
  });
});
