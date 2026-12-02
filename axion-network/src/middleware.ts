import { defineMiddleware } from 'astro:middleware';
import { db } from './lib/db';
import { COOKIE, getUser } from './lib/auth';

export const onRequest = defineMiddleware(async (ctx, next) => {
  const p = ctx.url.pathname;
  if (p.startsWith('/_astro') || p.includes('.')) return next();
  const hasUsers = !!db.prepare('SELECT 1 FROM users LIMIT 1').get();
  if (!hasUsers && p !== '/setup') return ctx.redirect('/setup');
  if (hasUsers && p === '/setup') return ctx.redirect('/login');
  const token = ctx.cookies.get(COOKIE)?.value;
  ctx.locals.user = token ? getUser(token) : null;
  if (p.startsWith('/app') && !ctx.locals.user) return ctx.redirect('/login');
  if (p.startsWith('/app/admin') && ctx.locals.user?.role !== 'admin') return ctx.redirect('/app');
  return next();
});
