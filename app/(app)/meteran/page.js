'use client';
import { useState } from 'react';
import { useData } from '@/lib/useData';
import { toast } from '@/lib/toast';
import { Chip, Skel, rp, Ms } from '@/components/ui';
import { RATE } from '@/lib/billing';
export default function Meteran() {
  const { data, busy, send } = useData();
  const [period, setPeriod] = useState('2026-12'), [v, setV] = useState({});
  if (!data) return <Skel />;
  const rooms = data.rooms.filter(r => r.tenants.some(t => t.active)), rd = r => data.meters.find(m => m.room_id === r.id && m.period === period);
  const val = (r, k) => v[r.id]?.[k] ?? (k === 'start' ? rd(r)?.start_kwh : rd(r)?.end_kwh) ?? '';
  const sorted = [...rooms].sort((a, b) => !!rd(a) - !!rd(b));
  const save = async r => { const x = await send('/api/data', { action: 'meter', room: r.id, period, start: val(r, 'start'), end: val(r, 'end') }); if (x && !x.error) toast(`Meteran kamar ${r.number} tersimpan.`); };
  return <>
    <div className="row"><h1>Catat Meteran</h1><input className="sel" value={period} onChange={e => setPeriod(e.target.value)} aria-label="Bulan (YYYY-MM)" /></div>
    <div className="two">{sorted.map(r => { const s = +val(r, 'start'), e = +val(r, 'end'), use = e - s, bad = val(r, 'end') !== '' && use < 0;
      return <section key={r.id} className="card"><div className="row"><b>Kamar {r.number}</b>{!rd(r) && <Chip c="lilac">Belum diisi</Chip>}</div>
        <div className="pair"><label className="field">kWh awal<input type="number" value={val(r, 'start')} onChange={x => setV({ ...v, [r.id]: { ...v[r.id], start: x.target.value } })} /></label>
          <label className="field">kWh akhir<input type="number" value={val(r, 'end')} onChange={x => setV({ ...v, [r.id]: { ...v[r.id], end: x.target.value } })} /></label></div>
        {bad ? <p className="err" role="alert"><Ms n="error" /> Angka akhir tidak boleh lebih kecil.</p> : val(r, 'end') !== '' && <p className="muted">Pemakaian {use} kWh, listrik {rp(use * RATE)}</p>}
        <button className="btn coral" disabled={busy || bad || val(r, 'start') === '' || val(r, 'end') === ''} onClick={() => save(r)}>Simpan</button></section>; })}</div>
  </>;
}
