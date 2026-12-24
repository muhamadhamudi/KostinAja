import { db, must } from '@/lib/db';
import { runAgent } from '@/lib/agent';
export const maxDuration = 300;
export async function POST(req) {
  let id;
  try {
    const { prompt } = await req.json();
    if (!prompt?.trim() || prompt.length > 500) throw new Error('Isi instruksi, maksimal 500 karakter');
    const since = new Date(Date.now() - 60000).toISOString();
    const recent = await must(db().from('agent_runs').select('id').gte('created_at', since));
    if (recent.length >= 5) throw new Error('Terlalu sering. Tunggu 1 menit.');
    id = (await must(db().from('agent_runs').insert({ prompt }).select().single())).id;
    if (process.env.AGENT_URL) {
      const t0 = Date.now();
      try {
        const r = await fetch(`${process.env.AGENT_URL.replace(/\/+$/, '')}/run`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.AGENT_SECRET}` }, body: JSON.stringify({ runId: id, prompt }), signal: AbortSignal.timeout(+process.env.AGENT_TIMEOUT_MS || 240000) });
        if (r.ok) return Response.json({ ok: true });
        throw new Error((await r.json().catch(() => ({}))).error || `Agen VPS gagal (${r.status})`);
      } catch (e) {
        if (Date.now() - t0 > 90000) throw e; // sudah lama berjalan: jangan ulang
      }
    }
    await runAgent(id, prompt);
    return Response.json({ ok: true });
  } catch (e) {
    if (id) await db().from('agent_runs').update({ status: 'FAILED', summary: e.message }).eq('id', id);
    return Response.json({ error: e.message }, { status: 400 });
  }
}
