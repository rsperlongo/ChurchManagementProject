import { EcclesiasticalRoleType } from '../governance/entities/ecclesiastical-role.entity';
import { User, UserRole } from '../users/entities/user.entity';

export const eligibleLeadershipRoles: EcclesiasticalRoleType[] = [
  EcclesiasticalRoleType.SENIOR_PASTOR,
  EcclesiasticalRoleType.ASSISTANT_PASTOR,
  EcclesiasticalRoleType.ELDER,
  EcclesiasticalRoleType.DEACON,
];

export interface LeadershipRoleRecord {
  roleType: EcclesiasticalRoleType;
  startDate: string;
  endDate?: string | null;
  isActive: boolean;
}

export function getLocalDateString(date: Date = new Date()): string {
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );
  return localDate.toISOString().slice(0, 10);
}

export function hasCurrentLeadershipRole(
  roles: LeadershipRoleRecord[],
  today: string = getLocalDateString(),
): boolean {
  return roles.some(
    (role) =>
      role.isActive &&
      eligibleLeadershipRoles.includes(role.roleType) &&
      role.startDate <= today &&
      (!role.endDate || role.endDate >= today),
  );
}

export function isTestAdminAccount(user: User): boolean {
  return (
    user.role === UserRole.ADMIN &&
    user.username === 'admin' &&
    user.email.toLowerCase() === 'admin@church.com' &&
    !user.personId
  );
}
