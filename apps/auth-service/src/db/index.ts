import 'dotenv/config';
// src/db/index.ts
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
// import * as schema from './schema';

// Singleton pattern to prevent multiple connections in development
const globalForDb = globalThis as unknown as { db: ReturnType<typeof drizzle> };

function createDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not defined');
  }
  const sql = neon(process.env.DATABASE_URL);
  return drizzle({ client: sql });
}

export const db = globalForDb.db ?? createDb();

if (process.env.NODE_ENV !== 'production') globalForDb.db = db;
