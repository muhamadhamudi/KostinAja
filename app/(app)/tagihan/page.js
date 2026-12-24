'use client';
import { useState } from 'react';
import { useData } from '@/lib/useData';
import { Chip, Skel, INV, rp, Ms } from '@/components/ui';
const F = [['ALL', 'Semua'], ['DRAFT', 'Draf'], ['ISSUED', 'Terbit'], ['PARTIAL', 'Sebagian'], ['PAID', 'Lunas']];
export default function Tagihan() {
  const { data, busy, send } = useData();
  const [f, setF] = useState('ALL'), [per, setPer] = useState('');
  if (!data) return <Skel />;
  const periods = [...new Set(data.invoices.map(i => i.period))].sort().reverse(), p = per || periods[0] || '';
  const all = data.invoices.filter(i => i.period === p && i.status !== 'VOID'), list = all.filter(i => f === 'ALL' || i.status === f);
  const tot = all.reduce((s, i) => s + i.total, 0), paid = all.reduce((s, i) => s + i.paid, 0), pct = tot ? Math.round(paid / tot * 100) : 0;
  return <>
    <div className="row"><h1>Tagihan {p}</h1><select className="sel" value={p} onChange={e => setPer(e.target.value)} aria-label="Bulan">{periods.map(x => <option key={x}>{x}</option>)}</select></div>
    <section className="card sumcard"><div className="ring" style={{ '--p': pct * 3.6 + 'deg' }}><b>{pct}%</b></div><div><small>Terkumpul</small><b className="big-n">{rp(paid)}</b><small>dari {rp(tot)}</small></div></section>
    <div className="filters">{F.map(([k, t]) => <button key={k} className={`chip btn-chip ${f === k ? 'butter on' : ''}`} onClick={() => setF(k)}>{t}</button>)}</div>
    {list.length === 0 && <p className="muted">Belum ada tagihan di filter ini.</p>}
    <div className="two">{list.map(i => <details key={i.id} className="card"><summary><span><b>{i.tenants.name}</b><small>{rp(i.paid)} / {rp(i.total)}</small></span><Chip c={INV[i.status][0]}>{INV[i.status][1]}</Chip></summary>
      <dl className="dl"><dt>Sewa</dt><dd>{rp(i.rent)}</dd><dt>Listrik</dt><dd>{rp(i.electricity)}</dd><dt>Denda</dt><dd>{rp(i.fine)}</dd><dt>Total</dt><dd>{rp(i.total)}</dd><dt>Sisa</dt><dd>{rp(i.total - i.paid)}</dd>{i.plan && <><dt>Cicilan</dt><dd>{i.plan}</dd></>}</dl>
      {i.status === 'DRAFT' && <form onSubmit={e => { e.preventDefault(); send('/api/data', { action: 'draft', id: i.id, ...Object.fromEntries(new FormData(e.target)) }); }}>
        <label className="field">Sewa<input name="rent" type="number" defaultValue={i.rent} /></label><label className="field">Listrik<input name="electricity" type="number" defaultValue={i.electricity} /></label><button className="btn coral" disabled={busy}><Ms n="edit" />Ubah draf</button></form>}</details>)}</div>
  </>;
}
