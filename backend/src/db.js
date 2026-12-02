const { PrismaClient } = require('@prisma/client');
const { isDbConnectionError } = require('./utils/dbErrors');

/**
 * Connection settings for Neon.
 *
 * Prisma's default connect_timeout is 5s. Opening a fresh connection to Neon
 * (DNS + TLS + SCRAM, plus waking a suspended compute) regularly took longer
 * than that from this network, so requests that needed a new pooled
 * connection failed with "Can't reach database server" and the API answered
 * 500 (e.g. "Login failed."). We only *add* missing parameters here; anything
 * already present in DATABASE_URL wins, and .env is never modified.
 */
function buildDatasourceUrl(raw) {
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    const setDefault = (key, value) => {
      if (!url.searchParams.has(key)) url.searchParams.set(key, value);
    };
    setDefault('connect_timeout', '20'); // seconds to establish a connection
    setDefault('pool_timeout', '20'); // seconds to wait for a free pooled connection
    // Neon's "-pooler" host is PgBouncer in transaction mode; Prisma must not
    // rely on named prepared statements there.
    if (url.hostname.includes('-pooler')) setDefault('pgbouncer', 'true');
    return url.toString();
  } catch {
    return raw;
  }
}

const base = new PrismaClient({ datasourceUrl: buildDatasourceUrl(process.env.DATABASE_URL) });

const MAX_ATTEMPTS = 3;
const prisma = base.$extends({
  name: 'retry-transient-connection-errors',
  query: {
    async $allOperations({ args, query, model, operation }) {
      for (let attempt = 1; ; attempt++) {
        try {
          return await query(args);
        } catch (err) {
          if (attempt >= MAX_ATTEMPTS || !isDbConnectionError(err)) throw err;
          console.warn(`[db] ${model}.${operation}: connection not established (attempt ${attempt}/${MAX_ATTEMPTS}), retrying`);
          await new Promise((r) => setTimeout(r, 250 * attempt));
        }
      }
    },
  },
});

module.exports = prisma;
