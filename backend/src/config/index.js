import { z } from 'zod';

export const sessionLifetimeMs = 24 * 60 * 60 * 1000;

const environment = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, hostname: /.+/ }),
});

export function loadConfig(env = process.env) {
  const result = environment.safeParse(env);
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(`Check the following environment variables in .env: ${fields.join(', ')}`);
  }
  return result.data;
}
