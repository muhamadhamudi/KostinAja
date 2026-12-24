'use client';
import { useState } from 'react';
import { useData } from '@/lib/useData';
import { toast } from '@/lib/toast';
import { Chip, Skel, rp, Ms } from '@/components/ui';
export default function Mutasi() {
  const { data, busy, send } = useData();
  const [csv, setCsv] = useState(''), [file, setFile] = useState('');
  if (!data) return <Skel />;
  const pick = f => { if (!f) return; setFile(f.name); f.text().then(setCsv); };
  const add = async () => { const r = await send('/api/data', { action: 'csv', csv }); if (r && !r.error) { toast('Mutasi ditambahkan.'); setCsv(''); setFile(''); } };
  return <>
    <h1>Mutasi</h1><p className="muted">Format: tanggal,pengirim,nominal,keterangan</p>
    <section className="card"><label className="drop"><Ms n="upload_file" /><b>{file || 'Pilih berkas CSV atau tempel isinya'}</b><input type="file" accept=".csv,text/csv" onChange={e => pick(e.target.files[0])} /></label>
      <label className="field">Atau tempel di sini<textarea rows="3" value={csv} onChange={e => setCsv(e.target.value)} placeholder="2026-12-10,EKA FIKTIF,990000,sewa" /></label>
      <button className="btn coral" disabled={busy || !csv.trim()} onClick={add}>Tambah mutasi</button></section>
    <div className="two">{data.mutations.map(m => <div key={m.id} className="card rowcard"><div><b>{m.sender}</b><small>{m.date}</small></div><b>{rp(m.amount)}</b><Chip c={m.used ? 'mint' : 'butter'}>{m.used ? 'Dipakai' : 'Belum dipakai'}</Chip></div>)}</div>
  </>;
}
