import './globals.css';
export const metadata = { title: 'KostinAja: Urusan kos? Serahkan ke Kocin.', description: 'KostinAja, tempat Kocin menyiapkan tagihan, mencocokkan mutasi, dan mengingatkan penghuni. Kamu tinggal setujui.' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };
import Hydrated from '@/components/Hydrated';
const guard = `document.documentElement.classList.add('js');addEventListener('error',function(e){window.__err=e.message});setTimeout(function(){if(!document.documentElement.dataset.hydrated&&document.body){var b=document.createElement('div');b.className='guard';b.textContent='Halaman belum aktif penuh'+(window.__err?' ('+window.__err+')':'')+'. Buka lewat http://localhost:3000, atau jalankan npm run build lalu npm start.';document.body.appendChild(b)}},6000)`;
export default function Layout({ children }) {
  return <html lang="id" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: guard }} />
    <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&family=JetBrains+Mono&display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,400,0..1,0&display=swap" rel="stylesheet" />
  </head><body><Hydrated />{children}</body></html>;
}
