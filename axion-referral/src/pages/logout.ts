import type { APIRoute } from 'astro';
import { endSession } from '../lib/auth';
export const POST: APIRoute = async ({ cookies, redirect }) => {
  await endSession(cookies.get('session')?.value); cookies.delete('session', { path: '/' }); return redirect('/');
};
