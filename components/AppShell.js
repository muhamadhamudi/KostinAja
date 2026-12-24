'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Ms } from './ui';
const items = [['/beranda', 'home', 'Beranda'], ['/agen', 'pets', 'Perintah Kocin'], ['/setuju', 'fact_check', 'Kotak Setuju'], ['/tagihan', 'payments', 'Tagihan'], ['/mutasi', 'account_balance', 'Mutasi'], ['/denah', 'grid_view', 'Denah Kos'], ['/meteran', 'electric_meter', 'Catat Meteran'], ['/keluhan', 'build', 'Pojok Keluhan'], ['/riwayat', 'history', 'Jejak Kocin'], ['/status', 'wifi_tethering', 'Cek Sambungan']];
export default function AppShell({ children }) {
  const path = usePathname(), acct = useRef(null), [n, setN] = useState(0);
  useEffect(() => { if (acct.current) acct.current.open = false; fetch('/api/data?pending=1').then(r => r.json()).then(d => setN(d.pending || 0)).catch(() => {}); }, [path]);
  useEffect(() => {
    const c = e => { if (acct.current?.open && !acct.current.contains(e.target)) acct.current.open = false; };
    const k = e => { if (e.key === 'Escape' && acct.current) acct.current.open = false; };
    addEventListener('click', c); addEventListener('keydown', k);
    return () => { removeEventListener('click', c); removeEventListener('keydown', k); };
  }, []);
  const link = ([h, i, t], cls = '') => <Link key={h} href={h} title={t} aria-label={t} aria-current={path === h ? 'page' : undefined} className={`nav ${path === h ? 'on' : ''} ${cls}`}><Ms n={i} /><span>{t}</span>{h === '/setuju' && n > 0 && <b className="badge">{n}</b>}</Link>;
  return <div className="shell">
    <aside className="side">
      <Link href="/" className="logo"><img src="/kocin/wave.jpg" alt="" /><div><b>KostinAja</b><small>Urusan kos? Serahkan ke Kocin.</small></div></Link>
      <nav aria-label="Navigasi utama">{items.map(i => link(i))}</nav>
      <div className="side-card"><img src="/kocin/notify.jpg" alt="" /><b>Kocin siap bantu!</b><small>Siap terima instruksi</small></div>
    </aside>
    <div className="body">
      <header className="bar">
        <a href="#menu" className="icon menu-btn" aria-label="Buka menu"><Ms n="menu" /></a>
        <Link href="/" className="logo mini"><img src="/kocin/wave.jpg" alt="" /><b>KostinAja</b></Link>
        <span className="grow" />
        <Link href="/agen" className="btn coral hide-xs"><Ms n="auto_awesome" />Tanya Kocin</Link>
        <details className="acct" ref={acct}><summary className="who"><span className="av">BR</span><span className="who-t">Bu Rina (Pemilik)</span><Ms n="expand_more" /></summary>
          <div className="pop"><small>Masuk sebagai pemilik</small><a className="btn alt" href="/api/login?logout=1"><Ms n="logout" />Keluar</a></div></details>
      </header>
      <main key={path}>{children}</main>
    </div>
    <nav className="tabs" aria-label="Menu bawah">{items.slice(0, 4).map(i => link(i, 'tab'))}<a className="nav tab" href="#menu"><Ms n="apps" /><span>Menu</span></a></nav>
    <div id="menu" className="sheet-bg"><a href="#!" className="sheet-scrim" aria-label="Tutup menu" />
      <div className="sheet" role="dialog" aria-label="Menu"><div className="row"><b>Menu</b><a href="#!" className="icon" aria-label="Tutup"><Ms n="close" /></a></div><div className="grid-menu">{items.map(i => link(i))}</div></div></div>
  </div>;
}
