const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const cookie = (v, max, secure) => `kc=${v}; Path=/; Max-Age=${max}; HttpOnly; SameSite=Lax${secure}`;
const pinOf = () => process.env.APP_PIN?.trim();
export async function GET(req) {
  const u = new URL(req.url), pin = pinOf(), secure = u.protocol === 'https:' ? '; Secure' : '';
  if (u.searchParams.has('logout')) return new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': cookie('', 0, secure) } });
  const h = pin ? await hex('kostinaja:' + pin) : '';
  const authed = !!pin && (req.headers.get('cookie') || '').split(/;\s*/).includes('kc=' + h);
  return Response.json({ needPin: !!pin, numeric: /^\d+$/.test(pin || ''), authed });
}
export async function POST(req) {
  const pin = pinOf(), secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  const form = (req.headers.get('content-type') || '').includes('form');
  const b = form ? Object.fromEntries(await req.formData()) : await req.json().catch(() => ({}));
  const done = (ok, body, status, set) => form
    ? new Response(null, { status: 303, headers: { Location: ok ? '/beranda' : '/masuk?error=1', ...(set && { 'Set-Cookie': set }) } })
    : Response.json(body, { status, headers: set ? { 'Set-Cookie': set } : {} });
  if (b.logout) return done(true, { ok: true }, 200, cookie('', 0, secure));
  if (!pin) return done(true, { ok: true }, 200);
  if (String(b.pin ?? '').trim() !== pin) { await new Promise(r => setTimeout(r, 600)); return done(false, { error: 'PIN salah, coba lagi ya' }, 401); }
  return done(true, { ok: true }, 200, cookie(await hex('kostinaja:' + pin), 2592000, secure));
}
