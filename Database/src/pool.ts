import pg from 'pg'

export type DatabasePool = pg.Pool
export type DatabaseClient = pg.PoolClient

export type PoolOptions = {
  connectionString: string
  max?: number
  statementTimeoutMs?: number
  lockTimeoutMs?: number
  idleInTransactionTimeoutMs?: number
  /** Called when an idle pooled connection fails (server restart, failover, admin kill). The pool replaces it. */
  onIdleError?: (error: Error) => void
}

/** Bigint counts come back as strings by default; parse them for small counters only. */
pg.types.setTypeParser(20, (value) => Number.parseInt(value, 10))

export function createPool(options: PoolOptions): DatabasePool {
  const pool = new pg.Pool({
    connectionString: options.connectionString,
    max: options.max ?? 10,
    connectionTimeoutMillis: 2_000,
    idleTimeoutMillis: 30_000,
    options: [
      `-c statement_timeout=${options.statementTimeoutMs ?? 2_000}`,
      `-c lock_timeout=${options.lockTimeoutMs ?? 250}`,
      `-c idle_in_transaction_session_timeout=${options.idleInTransactionTimeoutMs ?? 5_000}`,
    ].join(' '),
  })
  // Without a listener, pg re-throws idle-client errors and the whole process exits.
  pool.on('error', options.onIdleError ?? ((error) => console.error('Idle database connection failed', error.message)))
  return pool
}

/** Runs `work` inside one transaction on one connection and always releases it. */
export async function withTransaction<T>(
  pool: DatabasePool,
  work: (client: DatabaseClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await work(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined)
    throw error
  } finally {
    client.release()
  }
}
