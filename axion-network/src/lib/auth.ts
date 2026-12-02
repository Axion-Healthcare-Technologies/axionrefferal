import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { one, run } from './db';
import type { User } from './domain';

export const COOKIE = 'axion_session';
const TTL = 7 * 864e5;
export const cookieOpts = { httpOnly: true, sameSite: 'lax' as const, path: '/', secure: import.meta.env.PROD && process.env.INSECURE_COOKIES !== '1', maxAge: TTL / 1000 };

export function hashPassword(pw: string) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;
}
export function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, 'hex'), b = scryptSync(pw, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}
const th = (t: string) => createHash('sha256').update(t).digest('hex');
export async function createSession(userId: number) {
  const token = randomBytes(32).toString('hex');
  await run('DELETE FROM sessions WHERE expires_at<?', Date.now());
  await run('INSERT INTO sessions VALUES(?,?,?)', th(token), userId, Date.now() + TTL);
  return token;
}
export async function getUser(token: string): Promise<User | null> {
  return (await one<User>('SELECT u.id,u.email,u.name,u.role,u.facility_id FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1', th(token), Date.now())) ?? null;
}
export const destroySession = (token: string) => run('DELETE FROM sessions WHERE token_hash=?', th(token));

// Login throttle stored in the database so it holds across serverless instances.
export async function throttled(key: string) {
  const now = Date.now(), e = await one<{ n: number; t: number }>('SELECT n,t FROM throttle WHERE k=?', key);
  if (!e || now - e.t > 6e5) { await run('INSERT OR REPLACE INTO throttle(k,n,t) VALUES(?,?,?)', key, 1, now); return false; }
  await run('UPDATE throttle SET n=n+1 WHERE k=?', key);
  return e.n + 1 > 8;
}
export const clearThrottle = (key: string) => run('DELETE FROM throttle WHERE k=?', key);
