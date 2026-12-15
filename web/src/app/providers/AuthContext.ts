import { createContext } from 'react';
import type { AuthSession } from '../../shared/types/auth.types';

export interface AuthContextValue {
  session: AuthSession | null;
  isLoading: boolean;
  initializationError: string | null;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
