export type FieldType = 'text' | 'password' | 'textarea' | 'lines' | 'number' | 'boolean' | 'select' | 'image' | 'video' | 'pairs' | 'markdown' | 'datetime'

export type FieldConfig = {
  key: string
  label: string
  type: FieldType
  nullable?: boolean
  options?: readonly string[]
  help?: string
  wide?: boolean
  /** For `pairs`: the two keys of each row and their labels. */
  pair?: { a: string; b: string; aLabel: string; bLabel: string }
  /** For `image`: the record key that holds its description, filled from the library when empty. */
  altKey?: string
}

/** One admin collection: its API path, labels and form fields. */
export type ResourceConfig = {
  path: string
  title: string
  description: string
  singular: string
  primary: string
  secondary?: string
  fields: FieldConfig[]
}

export type RecordValues = Record<string, unknown>
export type Pair = Record<string, string>

const WIDE: readonly FieldType[] = ['textarea', 'lines', 'pairs', 'markdown', 'image', 'video']
export const isWide = (field: FieldConfig) => Boolean(field.wide) || WIDE.includes(field.type)

/** Builds an empty record for a create form. */
export function emptyRecord(fields: FieldConfig[]): RecordValues {
  const record: RecordValues = {}
  for (const field of fields) {
    record[field.key] =
      field.type === 'boolean' ? true
        : field.type === 'number' ? 0
          : field.type === 'lines' || field.type === 'pairs' ? []
            : field.type === 'select' ? (field.options?.[0] ?? '')
              : field.nullable ? null : ''
  }
  return record
}

const cleanPairs = (field: FieldConfig, value: unknown): Pair[] => {
  if (!field.pair || !Array.isArray(value)) return []
  const { a, b } = field.pair
  return (value as Pair[])
    .map((row) => ({ [a]: String(row[a] ?? '').trim(), [b]: String(row[b] ?? '').trim() }))
    .filter((row) => row[a] && row[b])
}

/** Picks only configured keys so the payload matches the API's strict schema. */
export function toPayload(fields: FieldConfig[], values: RecordValues): RecordValues {
  const payload: RecordValues = {}
  for (const field of fields) {
    const value = values[field.key]
    if (field.type === 'lines') payload[field.key] = (Array.isArray(value) ? value : []).map(String).map((v) => v.trim()).filter(Boolean)
    else if (field.type === 'pairs') payload[field.key] = cleanPairs(field, value)
    else if (field.type === 'datetime') payload[field.key] = typeof value === 'string' && value ? new Date(value).toISOString() : null
    else if (field.type === 'number') payload[field.key] = Number(value) || 0
    else if (field.type === 'boolean') payload[field.key] = Boolean(value)
    else if (field.nullable) payload[field.key] = typeof value === 'string' && value.trim() ? value.trim() : null
    else payload[field.key] = typeof value === 'string' ? value.trim() : value
  }
  return payload
}

export const ILLUSTRATIONS = ['flight', 'points', 'change', 'refund', 'hotel', 'seat', 'baggage', 'planning', 'family', 'business', 'senior'] as const

/** ISO instant → value for <input type="datetime-local"> in the browser's time zone. */
export function toLocalInput(value: unknown): string {
  if (typeof value !== 'string' || !value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}
