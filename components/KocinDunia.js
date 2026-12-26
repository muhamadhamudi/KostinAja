'use client';
import { useEffect, useRef, useState } from 'react';

// Rig 3D bertingkat: pinggul > badan > kepala/bahu > siku > pergelangan, pinggul > lutut.
// Pose: [tinggiPinggul, kaki, lutut, bungkuk, kepalaX, kepalaZ, mata, mulut,
//        bahuKiri, bahuKanan, sikuKiri, sikuKanan]
const TIDUR = [0.28, -1.5, 0.5, 0.35, 0.35, 0.4, 0, 0, 0.35, 0.35, 0.3, 0.3];
const MELEK = [0.28, -1.5, 0.3, 0.15, 0.05, 0.15, 1, 0.1, 0.4, 0.4, 0.2, 0.2];
const KUAP = [0.28, -1.5, 0.2, -0.15, -0.3, -0.1, 0.1, 1, 2.6, 2.6, 0.35, 0.35];
const JONGKOK = [0.45, -0.9, 1.6, 0.45, 0, 0, 1, 0, 0.6, 0.6, 0.4, 0.4];
const SANTAI = [0.75, 0, 0, 0, 0, 0, 1, 0.15, 0.4, 0.4, 0.15, 0.15];
const SAPA = [0.75, 0, 0, 0, 0, -0.16, 1, 0.6, 0.45, 2.1, 0.15, 0.8];
const ALUR = [[0, TIDUR], [3, TIDUR], [4, MELEK], [5.2, KUAP], [6.4, KUAP], [7.2, MELEK], [8.2, JONGKOK], [9.3, SANTAI], [10, SAPA], [13, SAPA], [14, SANTAI]];

// Rute: [detik, x, z, aksi]. Berpindah posisi = berjalan.
const RUTE = [[1.2,0,.9,'kunci'],[1,1,.9,'jalan'],[1.2,1,.9,'pintu'],[2.4,4.5,.9,'jalan'],[2,4.5,.9,'periksa'],[2.6,9,.9,'jalan'],[2.4,9,.9,'sapa'],[2,12.5,.9,'jalan'],[1.6,12.5,.9,'periksa'],[1.8,15.5,.9,'jalan'],[1.6,15.5,.9,'periksa'],[1.8,18.5,.9,'jalan'],[.8,18.5,1.8,'jalan']];
const BANGUN = 9.3, TIBA = BANGUN + RUTE.reduce((n, a) => n + a[0], 0);

export default function KocinDunia() {
  const box = useRef(null);
  const [status, setStatus] = useState('muat');

  useEffect(() => {
    let mati = false, bersih = () => {};
    (async () => {
      const T = await import('three');
      if (mati) return;
      const el = box.current;
      const r = new T.WebGLRenderer({ antialias: true, alpha: true });
      r.setPixelRatio(Math.min(devicePixelRatio, 2));
      el.appendChild(r.domElement);
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 30);
      cam.position.set(0, 1.9, 6.6); cam.lookAt(0, 1.6, 0);
      scene.add(new T.HemisphereLight('#fff8ea', '#b99a6a', 2.2));
      const sinar = new T.DirectionalLight('#ffffff', 1.4); sinar.position.set(2, 4, 4); scene.add(sinar);

      const mats = {}, bola = new T.SphereGeometry(1, 28, 20);
      const mat = c => (mats[c] ||= new T.MeshStandardMaterial({ color: c, roughness: 0.75 }));
      const grup = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
      const isi = (p, geo, c, x, y, z, sx = 1, sy = 1, sz = 1) => {
        const m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); p.add(m); return m;
      };
      const oval = (p, c, x, y, z, sx, sy = sx, sz = sx) => isi(p, bola, c, x, y, z, sx, sy, sz);
      const pipa = (p, c, rad, len, y) => isi(p, new T.CapsuleGeometry(rad, len, 6, 14), c, 0, y, 0);
      const KUNING = '#e9b95a', KREM = '#f7e3a1', PUTIH = '#f6efe2', COKLAT = '#8a5a3a', MINT = '#a9d3c9', KULIT = '#f8d9bd', HITAM = '#2a1a14';

      const akar = grup(scene);
      oval(akar, '#d9c190', 0, 0.01, 0, 0.8, 0.02, 0.6);
      const pinggul = grup(akar, 0, 0.75);
      const kaki = [-1, 1].map(s => {
        const paha = grup(pinggul, s * 0.27); pipa(paha, KUNING, 0.19, 0.16, -0.18);
        const lutut = grup(paha, 0, -0.36); pipa(lutut, KUNING, 0.17, 0.1, -0.12);
        oval(lutut, PUTIH, 0, -0.29, 0.07, 0.22, 0.13, 0.28);
        return { paha, lutut };
      });
      const badan = grup(pinggul);
      oval(badan, KUNING, 0, 0.46, 0, 0.6, 0.66, 0.48);
      oval(badan, PUTIH, 0, 0.36, 0.2, 0.42, 0.47, 0.32);
      isi(badan, new T.BoxGeometry(0.3, 0.3, 0.08), MINT, 0, 0.68, 0.52);
      isi(badan, new T.TorusGeometry(0.05, 0.022, 8, 16), KUNING, -0.04, 0.7, 0.57);
      isi(badan, new T.BoxGeometry(0.11, 0.035, 0.03), KUNING, 0.05, 0.68, 0.57);
      const lengan = [-1, 1].map(s => {
        const bahu = grup(badan, s * 0.48, 0.82, 0.05); pipa(bahu, KUNING, 0.15, 0.2, -0.18);
        const siku = grup(bahu, 0, -0.36); pipa(siku, KUNING, 0.13, 0.14, -0.13);
        oval(siku, MINT, 0, -0.23, 0, 0.16, 0.06, 0.16);
        const tangan = grup(siku, 0, -0.3); oval(tangan, PUTIH, 0, -0.09, 0, 0.16, 0.17, 0.13);
        oval(tangan, COKLAT, 0, -0.11, 0.12, 0.07, 0.06, 0.03);
        [-0.08, 0, 0.08].forEach(x => oval(tangan, COKLAT, x, -0.19, 0.1, 0.033));
        return { bahu, siku, tangan, s };
      });
      const kepala = grup(badan, 0, 1.02);
      oval(kepala, KREM, 0, 0.6, 0, 0.8, 0.72, 0.66);
      oval(kepala, PUTIH, 0, 0.48, 0.34, 0.6, 0.49, 0.38);
      oval(kepala, KULIT, 0, 0.48, 0.45, 0.54, 0.43, 0.34);
      const mata = [-1, 1].map(s => {
        const buka = oval(kepala, HITAM, s * 0.21, 0.55, 0.77, 0.07, 0.1, 0.04);
        oval(buka, '#ffffff', 0.3, 0.4, 0.9, 0.25, 0.2, 0.3);
        const tutup = isi(kepala, new T.TorusGeometry(0.075, 0.018, 8, 16, Math.PI), HITAM, s * 0.21, 0.55, 0.8);
        tutup.rotation.z = Math.PI;
        oval(kepala, '#f2a59a', s * 0.34, 0.37, 0.73, 0.09, 0.055, 0.03);
        return { buka, tutup };
      });
      oval(kepala, HITAM, 0, 0.43, 0.8, 0.05, 0.033, 0.03);
      const mulut = oval(kepala, '#9c4038', 0, 0.29, 0.77, 0.1, 0.03, 0.04);
      [-1, 1].forEach(s => { isi(kepala, new T.BoxGeometry(0.98, 0.14, 0.8), COKLAT, s * 0.39, 1.16, 0.1).rotation.z = -s * 0.52; });
      isi(kepala, new T.CylinderGeometry(0.09, 0.09, 0.34, 16), KUNING, 0.34, 1.45, -0.1);
      oval(kepala, MINT, 0.34, 1.64, -0.1, 0.13, 0.06, 0.13);
      const telinga = [-1, 1].map(s => {
        const g = grup(kepala, s * 0.6, 1.18, 0);
        isi(g, new T.ConeGeometry(0.24, 0.45, 20), COKLAT, 0, 0.2, 0);
        isi(g, new T.ConeGeometry(0.13, 0.28, 20), MINT, 0, 0.17, 0.13);
        return { g, s };
      });

      // Dunia kos
      const kotak = (c, x, y, z, w, h, d, p = scene) => isi(p, new T.BoxGeometry(w, h, d), c, x, y, z);
      kotak('#E9DCC5', 9, -0.15, 0.2, 24, 0.3, 4.4);
      [['#F5D98F', -0.3, 4.2], ['#FFF2CE', 4.5, 5.4], ['#B8DAD3', 9, 3.6], ['#FFF2CE', 12.5, 3.4]].forEach(([c, x, w]) => kotak(c, x, 1.7, -1.9, w, 3.4, 0.2));
      // kamar Kocin
      kotak('#765333', 0, 0.16, -0.1, 2.6, 0.3, 1.3); kotak('#ffffff', -0.9, 0.42, -0.1, 0.6, 0.2, 1);
      const selimut = kotak('#B8DAD3', 0.65, 0.45, -0.1, 1.2, 0.22, 1.34);
      const pintu = grup(scene, 1.9, 0, -0.1);
      kotak('#765333', 0, 1.6, 1, 0.14, 3.2, 2, pintu); oval(pintu, '#F5D98F', -0.12, 1.5, 1.7, 0.09);
      // lorong: pintu penghuni
      [3.3, 5.7].forEach((x, i) => { kotak('#765333', x, 1.3, -1.75, 1.2, 2.6, 0.12); kotak(i ? '#F5D98F' : '#B8DAD3', x, 2.2, -1.67, 0.5, 0.25, 0.05); oval(scene, '#F5D98F', x + 0.38, 1.25, -1.65, 0.07); });
      // ruang tamu
      kotak('#B8735a', 9, 0.4, -1.2, 2.4, 0.5, 0.9); kotak('#B8735a', 9, 0.95, -1.6, 2.4, 0.8, 0.3); [-1.3, 1.3].forEach(d => kotak('#765333', 9 + d, 0.6, -1.2, 0.25, 0.8, 0.9));
      // dapur
      kotak('#765333', 12.2, 0.55, -1.35, 2, 1.1, 0.8); kotak('#FFF2CE', 12.2, 1.14, -1.35, 2.1, 0.1, 0.9); oval(scene, '#261A12', 11.8, 1.22, -1.3, 0.3, 0.04, 0.3); oval(scene, '#B8DAD3', 12.6, 1.4, -1.3, 0.22); kotak('#ffffff', 13.7, 1, -1.35, 0.8, 2, 0.8);
      // parkir motor
      [-0.6, 0.6].forEach(d => isi(scene, new T.TorusGeometry(0.34, 0.11, 10, 22), '#261A12', 15.5 + d, 0.45, -1));
      oval(scene, '#d9654f', 15.5, 0.75, -1, 0.7, 0.28, 0.25); kotak('#261A12', 15.3, 1.05, -1, 0.6, 0.14, 0.35); kotak('#765333', 16.1, 1.15, -1, 0.1, 0.8, 0.1);
      // taman
      kotak('#9fc88a', 19, 0.02, -0.5, 3.6, 0.04, 2.8);
      [[17.8, 1], [20, 1.4]].forEach(([x, h]) => { kotak('#765333', x, h / 2, -1.3, 0.18, h, 0.18); oval(scene, '#7fb36f', x, h + 0.4, -1.3, 0.65); });
      [18.6, 19.1, 19.6].forEach((x, i) => oval(scene, i % 2 ? '#F5D98F' : '#f2a59a', x, 0.2, -0.9, 0.14));
      const kunci = grup(lengan[0].tangan, 0, -0.25, 0.12);
      isi(kunci, new T.TorusGeometry(0.09, 0.03, 8, 16), '#d9a93a', 0, 0, 0); kotak('#d9a93a', 0, -0.17, 0, 0.05, 0.2, 0.04, kunci);

      const zzz = document.createElement('span');
      zzz.textContent = 'z Z z';
      zzz.style.cssText = 'position:absolute;right:16%;top:28%;font:700 28px sans-serif;color:#775537';
      el.appendChild(zzz);

      const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let waktu = tenang ? TIBA + 9 : 0, lalu = 0, sapaSampai = 0, toleh = 0, terlihat = true, id = 0;
      const pose = w => {
        const k = ALUR.findIndex(a => a[0] > w);
        if (k < 0) return SANTAI;
        const [t0, a] = ALUR[k - 1], [t1, b] = ALUR[k];
        let f = (w - t0) / (t1 - t0); f = f * f * (3 - 2 * f);
        return a.map((v, i) => v + (b[i] - v) * f);
      };
      let kini = [...pose(waktu)];
      const gambar = () => {
        const w = waktu, idle = w > TIBA;
        let x = 0, z = 0, aksi = '', p = 0, sisa = w - BANGUN;
        for (const [d, nx, nz, a] of RUTE) {
          if (sisa < 0) break;
          p = Math.min(sisa / d, 1); aksi = a;
          const dx = nx - x, dz = nz - z;
          if (p < 1) { if (a === 'jalan') akar.userData.arah = Math.atan2(dx, dz); x += dx * p; z += dz * p; break; }
          x = nx; z = nz; sisa -= d;
        }
        if (idle) aksi = w < TIBA + 4 || w < sapaSampai ? 'sapa' : '';
        const turun = Math.max(0, Math.min((w - 8.2) / 1.1, 1)), rebah = 1 - Math.max(0, Math.min((w - 3.2) / 1.8, 1));
        if (w < BANGUN) z = 0.9 * turun;
        const jalan = aksi === 'jalan' && !idle;
        const t = w < BANGUN ? pose(w) : aksi === 'sapa' ? SAPA : aksi === 'kunci' || aksi === 'pintu' ? [0.75,0,0,0.1,0.15,0,1,0.1,1.3,0.4,0.6,0.15] : SANTAI;
        kini = kini.map((v, i) => v + (t[i] - v) * (tenang ? 1 : 0.25));
        const [tinggi, hk, lt, bungkuk, hx, hz, buka, menganga, bki, bka, ski, ska] = kini;
        const napas = Math.sin(w * 2.2), kedip = idle && w % 4 < 0.14;
        pinggul.position.y = tinggi;
        const langkah = Math.sin(w * 8);
        kaki.forEach(({ paha, lutut }, i) => {
          const f = i ? langkah : -langkah;
          paha.rotation.x = jalan ? f * 0.6 : hk * (1 - rebah);
          lutut.rotation.x = jalan ? Math.max(0, -f) * 0.9 : lt * (1 - rebah);
        });
        akar.position.set(x, 0.3 * (1 - turun) + 0.55 * rebah + (jalan ? Math.abs(Math.cos(w * 8)) * 0.07 : 0), z);
        const arah = jalan ? akar.userData.arah : aksi === 'periksa' ? Math.PI * 0.85 : aksi === 'pintu' ? Math.PI / 2 : 0;
        akar.rotation.y += Math.atan2(Math.sin(arah - akar.rotation.y), Math.cos(arah - akar.rotation.y)) * (tenang ? 1 : 0.15);
        akar.rotation.z = rebah * 1.35;
        badan.rotation.x = bungkuk; badan.scale.set(1 + napas * 0.008, 1 + napas * 0.015, 1);
        kepala.rotation.set(hx + napas * 0.02, idle ? toleh * 0.5 : aksi === 'periksa' ? Math.sin(w * 3) * 0.5 : 0, hz);
        const lambai = lengan[1].bahu.rotation.z > 1.4 && buka > 0.8 && menganga < 0.8;
        lengan.forEach(({ bahu, siku, tangan, s }, i) => {
          bahu.rotation.z = s * (i ? bka : bki);
          bahu.rotation.x = jalan ? (i ? -langkah : langkah) * 0.55 : 0;
          siku.rotation.z = s * ((i ? ska : ski) + (i && lambai ? Math.sin(w * 9) * 0.45 : 0));
          tangan.rotation.z = i && lambai ? Math.sin(w * 9 - 0.8) * 0.35 : 0;
        });
        const o = kedip ? 0 : buka;
        mata.forEach(m => { m.buka.visible = o > 0.15; m.buka.scale.y = 0.1 * o; m.tutup.visible = o <= 0.15; });
        mulut.scale.set(0.1 - menganga * 0.02, 0.022 + menganga * 0.11, 0.04);
        telinga.forEach(({ g, s }) => { g.rotation.z = -s * 0.35 + ((w + (s > 0 ? 0.7 : 0)) % 3.3 < 0.3 ? Math.sin(w * 30) * 0.15 : 0); });
        kunci.visible = w > BANGUN + 0.6;
        pintu.rotation.y = w > BANGUN + 2.4 ? Math.min((w - BANGUN - 2.4) * 2, 1.7) : 0;
        selimut.scale.y = 1 + napas * 0.08;
        const dekat = idle || w < BANGUN;
        const mauKamera = new T.Vector3(x - (jalan ? 1.4 : 0), dekat ? 2.4 : 2.9, z + (dekat ? 6.8 : 8.2));
        cam.position.lerp(mauKamera, tenang ? 1 : 0.05); cam.lookAt(cam.position.x + (jalan ? 1.4 : 0), 1.5, 0);
        zzz.style.opacity = w < 3.5 ? 0.5 + 0.5 * Math.sin(w * 3) : 0;
        zzz.style.transform = `translateY(${-(w % 1.5) * 14}px)`;
        r.render(scene, cam);
      };
      const ukur = () => { const n = el.clientWidth; r.setSize(n, n); gambar(); };
      const putar = ms => {
        id = requestAnimationFrame(putar);
        waktu += Math.min((ms - lalu) / 1000, 0.05); lalu = ms;
        gambar();
      };
      const atur = () => {
        cancelAnimationFrame(id);
        if (!tenang && terlihat && !document.hidden) id = requestAnimationFrame(ms => { lalu = ms; putar(ms); });
      };
      const sapa = () => { if (waktu > TIBA) sapaSampai = waktu + 3; };
      const ulang = () => { if (waktu > TIBA) waktu = 0; };
      const gerak = e => { const b = el.getBoundingClientRect(); toleh = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / b.width)); };
      const demo = e => { if (e.target.closest?.('a[href="/masuk"]')) sapa(); };
      const io = new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; atur(); });
      const ro = new ResizeObserver(ukur);
      io.observe(el); ro.observe(el);
      addEventListener('pointermove', gerak);
      document.addEventListener('pointerover', demo);
      document.addEventListener('visibilitychange', atur);
      el.addEventListener('click', ulang);
      ukur(); setStatus('siap');
      bersih = () => {
        cancelAnimationFrame(id); io.disconnect(); ro.disconnect();
        removeEventListener('pointermove', gerak);
        document.removeEventListener('pointerover', demo);
        document.removeEventListener('visibilitychange', atur);
        el.removeEventListener('click', ulang);
        scene.traverse(o => o.geometry?.dispose());
        Object.values(mats).forEach(m => m.dispose());
        r.dispose(); el.replaceChildren();
      };
    })().catch(() => !mati && setStatus('gagal'));
    return () => { mati = true; bersih(); };
  }, []);

  return (
    <div role="img" aria-label="Kocin bangun tidur, berkeliling kos, lalu menyapa" style={{ position: 'relative', width: '100%', aspectRatio: '1', borderRadius: 24, overflow: 'hidden', background: '#FBF2D6' }}>
      <div ref={box} style={{ position: 'absolute', inset: 0 }} />
      {status === 'muat' && <p style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#775537' }}>Kocin masih tidur…</p>}
      {status === 'gagal' && <img src="/kocin/wave.jpg" alt="" style={{ position: 'absolute', inset: 0, width: '100%' }} />}
    </div>
  );
}
