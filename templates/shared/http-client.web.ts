import { z, type ZodType } from 'zod';
import { webEnv } from '../lib/env';
import { err, ok, statusToErrorCode, type AppError, type Result } from '../types/result';

const NestErrorSchema = z.object({
  message: z.union([z.string(), z.array(z.string())]).optional(),
  code: z.string().optional(),
});

export interface HttpRequestOptions<T> {
  readonly path: string;
  readonly method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly body?: unknown;
  readonly schema: ZodType<T>;
  readonly signal?: AbortSignal;
  readonly headers?: Readonly<Record<string, string>>;
}

let refreshInFlight: Promise<boolean> | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorizedHandler = handler;
}

async function refreshSessionCookie(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = fetch(`${webEnv.apiBaseUrl}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
  })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });

  return refreshInFlight;
}

async function parseErrorResponse(res: Response): Promise<AppError> {
  const raw = await res.json().catch(() => null);
  const parsed = NestErrorSchema.safeParse(raw);
  const message = parsed.success && parsed.data.message
    ? Array.isArray(parsed.data.message) ? parsed.data.message.join(', ') : parsed.data.message
    : `Request failed with status ${res.status}`;

  return { code: statusToErrorCode(res.status), message, status: res.status };
}

export async function httpRequest<T>(
  options: HttpRequestOptions<T>,
  allowRetry = true,
): Promise<Result<T, AppError>> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  };

  try {
    const res = await fetch(`${webEnv.apiBaseUrl}${options.path}`, {
      method,
      credentials: 'include',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });

    if (res.status === 401 && allowRetry && !options.path.startsWith('/auth/')) {
      const refreshed = await refreshSessionCookie();
      if (refreshed) return httpRequest(options, false);
      onUnauthorizedHandler?.();
      return err({ code: 'UNAUTHORIZED', message: 'Session expired', status: 401 });
    }

    if (!res.ok) return err(await parseErrorResponse(res));

    const payload: unknown = await res.json().catch(() => null);
    const parsed = options.schema.safeParse(payload);
    if (!parsed.success) {
      return err({ code: 'VALIDATION_ERROR', message: 'Invalid response schema from server', status: res.status });
    }
    return ok(parsed.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Network error';
    return err({ code: 'NETWORK_ERROR', message });
  }
}
