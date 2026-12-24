'use client';
import { useState } from 'react';
import { Ms } from '@/components/ui';
export default function Status() {
  const [r, setR] = useState(null), [busy, setBusy] = useState(false);
  const check = async () => { setBusy(true); setR(await fetch('/api/status?ai=1').then(x => x.json()).catch(() => ({ server: 'Tidak merespons' }))); setBusy(false); };
  const cards = [['pengaturan', 'Pengaturan'], ['database', 'Database'], ['gemma', 'Gemma']];
  return <><h1>Cek Sambungan</h1>
    <div className="three">{cards.map(([k, t]) => { const v = r?.[k]; const s = !v ? 'grey' : v === 'OK' ? 'ok' : 'bad'; return <section key={k} className="card"><div className="row"><b>{t}</b><span className={`light ${s}`} aria-label={s} /></div><p className="muted">{v || 'Belum dicek'}</p></section>; })}</div>
    <button className="btn coral" disabled={busy} onClick={check}><Ms n="wifi_tethering" />{busy ? 'Memeriksa…' : 'Periksa database dan Gemma'}</button></>;
}
