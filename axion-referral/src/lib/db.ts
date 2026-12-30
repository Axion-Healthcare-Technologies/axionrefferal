import { createClient } from '@libsql/client';
export const db = createClient({
  url: import.meta.env.TURSO_DATABASE_URL ?? process.env.TURSO_DATABASE_URL ?? 'file:local.db',
  authToken: import.meta.env.TURSO_AUTH_TOKEN ?? process.env.TURSO_AUTH_TOKEN,
});
await db.executeMultiple(`
CREATE TABLE IF NOT EXISTS orgs(id INTEGER PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, city TEXT NOT NULL, phone TEXT NOT NULL,
  contact TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, org_id INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS equipment(id INTEGER PRIMARY KEY, org_id INTEGER NOT NULL, name TEXT NOT NULL, details TEXT,
  total INTEGER NOT NULL, available INTEGER NOT NULL, updated TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS referrals(id INTEGER PRIMARY KEY, from_org INTEGER NOT NULL, to_org INTEGER NOT NULL, patient TEXT NOT NULL,
  age INTEGER NOT NULL, sex TEXT NOT NULL, urgency TEXT NOT NULL, need TEXT, summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', cause TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP, responded TEXT);
`);
export const q = async <T = any>(sql: string, args: (string | number | null)[] = []) =>
  (await db.execute({ sql, args })).rows as unknown as T[];
export const when = (s: string) =>
  new Date(s.replace(' ', 'T') + 'Z').toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short' });
export const field = (f: FormData, k: string, max = 200) => String(f.get(k) ?? '').trim().slice(0, max);
