import 'reflect-metadata';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { ROLES_KEY } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from './users/entities/user.entity';
import { MissionsController } from './missions/missions.controller';
import { SchedulesController } from './schedules/schedules.controller';
import { SocietiesController } from './societies/societies.controller';

jest.mock('./missions/missions.service', () => ({
  MissionsService: class MissionsService {},
}));
jest.mock('./schedules/schedules.service', () => ({
  SchedulesService: class SchedulesService {},
}));
jest.mock('./societies/societies.service', () => ({
  SocietiesService: class SocietiesService {},
}));

describe.each([
  ['missions', MissionsController],
  ['schedules', SchedulesController],
  ['societies', SocietiesController],
])('%s controller access', (_module, controller) => {
  it('enforces the ADMIN role on every endpoint', () => {
    expect(Reflect.getMetadata(ROLES_KEY, controller)).toEqual([
      UserRole.ADMIN,
    ]);
    expect(Reflect.getMetadata(GUARDS_METADATA, controller)).toContain(
      RolesGuard,
    );
  });
});
