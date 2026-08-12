import { MongoClient } from 'mongodb';

/**
 * Cached across hot reloads. Next.js re-evaluates modules on every edit in dev,
 * and a fresh MongoClient per reload leaks connections until Atlas starts
 * refusing them, so the promise is parked on globalThis.
 */
let cached = globalThis._mongo;
if (!cached) cached = globalThis._mongo = { promise: null };

export async function db() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI belum diisi di .env.local');

  if (!cached.promise) {
    cached.promise = new MongoClient(uri).connect();
  }
  const client = await cached.promise;
  return client.db(process.env.MONGODB_DB || 'cerita_sekartu');
}

export async function books() {
  const database = await db();
  const col = database.collection('books');
  // Cheap and idempotent. cacheKey is what makes an identical request reuse a
  // generated book instead of paying for it twice.
  await col.createIndexes([
    { key: { slug: 1 }, unique: true },
    { key: { cacheKey: 1 } },
    { key: { createdAt: -1 } },
  ]);
  return col;
}
