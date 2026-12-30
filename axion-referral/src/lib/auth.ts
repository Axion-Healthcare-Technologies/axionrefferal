import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { q } from './db';
export type Org = { id: number; name: string; type: string; city: string; contact: string };
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
export const hash = (p: string, salt = randomBytes(16).toString('hex')) => `${salt}:${scryptSync(p, salt, 64).toString('hex')}`;
export const verify = (p: string, stored: string) => timingSafeEqual(Buffer.from(hash(p, stored.split(':')[0])), Buffer.from(stored));
export async function startSession(id: number, cookies: AstroCookies) {
  const token = randomBytes(32).toString('hex');
  await q('INSERT INTO sessions VALUES(?,?,?)', [sha(token), id, Date.now() + 6048e5]);
  cookies.set('session', token, { path: '/', httpOnly: true, sameSite: 'lax', secure: import.meta.env.PROD, maxAge: 604800 });
}
export const getOrg = async (token = '') =>
  (await q<Org>('SELECT o.id,o.name,o.type,o.city,o.contact FROM sessions s JOIN orgs o ON o.id=s.org_id WHERE s.token=? AND s.expires>?', [sha(token), Date.now()]))[0] ?? null;
export const endSession = (token = '') => q('DELETE FROM sessions WHERE token=?', [sha(token)]);
