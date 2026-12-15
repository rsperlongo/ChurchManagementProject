import type { UserRole } from '../../shared/types/auth.types';

export const routePermissions: Record<string, UserRole[]> = {
  '/': ['ADMIN', 'USER'],
  '/membros': ['ADMIN', 'USER'],
  '/financeiro': ['ADMIN'],
  '/eventos': ['ADMIN'],
  '/escalas': ['ADMIN'],
};

export function canAccessRoute(path: string, role: UserRole): boolean {
  return routePermissions[path]?.includes(role) ?? false;
}
