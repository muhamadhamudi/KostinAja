'use client';
import { useData } from '@/lib/useData';
import { Chip, Skel, Stage } from '@/components/ui';
const C = [['BARU', 'Baru', 'butter'], ['DIPROSES', 'Diproses', 'sky'], ['SELESAI', 'Selesai', 'mint']];
export default function Keluhan() {
  const { data, busy, send } = useData();
  if (!data) return <Skel />;
  return <>
    <h1>Pojok Keluhan</h1>
    <div className="kan">{C.map(([k, t, c]) => <section key={k} className="col"><h2><Chip c={c}>{t}</Chip></h2>
      {data.complaints.filter(x => x.status === k).map(x => <article key={x.id} className="card"><b>Kamar {x.rooms.number}</b><p>{x.body}</p>
        <div className="filters">{C.filter(y => y[0] !== k).map(([k2, t2]) => <button key={k2} className="chip btn-chip lilac" disabled={busy} onClick={() => send('/api/data', { action: 'complaint_status', id: x.id, status: k2 })}>Pindah ke {t2}</button>)}</div></article>)}</section>)}</div>
    {data.complaints.length === 0 && <div className="card empty-card"><Stage src="sleep" alt="Kocin tidur" /><p>Belum ada keluhan. Aman!</p></div>}
    <section className="card"><h2>Catat keluhan</h2><form className="pair" onSubmit={e => { e.preventDefault(); send('/api/data', { action: 'complaint', ...Object.fromEntries(new FormData(e.target)) }); e.target.reset(); }}>
      <label className="field">Nomor kamar<input name="number" required /></label><label className="field">Keluhan<input name="body" required maxLength="300" /></label><button className="btn coral" disabled={busy}>Catat keluhan</button></form></section>
  </>;
}
