// Layanan agen Kocin yang berjalan di VPS. Dipanggil oleh aplikasi (Vercel) lewat POST /run.
import http from 'node:http';
import { runAgent } from '../lib/agent.js';
import { db } from '../lib/db.js';

const PORT = +process.env.PORT || 8787, SECRET = process.env.AGENT_SECRET, MAX = +process.env.AGENT_MAX_PARALLEL || 2;
if (!SECRET || SECRET.length < 16) { console.error('AGENT_SECRET belum diisi atau terlalu pendek (minimal 16 karakter)'); process.exit(1); }
let busy = 0;
const send = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };

http.createServer(async (req, res) => {
  if (req.url === '/health') return send(res, 200, { ok: true, sibuk: busy });
  if (req.method !== 'POST' || req.url !== '/run') return send(res, 404, { error: 'tidak ada' });
  if (req.headers.authorization !== `Bearer ${SECRET}`) return send(res, 401, { error: 'tidak diizinkan' });
  if (busy >= MAX) return send(res, 429, { error: 'Agen VPS sedang penuh' });
  let raw = '';
  for await (const c of req) { raw += c; if (raw.length > 10000) return send(res, 413, { error: 'terlalu besar' }); }
  busy++;
  let runId;
  try {
    const b = JSON.parse(raw); runId = b.runId;
    if (!runId || !b.prompt) throw new Error('data kurang');
    await runAgent(runId, String(b.prompt).slice(0, 500));
    send(res, 200, { ok: true });
  } catch (e) {
    console.error('Gagal:', e.message);
    if (runId) await db().from('agent_runs').update({ status: 'FAILED', summary: e.message }).eq('id', runId).then(() => {}, () => {});
    send(res, 500, { error: e.message });
  } finally { busy--; }
}).listen(PORT, '127.0.0.1', () => console.log(`Agen Kocin aktif di 127.0.0.1:${PORT}`));
