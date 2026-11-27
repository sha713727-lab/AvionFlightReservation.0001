type Camel<S extends string> = S extends `${infer Head}_${infer Tail}` ? `${Head}${Capitalize<Camel<Tail>>}` : S

export type Camelized<T> = { [K in keyof T as K extends string ? Camel<K> : K]: T[K] }

const toCamel = (key: string): string => key.replace(/_([a-z])/g, (_, char: string) => char.toUpperCase())

/** Maps a snake_case database row to the camelCase JSON contract. */
export function camelize<T extends Record<string, unknown>>(row: T): Camelized<T> {
  const output: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(row)) {
    output[toCamel(key)] = value instanceof Date ? value.toISOString() : value
  }
  return output as Camelized<T>
}
