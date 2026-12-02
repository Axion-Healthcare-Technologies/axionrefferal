import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { db } from './db';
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
export function createSession(userId: number) {
  const token = randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(th(token), userId, Date.now() + TTL);
  return token;
}
export function getUser(token: string): User | null {
  db.prepare('DELETE FROM sessions WHERE expires_at<?').run(Date.now());
  return (db.prepare('SELECT u.id,u.email,u.name,u.role,u.facility_id FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND u.active=1').get(th(token)) as User | undefined) ?? null;
}
export const destroySession = (token: string) => db.prepare('DELETE FROM sessions WHERE token_hash=?').run(th(token));

const tries = new Map<string, { n: number; t: number }>();
export function throttled(key: string) {
  const now = Date.now(), e = tries.get(key);
  if (!e || now - e.t > 6e5) { tries.set(key, { n: 1, t: now }); return false; }
  return ++e.n > 8;
}
export const clearThrottle = (key: string) => tries.delete(key);
