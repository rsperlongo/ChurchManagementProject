import type { AuthResponse, AuthSession } from '../types/auth.types';

const API_URL = (import.meta.env.VITE_API_URL ?? '/api/v1').replace(/\/$/, '');
const SESSION_KEY = 'church-management-session';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function readStoredSession(): AuthSession | null {
  const rawSession = sessionStorage.getItem(SESSION_KEY);
  if (!rawSession) return null;

  try {
    return JSON.parse(rawSession) as AuthSession;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function storeSession(session: AuthSession | null): void {
  if (session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return;
  }

  sessionStorage.removeItem(SESSION_KEY);
}

let refreshInProgress: Promise<AuthSession | null> | null = null;

async function refreshSession(): Promise<AuthSession | null> {
  const currentSession = readStoredSession();
  if (!currentSession) return null;

  if (!refreshInProgress) {
    refreshInProgress = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentSession.user.id,
        refreshToken: currentSession.refreshToken,
      }),
    })
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          storeSession(null);
          window.dispatchEvent(new Event('auth:expired'));
          return null;
        }

        const renewedSession = await decodeResponse<AuthResponse>(response);
        storeSession(renewedSession);
        window.dispatchEvent(
          new CustomEvent<AuthSession>('auth:refreshed', {
            detail: renewedSession,
          }),
        );
        return renewedSession;
      })
      .finally(() => {
        refreshInProgress = null;
      });
  }

  return refreshInProgress;
}

async function decodeResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string | string[];
    } | null;
    const message = Array.isArray(body?.message)
      ? body.message.join(', ')
      : (body?.message ?? 'Não foi possível concluir a solicitação.');
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  authenticated = true,
): Promise<T> {
  const makeRequest = (token?: string) =>
    fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

  const currentSession = readStoredSession();
  let response = await makeRequest(
    authenticated ? currentSession?.accessToken : undefined,
  );

  if (response.status === 401 && authenticated && currentSession) {
    const renewedSession = await refreshSession();
    if (renewedSession)
      response = await makeRequest(renewedSession.accessToken);
  }

  return decodeResponse<T>(response);
}

export function apiUrl(): string {
  return API_URL;
}
