import { db, must } from '@/lib/db';
export async function POST(req) {
  try {
    const { id, approve, invoice, amount } = await req.json();
    if (approve) await must(db().rpc('approve_proposal', { p_id: id, p_invoice: invoice || null, p_amount: amount ?? null }));
    else await must(db().from('proposals').update({ status: 'REJECTED' }).eq('id', id).eq('status', 'PENDING'));
    if (approve && process.env.DISCORD_WEBHOOK_URL) await fetch(process.env.DISCORD_WEBHOOK_URL, { method: 'POST',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: `KostinAja: usulan #${id} disetujui pemilik` }) }).catch(() => {});
    return Response.json({ ok: true });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}
