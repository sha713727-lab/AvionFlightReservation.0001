import { z } from 'zod'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value.length ? value : null))
    .nullable()
    .optional()
    .transform((value) => value ?? null)

/** North American numbers are normalised to E.164 (+1XXXXXXXXXX). */
const phone = z
  .string()
  .trim()
  .transform((value) => value.replace(/[^\d+]/g, ''))
  .transform((value) => (value.startsWith('+') ? value : value.length === 10 ? `+1${value}` : `+${value}`))
  .refine((value) => /^\+1[2-9]\d{9}$/.test(value), 'Enter a USA or Canada phone number')

export const leadBodySchema = z
  .object({
    type: z.enum(['callback', 'inquiry']),
    name: z.string().trim().min(2, 'Enter your name').max(80),
    phone,
    email: z
      .string()
      .trim()
      .max(120)
      .optional()
      .transform((value) => (value ? value.toLowerCase() : null))
      .refine((value) => value === null || z.email().safeParse(value).success, 'Enter a valid email'),
    need: z.string().trim().regex(/^[a-z0-9-]{2,40}$/, 'Choose what you need help with'),
    message: optionalText(1500),
    preferredTime: optionalText(60),
    consent: z.literal(true, 'Please agree so we can call you back'),
    landingPath: optionalText(200),
    utmSource: optionalText(100),
    utmMedium: optionalText(100),
    utmCampaign: optionalText(150),
    utmTerm: optionalText(150),
    gclid: optionalText(200),
    website: z.string().max(0, 'Invalid submission').optional(),
  })
  .strict()

export type LeadBody = z.infer<typeof leadBodySchema>

export const idempotencyKeySchema = z.string().regex(/^[A-Za-z0-9-]{16,80}$/, 'Missing or invalid Idempotency-Key header')
