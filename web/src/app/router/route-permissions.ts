import type { UserRole } from '../../shared/types/auth.types';

export const routePermissions: Record<string, UserRole[]> = {
  '/': ['ADMIN', 'USER'],
  '/admin/usuarios': ['ADMIN'],
  '/membros': ['ADMIN', 'USER'],
  '/membros/novo': ['ADMIN'],
  '/financeiro': ['ADMIN'],
  '/eventos': ['ADMIN'],
  '/eventos/novo': ['ADMIN'],
  '/escalas': ['ADMIN'],
};

export function canAccessRoute(path: string, role: UserRole): boolean {
  return routePermissions[path]?.includes(role) ?? false;
}
