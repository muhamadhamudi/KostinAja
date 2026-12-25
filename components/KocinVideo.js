'use client';
import { useState } from 'react';
// Taruh video di public/kocin/video/<name>.mp4. Selama belum ada, gambar yang tampil.
export default function KocinVideo({ name, poster }) {
  const [bad, setBad] = useState('');
  const img = `/kocin/${poster}.jpg`;
  if (bad === name) return <img src={img} alt="Kocin" />;
  return <video key={name} src={`/kocin/video/${name}.mp4`} poster={img} autoPlay muted loop playsInline aria-label="Animasi Kocin" onError={() => setBad(name)} />;
}
