import { z } from 'zod';

interface ViteMetaEnv {
  readonly VITE_API_URL?: string;
}

const ViteEnvSchema = z.object({
  VITE_API_URL: z.string().url().optional(),
});

const metaEnv = (import.meta as ImportMeta & { readonly env?: ViteMetaEnv }).env ?? {};

const parsed = ViteEnvSchema.safeParse({
  VITE_API_URL: metaEnv.VITE_API_URL,
});

if (!parsed.success) {
  const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
  throw new Error(`Invalid Vite environment variables: ${details}`);
}

export const webEnv = Object.freeze({
  apiBaseUrl: parsed.data.VITE_API_URL ?? 'http://localhost:3001/api',
});
