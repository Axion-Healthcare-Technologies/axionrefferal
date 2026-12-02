import { createClient, type InValue } from '@libsql/client';
import fs from 'node:fs';
import path from 'node:path';

const url = process.env.TURSO_DATABASE_URL || 'file:./data/axion.db';
if (url.startsWith('file:')) fs.mkdirSync(path.dirname(url.slice(5)), { recursive: true });
export const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN || undefined });

await client.batch([
  `CREATE TABLE IF NOT EXISTS facilities(id INTEGER PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, city TEXT NOT NULL, phone TEXT, lat REAL, lng REAL, beds_total INTEGER NOT NULL DEFAULT 0, beds_free INTEGER NOT NULL DEFAULT 0, emergency INTEGER NOT NULL DEFAULT 0, services TEXT NOT NULL DEFAULT '{}', updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL, facility_id INTEGER REFERENCES facilities(id), password_hash TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS referrals(id INTEGER PRIMARY KEY, patient_ref TEXT NOT NULL, patient_name TEXT NOT NULL, age INTEGER NOT NULL, from_facility INTEGER NOT NULL REFERENCES facilities(id), to_facility INTEGER NOT NULL REFERENCES facilities(id), service TEXT NOT NULL, priority TEXT NOT NULL, status TEXT NOT NULL, summary TEXT NOT NULL, reason TEXT NOT NULL, reject_reason TEXT, score INTEGER, created_by INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS referral_events(id INTEGER PRIMARY KEY, referral_id INTEGER NOT NULL REFERENCES referrals(id) ON DELETE CASCADE, status TEXT NOT NULL, by_name TEXT NOT NULL, note TEXT, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, actor TEXT NOT NULL, action TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS throttle(k TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL)`,
], 'write');

export async function q<T = any>(sql: string, ...args: InValue[]): Promise<T[]> {
  const r = await client.execute({ sql, args });
  return r.rows.map((row) => Object.fromEntries(r.columns.map((c, i) => [c, row[i]]))) as T[];
}
export const one = async <T = any>(sql: string, ...args: InValue[]) => (await q<T>(sql, ...args))[0];
export async function run(sql: string, ...args: InValue[]) {
  const r = await client.execute({ sql, args });
  return { id: Number(r.lastInsertRowid ?? 0) };
}
/** Several writes applied atomically. */
export const batch = (stmts: [string, ...InValue[]][]) => client.batch(stmts.map(([sql, ...args]) => ({ sql, args })), 'write');
export const audit = (actor: string, action: string) => run('INSERT INTO audit(actor,action) VALUES(?,?)', actor, action);
