'use client';
import { useRef } from 'react';
import { confetti } from '@/lib/confetti';
export default function ConfettiButton({ children }) {
  const box = useRef(null), vid = useRef(null);
  const close = () => { vid.current.pause(); box.current.close(); };
  const open = () => {
    box.current.showModal(); vid.current.currentTime = 0;
    vid.current.play().catch(() => { close(); confetti(); });
  };
  return <><button className="btn alt" onClick={open}>{children}</button>
    <dialog ref={box} className="vbox" aria-label="Animasi Kocin" onClick={e => e.target === box.current && close()} onClose={() => vid.current.pause()}>
      <video ref={vid} src="/kocin/video/intro.mp4" controls playsInline preload="none" />
      <button className="btn alt" onClick={close}>Tutup</button>
    </dialog></>;
}
