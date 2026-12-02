import { defineMiddleware } from 'astro:middleware';
import { one } from './lib/db';
import { COOKIE, getUser } from './lib/auth';

let initialised = false; // once an account exists, skip the check

// CSRF guard: compares host only, because behind Vercel's proxy the protocol Astro sees can differ from the browser's.
function sameSite(req: Request) {
  const h = req.headers, host = (h.get('x-forwarded-host') ?? h.get('host') ?? '').split(',')[0].trim();
  if (h.get('sec-fetch-site') === 'same-origin') return true;
  try { return new URL(h.get('origin') ?? '').host === host; } catch { return false; }
}

export const onRequest = defineMiddleware(async (ctx, next) => {
  const p = ctx.url.pathname;
  if (p.startsWith('/_astro') || p.includes('.')) return next();
  if (ctx.request.method === 'POST' && !sameSite(ctx.request)) return new Response('Cross-site POST form submissions are forbidden', { status: 403 });
  if (!initialised) initialised = !!(await one('SELECT 1 AS x FROM users LIMIT 1'));
  if (!initialised && p !== '/setup') return ctx.redirect('/setup');
  if (initialised && p === '/setup') return ctx.redirect('/login');
  const token = ctx.cookies.get(COOKIE)?.value;
  ctx.locals.user = token ? await getUser(token) : null;
  if (p.startsWith('/app') && !ctx.locals.user) return ctx.redirect('/login');
  if (p.startsWith('/app/admin') && ctx.locals.user?.role !== 'admin') return ctx.redirect('/app');
  return next();
});
