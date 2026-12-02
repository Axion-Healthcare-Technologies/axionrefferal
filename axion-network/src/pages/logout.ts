import type { APIRoute } from 'astro';
import { COOKIE, destroySession } from '../lib/auth';
export const POST: APIRoute = async ({ cookies, redirect }) => {
  const t = cookies.get(COOKIE)?.value;
  if (t) await destroySession(t);
  cookies.delete(COOKIE, { path: '/' });
  return redirect('/login');
};
