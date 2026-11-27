import { z } from 'zod'

const csv = z
  .string()
  .min(1)
  .transform((value) => value.split(',').map((item) => item.trim()).filter(Boolean))
  .refine((origins) => origins.length > 0 && !origins.includes('*'), 'Exact origins required, no wildcard')

const configSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  HOST: z.string().min(1),
  PORT: z.coerce.number().int().min(1).max(65535),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']),
  DATABASE_URL: z.string().url(),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(50),
  CORS_ORIGINS: csv,
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5),
  IP_HASH_SECRET: z.string().min(32),
  ADMIN_SESSION_HOURS: z.coerce.number().int().min(1).max(24),
  MEDIA_DIR: z.string().min(1),
  MEDIA_MAX_IMAGE_MB: z.coerce.number().int().min(1).max(50),
  MEDIA_MAX_VIDEO_MB: z.coerce.number().int().min(1).max(500),
})

export type AppConfig = z.infer<typeof configSchema>

/** Fails startup on any missing or invalid value; there are no hidden defaults. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = configSchema.safeParse(env)
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')
    throw new Error(`Invalid configuration: ${details}`)
  }
  return parsed.data
}
