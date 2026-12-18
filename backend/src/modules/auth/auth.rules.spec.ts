import { EcclesiasticalRoleType } from '../governance/entities/ecclesiastical-role.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { hasCurrentLeadershipRole, isTestAdminAccount } from './auth.rules';

describe('leadership access rules', () => {
  const today = '2026-12-15';
  const activeRole = {
    roleType: EcclesiasticalRoleType.DEACON,
    startDate: '2025-01-01',
    endDate: null,
    isActive: true,
  };

  it.each([
    EcclesiasticalRoleType.SENIOR_PASTOR,
    EcclesiasticalRoleType.ASSISTANT_PASTOR,
    EcclesiasticalRoleType.ELDER,
    EcclesiasticalRoleType.DEACON,
  ])('allows current eligible role %s', (roleType) => {
    expect(hasCurrentLeadershipRole([{ ...activeRole, roleType }], today)).toBe(
      true,
    );
  });

  it.each([
    { startDate: '2026-12-16', endDate: null, isActive: true },
    { startDate: '2025-01-01', endDate: '2026-12-14', isActive: true },
    { startDate: '2025-01-01', endDate: null, isActive: false },
  ])('denies a future, expired, or inactive appointment', (dates) => {
    expect(hasCurrentLeadershipRole([{ ...activeRole, ...dates }], today)).toBe(
      false,
    );
  });

  it('denies non-leadership positions', () => {
    expect(
      hasCurrentLeadershipRole(
        [
          {
            ...activeRole,
            roleType: EcclesiasticalRoleType.MISSIONARY,
          },
        ],
        today,
      ),
    ).toBe(false);
  });

  it('recognizes only the unlinked admin test account', () => {
    expect(
      isTestAdminAccount(
        Object.assign(new User(), {
          username: 'admin',
          email: 'admin@church.com',
          role: UserRole.ADMIN,
          personId: null,
        }),
      ),
    ).toBe(true);
    expect(
      isTestAdminAccount(
        Object.assign(new User(), {
          username: 'admin',
          email: 'admin@church.com',
          role: UserRole.ADMIN,
          personId: 'linked-person-id',
        }),
      ),
    ).toBe(false);
  });
});
