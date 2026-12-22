import 'reflect-metadata';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { GovernanceController } from './governance.controller';

jest.mock('./governance.service', () => ({
  GovernanceService: class GovernanceService {},
}));

describe('GovernanceController access', () => {
  it('restricts governance endpoints to administrators', () => {
    expect(Reflect.getMetadata(ROLES_KEY, GovernanceController)).toEqual([
      UserRole.ADMIN,
    ]);
    expect(
      Reflect.getMetadata(GUARDS_METADATA, GovernanceController),
    ).toContain(RolesGuard);
  });
});
