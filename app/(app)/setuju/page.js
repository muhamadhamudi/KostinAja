'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useData } from '@/lib/useData';
import { confetti } from '@/lib/confetti';
import { toast } from '@/lib/toast';
import { Ms, Chip, Skel, Stage, rp } from '@/components/ui';
const L = { ISSUE: ['Terbitkan tagihan', 'Draf', 'mint'], PAY: ['Catat pembayaran', 'Pembayaran', 'sky'], REMIND: ['Pengingat WhatsApp', 'Pengingat', 'peach'], ASK: ['Perlu keputusanmu', 'Pilih satu', 'butter'], FINE: ['Denda keterlambatan', 'Denda', 'peach'], PLAN: ['Rencana cicilan', 'Cicilan', 'lilac'], MSG: ['Pesan WhatsApp', 'Pesan', 'sky'], COMPLAINT: ['Catat keluhan', 'Keluhan', 'butter'], CSTATUS: ['Ubah status keluhan', 'Keluhan', 'butter'], RENT: ['Ubah sewa kamar', 'Sewa', 'lilac'] };
export default function Setuju() {
  const { data, busy, send } = useData();
  const [pick, setPick] = useState({}), [amt, setAmt] = useState({}), [msg, setMsg] = useState({});
  if (!data) return <Skel />;
  const inv = id => data.invoices.find(i => i.id === id), pend = data.proposals.filter(p => p.status === 'PENDING');
  const text = i => `Halo ${i.tenants.name}, sisa tagihan kos ${i.period} ${rp(i.total - i.paid)}. ${i.plan || ''} Terima kasih!`;
  const decide = async (p, approve) => { const r = await send('/api/decide', { id: p.id, approve, invoice: pick[p.id], amount: amt[p.id] ? +amt[p.id] : p.amount }); if (r && !r.error) { if (approve) { confetti(); toast('Beres! Kocin langsung jalan.'); } else toast('Usulan ditolak.'); } };
  const tenantOf = id => data.rooms.flatMap(r => r.tenants).find(t => t.id === id);
  const reminders = data.proposals.filter(p => ['REMIND', 'MSG'].includes(p.type) && p.status === 'EXECUTED');
  return <>
    <h1>{pend.length ? 'Usulan menunggu persetujuan!' : 'Kotak Setuju'}</h1><p className="muted">Kocin tidak jalan sebelum kamu setuju.</p>
    {pend.length === 0 && <section className="card empty-card"><Stage src="sleep" alt="Kocin tidur" /><h2>Semua beres. Tidak ada usulan.</h2><p className="muted">Kocin istirahat dulu sambil menunggu perintah baru.</p><Link href="/agen" className="btn coral"><Ms n="pets" />Beri Perintah Kocin</Link></section>}
    <div className="two">{pend.map(p => { const [t, c, col] = L[p.type]; return <article key={p.id} className="card prop"><div className="row"><b>{t}</b><Chip c={col}>{c}</Chip></div><p>{p.reason}</p>
      {p.type === 'ASK' && p.mutation_id && <label className="field">Pilih tagihan<select value={pick[p.id] || ''} onChange={e => setPick({ ...pick, [p.id]: +e.target.value })}><option value="">Pilih satu</option>{data.invoices.filter(i => ['ISSUED', 'PARTIAL'].includes(i.status)).map(i => <option key={i.id} value={i.id}>{i.tenants.name}, {i.period}, sisa {rp(i.total - i.paid)}</option>)}</select></label>}
      {['FINE', 'PLAN'].includes(p.type) && <label className="field">Nominal (Rp)<input type="number" min="1" value={amt[p.id] ?? p.amount} onChange={e => setAmt({ ...amt, [p.id]: e.target.value })} /></label>}
      <div className="row-btn"><button className="btn coral" disabled={busy || (p.type === 'ASK' && p.mutation_id && !pick[p.id])} onClick={() => decide(p, true)}>{p.type === 'ASK' ? 'Catat' : 'Setujui'}</button><button className="btn peach" disabled={busy} onClick={() => decide(p, false)}>Tolak</button></div></article>; })}</div>
    {reminders.length > 0 && <><h2>Pengingat siap kirim</h2><div className="two">{reminders.map(p => { const tn = p.type === 'MSG' ? tenantOf(p.payload?.tenant_id) : null, i = p.type === 'REMIND' ? inv(p.invoice_id) : null, who = tn ? tn.name : i?.tenants.name, phone = tn ? tn.phone : i?.tenants.phone, t = msg[p.id] ?? (tn ? p.payload.text : text(i)); if (!who) return null; return <article key={p.id} className="card"><label className="field">Pesan untuk {who}<textarea rows="3" value={t} onChange={e => setMsg({ ...msg, [p.id]: e.target.value })} /></label><a className="btn mint" href={`https://wa.me/${phone}?text=${encodeURIComponent(t)}`} target="_blank" rel="noreferrer"><Ms n="chat" />Buka WhatsApp</a></article>; })}</div></>}
  </>;
}
