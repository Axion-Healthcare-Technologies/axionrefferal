import { defineMiddleware } from 'astro:middleware';
import { getOrg } from './lib/auth';
export const onRequest = defineMiddleware(async (c, next) => {
  // Block form posts from other websites, using the host the visitor actually requested
  if (!['GET', 'HEAD', 'OPTIONS'].includes(c.request.method)) {
    const h = c.request.headers, origin = h.get('origin') ?? '';
    const host = h.get('x-forwarded-host') ?? h.get('host');
    if (!URL.canParse(origin) || new URL(origin).host !== host) return new Response('Blocked: form origin does not match this site', { status: 403 });
  }
  c.locals.org = await getOrg(c.cookies.get('session')?.value);
  if (!c.locals.org && !['/', '/auth'].includes(c.url.pathname)) return c.redirect('/auth');
  return next();
});
