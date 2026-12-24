'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Ms } from './ui';
const links = [['#masalah', 'Masalah'], ['#fitur', 'Fitur'], ['#cara', 'Cara Kerja'], ['#preview', 'Preview'], ['#faq', 'FAQ']];
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false), [pct, setPct] = useState(0), box = useRef(null);
  const close = () => { if (box.current) box.current.checked = false; };
  useEffect(() => {
    const on = () => { setScrolled(scrollY > 8); const h = document.documentElement.scrollHeight - innerHeight; setPct(h > 0 ? scrollY / h * 100 : 0); };
    const esc = e => e.key === 'Escape' && close();
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('keydown', esc);
    return () => { removeEventListener('scroll', on); removeEventListener('keydown', esc); };
  }, []);
  return <header className={`top ${scrolled ? 'scrolled' : ''}`}>
    <input ref={box} id="mt" type="checkbox" className="mtoggle" aria-label="Buka atau tutup menu" />
    <div className="progress" style={{ width: pct + '%' }} />
    <div className="top-in">
      <Link href="/" className="logo"><img src="/kocin/wave.jpg" alt="" /><b>KostinAja</b></Link>
      <nav aria-label="Navigasi utama">{links.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</nav>
      <div className="actions"><Link href="/masuk" className="btn alt hide-sm">Masuk</Link><Link href="/masuk" className="btn coral"><Ms n="rocket_launch" />Coba demo</Link>
        <label htmlFor="mt" className="icon burger" aria-label="Menu"><span /><span /><span /></label></div>
    </div>
    <div className="mnav">{links.map(([h, t]) => <a key={h} href={h} onClick={close}>{t}</a>)}<Link href="/masuk" className="btn alt">Masuk</Link></div>
  </header>;
}
