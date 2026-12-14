import 'server-only';
import { type ZodType } from 'zod';
import { err, type AppError, type Result } from '../shared/result';

export interface ActionContext {
  readonly userId: string;
  readonly role: 'admin' | 'member';
}

export function createSafeAction<TInput, TOutput>(options: {
  readonly schema: ZodType<TInput>;
  readonly getContext: () => Promise<ActionContext | null>;
  readonly handler: (input: TInput, ctx: ActionContext) => Promise<Result<TOutput, AppError>>;
}): (rawInput: unknown) => Promise<Result<TOutput, AppError>> {
  return async (rawInput: unknown): Promise<Result<TOutput, AppError>> => {
    const ctx = await options.getContext();
    if (!ctx) {
      return err({ code: 'UNAUTHORIZED', message: 'Authentication required', status: 401 });
    }

    const parsed = options.schema.safeParse(rawInput);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.') || '_form';
        fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
      }
      return err({
        code: 'VALIDATION_ERROR',
        message: 'Invalid input data',
        status: 422,
        fieldErrors,
      });
    }

    try {
      return await options.handler(parsed.data, ctx);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected server action error';
      return err({ code: 'UNKNOWN_ERROR', message, status: 500 });
    }
  };
}
