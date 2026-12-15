import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AuthContext } from './AuthContext';
import {
  ApiError,
  apiRequest,
  readStoredSession,
  storeSession,
} from '../../shared/api/http-client';
import type { AuthResponse, AuthSession } from '../../shared/types/auth.types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(readStoredSession);
  const [isLoading, setIsLoading] = useState(true);
  const [initializationError, setInitializationError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const handleExpired = () => {
      storeSession(null);
      setSession(null);
    };
    const handleRefreshed = (event: Event) => {
      const refreshed = (event as CustomEvent<AuthSession>).detail;
      setSession(refreshed);
    };

    window.addEventListener('auth:expired', handleExpired);
    window.addEventListener('auth:refreshed', handleRefreshed);

    const verifySession = async () => {
      const storedSession = readStoredSession();
      if (!storedSession) {
        setIsLoading(false);
        return;
      }

      try {
        const user = await apiRequest<AuthSession['user']>('/auth/profile');
        const verifiedSession = { ...readStoredSession()!, user };
        storeSession(verifiedSession);
        setSession(verifiedSession);
      } catch (error) {
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403)
        ) {
          storeSession(null);
          setSession(null);
        } else {
          setSession(readStoredSession());
          setInitializationError(
            'Não foi possível validar a sessão com a API. Algumas informações podem estar desatualizadas.',
          );
        }
      } finally {
        setIsLoading(false);
      }
    };

    void verifySession();
    return () => {
      window.removeEventListener('auth:expired', handleExpired);
      window.removeEventListener('auth:refreshed', handleRefreshed);
    };
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    const response = await apiRequest<AuthResponse>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      },
      false,
    );
    storeSession(response);
    setSession(response);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      storeSession(null);
      setSession(null);
    }
  }, []);

  const value = useMemo(
    () => ({ session, isLoading, initializationError, signIn, signOut }),
    [session, isLoading, initializationError, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
