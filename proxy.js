import { NextResponse } from 'next/server';
const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
export async function proxy(req) {
  const pin = process.env.APP_PIN?.trim();
  const { pathname, searchParams } = req.nextUrl;
  const open = pathname === '/' || pathname === '/masuk' || pathname === '/api/login' || (pathname === '/api/status' && !searchParams.has('ai'));
  if (!pin || open) return;
  if (req.cookies.get('kc')?.value === await hex('kostinaja:' + pin)) return;
  if (pathname.startsWith('/api/')) return Response.json({ error: 'Perlu masuk dulu' }, { status: 401 });
  const url = req.nextUrl.clone(); url.pathname = '/masuk'; url.search = '';
  return NextResponse.redirect(url);
}
export const config = { matcher: ['/((?!_next/|favicon.ico|kocin/).*)'] };
