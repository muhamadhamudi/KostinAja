'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useData } from '@/lib/useData';
import { confetti } from '@/lib/confetti';
import { toast } from '@/lib/toast';
import { Ms, Chip } from '@/components/ui';
import KocinVideo from '@/components/KocinVideo';
import Jawaban from '@/components/Jawaban';
const sug = [['Siapkan tagihan', 'Siapkan tagihan 2026-12, cocokkan mutasi, dan ingatkan yang belum lunas.'], ['Cek meteran', 'Cek meteran yang belum diisi bulan ini.'], ['Hitung denda', 'Usulkan denda untuk yang lewat jatuh tempo.'], ['Cocokkan mutasi', 'Cocokkan mutasi dengan tagihan yang terbit.'], ['Siapa menunggak?', 'Siapa yang menunggak paling lama dan berapa totalnya?'], ['Ringkasan bulan ini', 'Rangkum kondisi keuangan bulan 2026-11.'], ['Pengumuman', 'Buat pesan pengumuman ke semua penghuni: air mati hari Sabtu pukul 09.00 sampai 12.00.'], ['Catat keluhan', 'Catat keluhan kamar 04: kipas angin rusak.'], ['Ubah sewa', 'Usulkan sewa kamar 12 menjadi 950000.']];
const TOOL = { get_billing_status: 'Memeriksa tagihan', create_invoice_drafts: 'Membuat draf tagihan', match_payments: 'Mencocokkan mutasi', propose_reminders: 'Menyusun pengingat', propose_fines: 'Menghitung denda', propose_installments: 'Menyusun cicilan', get_complaints: 'Membaca keluhan', query_data: 'Membaca data', get_summary: 'Merangkum keuangan', propose_message: 'Menyusun pesan', propose_complaint: 'Menyiapkan catatan keluhan', propose_complaint_status: 'Menyiapkan perubahan status', propose_rent_change: 'Menyiapkan perubahan sewa', ask_owner: 'Menyiapkan pertanyaan' };
export default function Agen() {
  const { data, busy, send, reload } = useData();
  const [prompt, setPrompt] = useState(sug[0][1]);
  useEffect(() => { if (!busy) return; const t = setInterval(reload, 1500); return () => clearInterval(t); }, [busy, reload]);
  const run = async () => { const r = await send('/api/run', { prompt }); if (r && !r.error) { confetti(); toast('Beres! Kocin sudah selesai.'); } };
  const run0 = data?.run, logs = data?.logs.filter(l => l.run_id === run0?.id) || [], pending = data?.proposals.filter(p => p.status === 'PENDING').length || 0;
  const failed = !busy && run0?.status === 'FAILED', live = busy && run0?.status === 'RUNNING';
  const pose = busy ? 'notify' : run0?.status === 'DONE' ? 'party' : 'wave';
  return <>
    <h1>Perintah Kocin</h1><p className="muted">Kocin tidak jalan sebelum kamu setuju. Tulis perintah bebas atau pilih contoh.</p>
    <div className="agen"><div className="agent-grid">
      <section className={`card stagecard ${busy ? 'working' : ''}`}>{busy && <span className="packet"><Ms n="mail" /></span>}
        <div className="rings"><div className="stage"><KocinVideo name={busy ? 'kerja' : run0?.status === 'DONE' ? 'selesai' : 'tunggu'} poster={pose} /></div></div>
        <b>{busy ? 'Kocin sedang mengerjakan' : run0?.status === 'DONE' ? 'Perintah selesai' : 'Menunggu perintah'}</b>{busy && <span className="dots"><i /><i /><i /></span>}</section>
      <section className="card"><label className="field" htmlFor="instruksi">Instruksi</label>
        <textarea id="instruksi" rows="4" value={prompt} onChange={e => setPrompt(e.target.value)} disabled={busy} maxLength={500} />
        <div className="filters">{sug.map(([t, p]) => <button key={t} className="chip lilac btn-chip" disabled={busy} onClick={() => setPrompt(p)}>{t}</button>)}</div>
        <button className="btn coral" disabled={busy || !prompt.trim()} onClick={run}><Ms n="send" />{busy ? 'Kocin lagi kerja…' : 'Kirim ke Kocin'}</button></section>
    </div>
    {busy && <section className="card" aria-live="polite"><h2>Rencana Kocin</h2>
      <ul className="tl">{live && logs.map(l => <li key={l.id}><Ms n="check_circle" /><span>{TOOL[l.tool] || l.tool}</span><Chip c="mint">Selesai</Chip></li>)}
        <li><Ms n="pending" /><span>{live && logs.length ? 'Berpikir langkah berikutnya' : 'Membaca perintah'}</span><Chip c="lilac">Berjalan <span className="dots inline"><i /><i /><i /></span></Chip></li></ul></section>}
    {failed && <section className="card retry" role="alert"><h2><Ms n="error" /> Kocin belum bisa menyelesaikan ini</h2><p>{run0.summary}</p><button className="btn coral" onClick={run}><Ms n="refresh" />Coba lagi</button></section>}
    {!busy && !failed && run0 && <section className="card"><h2>Kata Kocin</h2><Jawaban text={run0.summary} />
      {logs.length > 0 && <h3>Langkah yang dijalankan</h3>}
      {logs.map(l => <details key={l.id}><summary><Ms n="check_circle" /> {TOOL[l.tool] || l.tool} <Chip c="mint">Selesai</Chip></summary><pre className="mono">{JSON.stringify({ input: l.input, output: l.output }, null, 2)}</pre></details>)}
      {pending > 0 && <Link href="/setuju" className="btn coral">Lihat {pending} usulan</Link>}</section>}
  </div></>;
}
