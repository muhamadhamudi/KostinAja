'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useData } from '@/lib/useData';
import { rp, Chip, Skel, INV, Ms } from '@/components/ui';
function CountUp({ to, fmt = n => n }) {
  const [v, setV] = useState(0);
  useEffect(() => { let f, t0; const run = t => { t0 ??= t; const p = Math.min((t - t0) / 900, 1); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) f = requestAnimationFrame(run); }; f = requestAnimationFrame(run); return () => cancelAnimationFrame(f); }, [to]);
  return fmt(v);
}
export default function Beranda() {
  const { data, error } = useData();
  if (!data) return <>{error && <p className="err">{error}</p>}<Skel /></>;
  const act = r => r.tenants.find(t => t.active), open = data.invoices.filter(i => ['ISSUED', 'PARTIAL'].includes(i.status));
  const pending = data.proposals.filter(p => p.status === 'PENDING').length, comp = data.complaints.filter(c => c.status !== 'SELESAI');
  const occ = data.rooms.filter(act).length, noMeter = id => !data.meters.some(m => m.room_id === id);
  const tile = r => { const t = act(r); if (!t) return ['empty', 'Kosong']; if (open.some(i => i.tenant_id === t.id)) return ['late', 'Belum lunas']; if (comp.some(c => c.room_id === r.id)) return ['warn', 'Ada keluhan']; return ['ok', 'Aman']; };
  return <>
    <h1>Halo, Bu Rina! Selamat pagi 👋</h1><p className="muted">Kos Salemba Indah (fiktif) · {occ} dari {data.rooms.length} kamar terisi</p>
    <div className="grid-stats">
      <div className="card mint"><small>Okupansi seru!</small><b className="big-n"><CountUp to={Math.round(occ / Math.max(data.rooms.length, 1) * 100)} fmt={n => n + '%'} /></b><small>{occ} / {data.rooms.length} kamar terisi</small></div>
      <div className="card sky"><small>Terkumpul</small><b className="big-n"><CountUp to={data.invoices.reduce((s, i) => s + i.paid, 0)} fmt={rp} /></b><small>dari semua tagihan</small></div>
      <div className="card butter"><small>Perlu persetujuan</small><b className="big-n"><CountUp to={pending} /> usulan</b><small><Link href="/setuju">Buka Kotak Setuju</Link></small></div>
      <div className="card peach"><small>Belum bayar</small><b className="big-n"><CountUp to={open.length} /> tagihan</b><small>{comp.length} keluhan terbuka</small></div>
    </div>
    <div className="two">
      <section className="card"><h2>Denah Kamar</h2><div className="rooms">{data.rooms.map(r => { const [c, l] = tile(r); return <Link href="/denah" key={r.id} className={`tile ${c}`}><b>Kamar {r.number}</b><span>{act(r)?.name || 'Kosong'}</span><small>{l}{act(r) && noMeter(r.id) ? ' · meteran kosong' : ''}</small></Link>; })}</div>
        <div className="legend"><Chip c="mint">Aman</Chip><Chip c="peach">Belum lunas</Chip><Chip c="butter">Ada keluhan</Chip></div></section>
      <section className="card"><h2>Tagihan perlu perhatian</h2>{open.length === 0 && <p className="muted">Semua lunas. Aman!</p>}
        {open.slice(0, 4).map(i => <div key={i.id} className="rowcard"><span className="av">{i.tenants.name[0]}</span><div><b>{i.tenants.name}</b><small>Sisa {rp(i.total - i.paid)}</small></div><Chip c={INV[i.status][0]}>{INV[i.status][1]}</Chip></div>)}</section>
    </div>
    <div className="two">
      <section className="card lilac"><h2>Kocin lagi mengerjakan apa?</h2><p>Kasih perintah, Kocin yang kerja.</p><Link href="/agen" className="btn coral"><Ms n="rocket_launch" />Perintah Kocin</Link></section>
      <section className="card"><h2>Keluhan terbaru</h2>{comp.length === 0 && <p className="muted">Belum ada keluhan.</p>}{comp.slice(0, 3).map(c => <p key={c.id}>Kamar {c.rooms.number}: “{c.body}” <Chip c={c.status === 'BARU' ? 'butter' : 'sky'}>{c.status === 'BARU' ? 'Baru' : 'Diproses'}</Chip></p>)}</section>
    </div>
  </>;
}
