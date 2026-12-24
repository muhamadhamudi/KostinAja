'use client';
import { useState } from 'react';
import { useData } from '@/lib/useData';
import { Chip, Skel, rp, Ms } from '@/components/ui';
export default function Denah() {
  const { data, busy, send } = useData();
  const [sel, setSel] = useState(null), [room, setRoom] = useState({ number: '', rent: '' }), [t, setT] = useState({ number: '', name: '', phone: '62', due: 5 });
  if (!data) return <Skel />;
  const act = r => r.tenants.find(x => x.active), open = data.invoices.filter(i => ['ISSUED', 'PARTIAL'].includes(i.status));
  const state = r => { const x = act(r); return !x ? 'empty' : open.some(i => i.tenant_id === x.id) ? 'late' : data.complaints.some(c => c.room_id === r.id && c.status !== 'SELESAI') ? 'warn' : data.meters.some(m => m.room_id === r.id) ? 'ok' : 'meter'; };
  const r = data.rooms.find(x => x.id === sel), tn = r && act(r);
  const fld = (st, set, names) => Object.keys(names).map(k => <label key={k} className="field">{names[k]}<input value={st[k]} onChange={e => set({ ...st, [k]: e.target.value })} /></label>);
  return <>
    <h1>Denah Kos</h1>
    <div className="rooms">{data.rooms.map(x => <button key={x.id} className={`tile ${state(x)} ${sel === x.id ? 'sel' : ''}`} onClick={() => setSel(x.id)}><b>Kamar {x.number}</b><span>{act(x)?.name || 'Kosong'}</span><small>{rp(x.rent)}</small></button>)}</div>
    <div className="legend"><Chip c="mint">Aman</Chip><Chip c="peach">Belum lunas</Chip><Chip c="butter">Ada keluhan</Chip><Chip c="lilac">Meteran kosong</Chip></div>
    {r && <section className="card"><h2>Kamar {r.number}</h2>{tn ? <><p><b>{tn.name}</b> · {tn.phone} · jatuh tempo tanggal {tn.due_day}</p>
      <button className="btn alt" onClick={() => setT({ id: tn.id, number: r.number, name: tn.name, phone: tn.phone, due: tn.due_day })}><Ms n="edit" />Ubah</button>
      <button className="btn peach" onClick={() => confirm(`Yakin ${tn.name} keluar?`) && send('/api/data', { action: 'leave', id: tn.id })}>Keluar</button></> : <p className="muted">Kamar kosong. Tambah penghuni di bawah.</p>}</section>}
    <div className="two">
      <section className="card"><h2>Tambah kamar atau ubah sewa</h2>{fld(room, setRoom, { number: 'Nomor kamar', rent: 'Sewa per bulan' })}<button className="btn coral" disabled={busy} onClick={() => send('/api/data', { action: 'room', ...room })}>Simpan kamar</button></section>
      <section className="card"><h2>{t.id ? 'Ubah penghuni' : 'Tambah penghuni'}</h2>{fld(t, setT, { number: 'Nomor kamar', name: 'Nama (fiktif)', phone: 'HP (62...)', due: 'Tanggal jatuh tempo' })}<button className="btn coral" disabled={busy} onClick={() => send('/api/data', { action: t.id ? 'tenant_edit' : 'tenant', ...t })}>Simpan penghuni</button></section>
    </div>
    <button className="btn alt" disabled={busy} onClick={() => confirm('Kembalikan semua data demo?') && send('/api/data', { action: 'reset' })}>Reset data demo</button>
  </>;
}
