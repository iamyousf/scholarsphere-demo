const { Prisma } = require('@prisma/client');

// Prisma errors where the query never reached the database (no connection
// could be opened, or no pooled connection became free in time).
const NOT_CONNECTED_CODES = new Set(['P1001', 'P1002', 'P2024']);

function isDbConnectionError(err) {
  if (!err) return false;
  if (err instanceof Prisma.PrismaClientInitializationError) return true;
  if (err.code && NOT_CONNECTED_CODES.has(err.code)) return true;
  if (err.errorCode && NOT_CONNECTED_CODES.has(err.errorCode)) return true;
  return /Can't reach database server|Timed out fetching a new connection/i.test(err.message || '');
}

module.exports = { isDbConnectionError };
