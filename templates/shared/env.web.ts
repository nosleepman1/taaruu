import { z } from 'zod';

const PublicEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url().optional(),
  VITE_API_URL: z.string().url().optional(),
});

const parsed = PublicEnvSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  VITE_API_URL: process.env.VITE_API_URL,
});

if (!parsed.success) {
  const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
  throw new Error(`Invalid web public environment variables: ${details}`);
}

export const webEnv = Object.freeze({
  apiBaseUrl: parsed.data.NEXT_PUBLIC_API_URL ?? parsed.data.VITE_API_URL ?? 'http://localhost:3001/api',
});
