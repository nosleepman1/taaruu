import { z } from 'zod';

const ExpoPublicEnvSchema = z.object({
  EXPO_PUBLIC_API_URL: z.string().url(),
});

const parsed = ExpoPublicEnvSchema.safeParse({
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
});

if (!parsed.success) {
  const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
  throw new Error(`Invalid Expo public environment variables: ${details}`);
}

export const expoEnv = Object.freeze({
  apiBaseUrl: parsed.data.EXPO_PUBLIC_API_URL,
});
