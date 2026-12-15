import 'reflect-metadata';
jest.mock('./core.service', () => ({
  CoreService: class CoreService {},
}));
jest.mock('./entities/person.entity', () => ({
  Person: class Person {},
  Gender: { MALE: 'MALE', FEMALE: 'FEMALE', OTHER: 'OTHER' },
  MaritalStatus: {
    SINGLE: 'SINGLE',
    MARRIED: 'MARRIED',
    DIVORCED: 'DIVORCED',
    WIDOWED: 'WIDOWED',
    SEPARATED: 'SEPARATED',
  },
  MembershipStatus: { COMMUNING: 'COMMUNING' },
}));
jest.mock('../users/entities/user.entity', () => ({
  UserRole: { ADMIN: 'ADMIN', USER: 'USER' },
}));
jest.mock('../../common/guards/jwt-auth.guard', () => ({
  JwtAuthGuard: class JwtAuthGuard {},
}));
jest.mock('../../common/guards/roles.guard', () => ({
  RolesGuard: class RolesGuard {},
}));

import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CoreController } from './core.controller';

describe('CoreController', () => {
  it('restricts person creation to administrators', () => {
    const createHandler: unknown = Object.getOwnPropertyDescriptor(
      CoreController.prototype,
      'create',
    )?.value;
    if (typeof createHandler !== 'function') {
      throw new Error('Expected the create handler to be defined.');
    }

    expect(Reflect.getMetadata(ROLES_KEY, createHandler)).toEqual([
      UserRole.ADMIN,
    ]);
  });
});
