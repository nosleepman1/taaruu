import * as SecureStore from 'expo-secure-store';
import { z, type ZodType } from 'zod';
import { expoEnv } from '../lib/env';
import { err, ok, statusToErrorCode, type AppError, type Result } from '../types/result';

const ACCESS_KEY = 'taaruu_access_token';
const REFRESH_KEY = 'taaruu_refresh_token';

const TokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export interface MobileRequestOptions<T> {
  readonly path: string;
  readonly method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly body?: unknown;
  readonly schema: ZodType<T>;
  readonly signal?: AbortSignal;
}

let refreshInFlight: Promise<string | null> | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setMobileUnauthorizedHandler(handler: () => void): void {
  onUnauthorizedHandler = handler;
}

export async function saveAuthTokens(accessToken: string, refreshToken: string): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_KEY, refreshToken),
  ]);
}

export async function clearAuthTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_KEY),
    SecureStore.deleteItemAsync(REFRESH_KEY),
  ]);
}

async function refreshBearerToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
    if (!refreshToken) return null;

    const res = await fetch(`${expoEnv.apiBaseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;

    const parsed = TokenPairSchema.safeParse(await res.json().catch(() => null));
    if (!parsed.success) return null;

    await saveAuthTokens(parsed.data.accessToken, parsed.data.refreshToken);
    return parsed.data.accessToken;
  })()
    .catch(() => null)
    .finally(() => {
      refreshInFlight = null;
    });

  return refreshInFlight;
}

export async function httpRequest<T>(
  options: MobileRequestOptions<T>,
  allowRetry = true,
): Promise<Result<T, AppError>> {
  const token = await SecureStore.getItemAsync(ACCESS_KEY);
  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
  };

  try {
    const res = await fetch(`${expoEnv.apiBaseUrl}${options.path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });

    if (res.status === 401 && allowRetry && !options.path.startsWith('/auth/')) {
      const nextToken = await refreshBearerToken();
      if (nextToken) return httpRequest(options, false);
      await clearAuthTokens();
      onUnauthorizedHandler?.();
      return err({ code: 'UNAUTHORIZED', message: 'Session expired', status: 401 });
    }

    if (!res.ok) {
      return err({ code: statusToErrorCode(res.status), message: `HTTP ${res.status}`, status: res.status });
    }

    const parsed = options.schema.safeParse(await res.json().catch(() => null));
    if (!parsed.success) {
      return err({ code: 'VALIDATION_ERROR', message: 'Invalid response schema', status: res.status });
    }
    return ok(parsed.data);
  } catch (error) {
    return err({ code: 'NETWORK_ERROR', message: error instanceof Error ? error.message : 'Network error' });
  }
}

export const mobileHttpRequest = httpRequest;
