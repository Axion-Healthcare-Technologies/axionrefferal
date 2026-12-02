import type { APIRoute } from 'astro';
import { COOKIE, destroySession } from '../lib/auth';
export const POST: APIRoute = ({ cookies, redirect }) => {
  const t = cookies.get(COOKIE)?.value;
  if (t) destroySession(t);
  cookies.delete(COOKIE, { path: '/' });
  return redirect('/login');
};
