export type UserRole = 'ADMIN' | 'USER';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  personId?: string | null;
  status?: string;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export type AuthResponse = AuthSession;
