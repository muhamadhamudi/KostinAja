'use client';
import { useEffect, useRef, useState } from 'react';
import { Ms } from './ui';
export default function MasukForm({ serverError = '' }) {
  const [pin, setPin] = useState(''), [show, setShow] = useState(true), [err, setErr] = useState(serverError), [busy, setBusy] = useState(false), [shake, setShake] = useState(false), [info, setInfo] = useState({ numeric: true });
  const ref = useRef(null);
  useEffect(() => {
    fetch('/api/login').then(r => r.json()).then(d => { if (!d.needPin || d.authed) location.replace('/beranda'); else setInfo(d); }).catch(() => {});
    if (matchMedia('(hover: hover)').matches) ref.current?.focus();
  }, []);
  const submit = async e => {
    e.preventDefault();
    if (!pin.trim() || busy) return;
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pin }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { location.assign('/beranda'); return; }
      setErr(j.error || 'Gagal masuk, coba lagi'); setPin(''); setShake(true); setTimeout(() => setShake(false), 450);
    } catch { setErr('Server tidak merespons. Cek internet lalu coba lagi.'); }
    setBusy(false);
  };
  const latest = useRef({}); latest.current = submit;
  useEffect(() => {
    const k = e => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'Enter') { e.preventDefault(); latest.current(e); }
      else if (/^\d$/.test(e.key) && e.target.tagName !== 'BUTTON') setPin(p => (p + e.key).slice(0, 32));
      else if (e.key === 'Backspace') setPin(p => p.slice(0, -1));
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, []);
  const add = d => { setErr(''); setPin(p => (p + d).slice(0, 32)); };
  const hint = process.env.NEXT_PUBLIC_DEMO_PIN_HINT;
  return <div className="login"><form className="card login-card" method="post" action="/api/login" onSubmit={submit}>
    <img src="/kocin/wave.jpg" alt="Kocin melambai" className="login-img" />
    <h1>Selamat datang!</h1><p className="muted">Masukkan PIN untuk masuk ke KostinAja</p>
    <div className={`pinfield ${shake ? 'shake' : ''}`}><input ref={ref} name="pin" type={show ? 'text' : 'password'} inputMode={info.numeric ? 'numeric' : 'text'} autoComplete="off" autoCapitalize="off" spellCheck="false" value={pin} placeholder="PIN" aria-label="PIN" onChange={e => { setErr(''); setPin(e.target.value.slice(0, 32)); }} />
      <button type="button" className="icon js-only" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan PIN' : 'Tampilkan PIN'}><Ms n={show ? 'visibility' : 'visibility_off'} /></button></div>
    <p className="err" role="alert">{err && <><Ms n="error" /> {err}</>}</p>
    {info.numeric && <div className="keys js-only">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => <button type="button" key={d} onClick={() => add(String(d))}>{d}</button>)}
      <button type="button" onClick={() => setPin(p => p.slice(0, -1))} aria-label="Hapus satu angka"><Ms n="backspace" /></button><button type="button" onClick={() => add('0')}>0</button><button type="button" className="clr" onClick={() => setPin('')}>Hapus</button></div>}
    <button type="submit" className="btn coral wide" disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
    {hint && <p className="hint"><Ms n="key" /> {hint}</p>}
    <small className="muted">Demo memakai data fiktif</small>
  </form></div>;
}
