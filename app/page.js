import Link from 'next/link';
import Reveal from '@/components/Reveal';
import Navbar from '@/components/Navbar';
import ConfettiButton from '@/components/ConfettiButton';
import { Ms } from '@/components/ui';
const badges = [['receipt_long', 'Tagihan otomatis'], ['account_balance', 'Cocokkan mutasi'], ['campaign', 'Pengingat WhatsApp'], ['verified_user', 'Kamu yang setujui']];
const sakit = [['Tagihan dihitung manual di buku atau kalkulator', 'Draf tagihan sewa + listrik disiapkan Kocin'], ['Transfer masuk, tapi tidak jelas dari siapa', 'Mutasi dicocokkan ke penghuni, yang ragu ditanyakan'], ['Lupa nagih dan canggung menagih', 'Pesan pengingat sopan siap kirim lewat WhatsApp'], ['Meteran listrik terlewat dan salah catat', 'Kamar yang meterannya kosong ditandai otomatis'], ['Keluhan penghuni tercecer di chat', 'Pojok Keluhan mencatat sampai tuntas']];
const feats = [['receipt_long', 'Tagihan otomatis', 'Gabung sewa kamar dan pemakaian listrik kWh jadi draf siap terbit.', 'mint'], ['manage_search', 'Cocokkan mutasi', 'Unggah CSV mutasi, Kocin pasangkan ke penghuni dan tandai yang ganjil.', 'sky'], ['calculate', 'Denda dan cicilan', 'Denda keterlambatan dan rencana cicilan dengan nominal yang bisa kamu ubah.', 'butter'], ['campaign', 'Pengingat WhatsApp', 'Pesan sopan siap kirim. Kamu yang menekan kirim.', 'peach'], ['grid_view', 'Denah kamar', 'Lihat kamar terisi, kosong, belum lunas, dan meteran dalam satu peta.', 'lilac'], ['electric_meter', 'Catat meteran', 'Isi kWh awal dan akhir, listrik dihitung langsung.', 'mint'], ['build', 'Pojok keluhan', 'Catat keran bocor atau Wi-Fi lemot hingga selesai.', 'sky'], ['history', 'Jejak Kocin', 'Setiap langkah Kocin tercatat, jadi mudah diperiksa.', 'butter']];
const steps = [['chat_bubble', 'Bilang ke Kocin', 'Tulis perintah singkat atau pilih kartu saran di Perintah Kocin.'], ['pets', 'Kocin kerja', 'Kocin cek meteran, hitung tagihan, dan cocokkan mutasi rekening.'], ['verified', 'Kamu setujui', 'Periksa usulan di Kotak Setuju. Klik Setujui, langsung beres!']];
const rows = [['Hitung tagihan', 'Kalkulator dan catatan', 'Draf otomatis dari sewa dan kWh'], ['Cocokkan transfer', 'Cek mutasi satu per satu', 'Dipasangkan, kasus ganjil ditandai'], ['Pengingat', 'Ingat sendiri, ketik sendiri', 'Pesan siap kirim'], ['Denda dan cicilan', 'Dihitung ulang tiap kasus', 'Usulan dengan nominal bisa diubah'], ['Keluhan', 'Tercecer di chat', 'Dicatat per kamar dan status'], ['Jejak keputusan', 'Tidak ada', 'Semua langkah Kocin tercatat']];
const faq = [['Apakah Kocin mengirim WhatsApp sendiri?', 'Tidak. Kocin menyiapkan pesannya, lalu kamu membuka WhatsApp dan menekan kirim sendiri.'], ['Apakah Kocin bisa mengubah tagihan tanpa izin?', 'Tidak. Menerbitkan tagihan, mencatat pembayaran, denda, dan cicilan hanya berjalan setelah kamu menyetujui usulannya.'], ['Bagaimana kalau Kocin salah?', 'Tolak usulannya atau ubah nominalnya. Kocin juga menahan kasus yang datanya kurang, misalnya meteran kosong, dan bertanya padamu.'], ['Untuk berapa kamar?', 'Dirancang untuk kos kecil sekitar 10 sampai 30 kamar yang dikelola sendiri.'], ['Apakah datanya asli?', 'Demo memakai data fiktif. Jangan masukkan data pribadi asli ke versi demo.'], ['Perlu instal aplikasi?', 'Tidak. KostinAja berjalan di browser HP, tablet, dan laptop.']];
const tiles = ['ok', 'ok', 'warn', 'late', 'ok', 'ok', 'meter', 'ok', 'ok', 'ok', 'empty', 'empty'];
export default function Landing() {
  return <div className="landing" id="top">
    <Navbar />
    <section className="hero"><span className="blob b1" /><span className="blob b2" />
      <div className="hero-text">
        <span className="chip butter chip-pop"><Ms n="pets" />Kenalan dengan Kocin, asisten kosmu</span>
        <h1>Urusan kos? Serahkan ke Kocin.</h1>
        <p className="lead">Kocin menyiapkan tagihan, mencocokkan mutasi, dan mengingatkan penghuni. Kamu tinggal setujui.</p>
        <div className="cta-row"><Link href="/masuk" className="btn coral"><Ms n="rocket_launch" />Coba demo</Link><ConfettiButton>Lihat animasi Kocin</ConfettiButton></div>
        <p className="muted small-note"><Ms n="lock_person" /> Kocin tidak pernah mengunci apa pun tanpa persetujuanmu.</p>
      </div>
      <div className="hero-art"><div className="stage big float"><img src="/kocin/wave.jpg" alt="Kocin, maskot kucing berhoodie rumah, melambai sambil memegang kunci" /></div>
        <div className="float-card float2"><b>Andi Fiktif</b><small>Tagihan Des · Rp990.000</small><span className="chip mint">Lunas</span></div></div>
    </section>
    <Reveal className="sec tight"><div className="badges">{badges.map(([i, t]) => <div key={t} className="badge-i"><Ms n={i} /><b>{t}</b></div>)}</div></Reveal>
    <section id="masalah" className="sec"><Reveal><span className="chip peach">Kenapa KostinAja</span><h2 className="sec-h">Masalah klasik pemilik kos, beres dalam beberapa klik</h2></Reveal>
      <div className="vs"><Reveal><div className="card peach"><h3><Ms n="sentiment_stressed" />Tanpa KostinAja</h3><ul className="xs">{sakit.map(([a]) => <li key={a}><Ms n="close" />{a}</li>)}</ul></div></Reveal>
        <Reveal delay={120}><div className="card mint"><h3><Ms n="sentiment_very_satisfied" />Dengan Kocin</h3><ul className="xs">{sakit.map(([, b]) => <li key={b}><Ms n="check" />{b}</li>)}</ul></div></Reveal></div></section>
    <section id="fitur" className="sec"><Reveal><span className="chip sky">Fitur</span><h2 className="sec-h">Yang Kocin bisa bantu</h2></Reveal>
      <div className="feats">{feats.map(([i, t, d, c], k) => <Reveal key={t} delay={(k % 4) * 80}><div className="card feat"><span className={`ico ${c}`}><Ms n={i} /></span><b>{t}</b><p className="muted">{d}</p></div></Reveal>)}</div></section>
    <section id="cara" className="sec"><Reveal><span className="chip lilac">Cara kerja</span><h2 className="sec-h">Tiga langkah santai buat menyelesaikan administrasi kos bulanan</h2></Reveal>
      <div className="steps3">{steps.map(([i, t, d], k) => <Reveal key={t} delay={k * 120}><div className="card step"><span className="num">{k + 1}</span><Ms n={i} /><b>{t}</b><p className="muted">{d}</p></div></Reveal>)}</div></section>
    <section id="preview" className="sec"><Reveal><span className="chip butter">Preview</span><h2 className="sec-h">Sekilas tampilan aplikasi</h2><p className="muted">Contoh dengan data fiktif.</p></Reveal>
      <Reveal><div className="frame"><div className="frame-bar"><i /><i /><i /><span>kostinaja.my.id/beranda</span></div>
        <div className="frame-body"><div className="mini-stats"><div className="mint"><small>Okupansi</small><b>83%</b></div><div className="sky"><small>Terkumpul</small><b>Rp1,5 jt</b></div><div className="butter"><small>Perlu setuju</small><b>3</b></div><div className="peach"><small>Belum bayar</small><b>3</b></div></div>
          <div className="mini-tiles">{tiles.map((c, i) => <div key={i} className={`mt ${c}`}><b>{String(i + 1).padStart(2, '0')}</b></div>)}</div></div></div></Reveal></section>
    <section className="sec"><div className="split-c"><Reveal><div className="stage"><img src="/kocin/notify.jpg" alt="Kocin memegang kartu notifikasi" /></div></Reveal>
      <Reveal delay={120}><span className="chip mint">Kendali di tanganmu</span><h2 className="sec-h left">Kocin yang kerja, kamu yang memutuskan</h2>
        <ul className="ticks"><li>Kocin menyusun usulan dengan alasan yang jelas.</li><li>Setiap usulan bisa disetujui, diubah, atau ditolak.</li><li>Kasus ganjil ditahan dan ditanyakan ke kamu.</li><li>Semua langkah Kocin tercatat di Jejak Kocin.</li></ul><Link href="/masuk" className="btn coral">Coba Kotak Setuju</Link></Reveal></div></section>
    <section className="sec"><Reveal><span className="chip peach">Perbandingan</span><h2 className="sec-h">Cara lama vs KostinAja</h2></Reveal>
      <Reveal><div className="cmp"><div className="cmp-h"><span>Hal</span><span>Cara manual</span><span>KostinAja</span></div>{rows.map(([a, b, c]) => <div key={a} className="cmp-r"><b>{a}</b><span data-l="Manual">{b}</span><span data-l="KostinAja" className="good">{c}</span></div>)}</div></Reveal></section>
    <section className="sec"><Reveal><span className="chip sky">Cocok untuk</span><h2 className="sec-h">Siapa yang terbantu</h2></Reveal>
      <div className="three">{[['home_work', 'Pemilik kos kecil', 'Sekitar 10 sampai 30 kamar, dikelola sendiri, pembayaran lewat transfer.'], ['badge', 'Pengelola harian', 'Yang mencatat meteran, menagih, dan menerima keluhan penghuni.'], ['emoji_objects', 'Yang baru mulai', 'Mau rapi sejak awal tanpa belajar software rumit.']].map(([i, t, d], k) => <Reveal key={t} delay={k * 100}><div className="card feat"><span className="ico butter"><Ms n={i} /></span><b>{t}</b><p className="muted">{d}</p></div></Reveal>)}</div></section>
    <section id="faq" className="sec narrow"><Reveal><span className="chip lilac">FAQ</span><h2 className="sec-h">Pertanyaan yang sering muncul</h2></Reveal>
      <Reveal>{faq.map(([q, a]) => <details key={q} className="card faq"><summary>{q}<Ms n="add" /></summary><p className="muted">{a}</p></details>)}</Reveal></section>
    <section className="sec"><Reveal><div className="cta"><div><h2>Urusan kos? Serahkan ke Kocin.</h2><p>Coba demonya sekarang, tanpa instal apa pun.</p><Link href="/masuk" className="btn coral"><Ms n="rocket_launch" />Coba demo</Link><a href="#fitur" className="btn alt">Lihat fitur</a></div><div className="stage"><img src="/kocin/party.jpg" alt="Kocin merayakan dengan konfeti" /></div></div></Reveal></section>
    <footer className="foot"><div className="foot-in">
      <div className="foot-brand"><Link href="/" className="logo"><img src="/kocin/wave.jpg" alt="" /><b>KostinAja</b></Link><p className="muted">Urusan kos? Serahkan ke Kocin.</p></div>
      <div><b>Produk</b><a href="#fitur">Fitur</a><a href="#cara">Cara kerja</a><a href="#preview">Preview</a></div>
      <div><b>Bantuan</b><a href="#faq">FAQ</a><a href="#masalah">Kenapa KostinAja</a><Link href="/masuk">Masuk demo</Link></div>
      <div><b>Info</b><span>Data demo fiktif</span><span>Dibuat untuk Tech League 2026</span></div></div>
      <div className="foot-bar"><span>© 2026 KostinAja</span><a href="#top" className="btn alt top-btn"><Ms n="arrow_upward" />Ke atas</a></div></footer>
  </div>;
}
