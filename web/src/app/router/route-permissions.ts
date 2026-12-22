import type { UserRole } from '../../shared/types/auth.types';

export const routePermissions: Record<string, UserRole[]> = {
  '/': ['ADMIN', 'USER'],
  '/admin/usuarios': ['ADMIN'],
  '/admin/cargos-eclesiasticos': ['ADMIN'],
  '/membros': ['ADMIN', 'USER'],
  '/membros/novo': ['ADMIN'],
  '/financeiro': ['ADMIN'],
  '/eventos': ['ADMIN'],
  '/eventos/novo': ['ADMIN'],
  '/escalas': ['ADMIN'],
};

export function canAccessRoute(path: string, role: UserRole): boolean {
  const permissions = routePermissions[path];
  if (permissions) return permissions.includes(role);
  if (/^\/membros\/[^/]+\/editar$/.test(path)) return role === 'ADMIN';
  if (/^\/eventos\/[^/]+\/editar$/.test(path)) return role === 'ADMIN';
  return false;
}
