# 1. Project Header

# KostinAja

**Urusan kos? Serahkan ke Kocin.** Aplikasi web untuk pemilik kos kecil. Kocin, agen AI, menyiapkan tagihan, mencocokkan mutasi rekening, dan menyusun usulan tindakan. Pemilik kos yang memutuskan: tidak ada aksi permanen tanpa persetujuan.

- Tema lomba: *Agentic Era: Human-AI Collaboration in the Digital Economy* (Tech League 2026, Software Development)
- Tim: [Nama Tim] · Ketua: [Nama Ketua]
- Aplikasi berjalan: [https://kostinaja.my.id](https://kostinaja.my.id) (cadangan: [alamat .vercel.app])
- Video demonstrasi: [tautan YouTube *Unlisted* atau Google Drive]

# 2. Key Features

| Fitur | Keterangan |
|---|---|
| Agen Kocin (*tool calling*) | Satu instruksi dipecah menjadi langkah: cek tagihan, meteran, mutasi, denda, cicilan, pengingat |
| *Human-in-the-loop* | Kotak Setuju: setujui, ubah nominal, atau tolak tiap usulan. Penerbitan tagihan dan pencatatan pembayaran hanya berjalan setelah disetujui |
| Pencocokan mutasi | Unggah CSV mutasi; pembayaran penuh, sebagian, dan transfer ganjil dipisahkan |
| Tagihan | Sewa + listrik (kWh), denda keterlambatan, rencana cicilan |
| Denah Kos, Meteran, Keluhan | Peta kamar berwarna, catatan meteran, papan keluhan |
| Perintah bebas | Kocin juga menjawab pertanyaan, merangkum, dan menyiapkan pesan, keluhan, atau perubahan sewa. Semua perubahan tetap lewat persetujuan |
| Jejak Kocin | Setiap langkah dan *tool* tercatat |
| Responsif | HP (menu bawah), tablet (menu ikon), laptop (menu penuh) |

# 3. Tech Stack

| Bagian | Teknologi | Versi |
|---|---|---|
| *Framework* | Next.js (App Router) dan React | 16.5 dan 19.3 |
| *Backend* | *Route Handlers* Next.js, Node.js | Node 20.9+ |
| Database | Supabase (PostgreSQL) | `@supabase/supabase-js` 2.x |
| Model AI | Gemma 4 lewat Gemini API (cadangan opsional: API kompatibel OpenAI) | `gemma-4-26b-a4b-it` |
| *Hosting* | Vercel | Paket Hobby |
| Font dan ikon | Fredoka, Plus Jakarta Sans, JetBrains Mono, Material Symbols | Google Fonts |

Daftar *library* dan lisensi: [`docs/LIBRARY_DAN_LISENSI.md`](docs/LIBRARY_DAN_LISENSI.md).

# 4. System Prerequisites

- Node.js 20.9 atau lebih baru dan npm
- Akun Supabase (paket gratis)
- API key Google AI Studio
- Git

# 5. Environment Variables

Salin `.env.example` menjadi `.env.local`, lalu isi:

| Variabel | Fungsi |
|---|---|
| `SUPABASE_URL` | Project URL Supabase |
| `SUPABASE_SECRET_KEY` | *Secret key* Supabase (hanya di server) |
| `GEMINI_API_KEY` | API key Google AI Studio |
| `GEMMA_MODEL` | Nama model, contoh `gemma-4-26b-a4b-it` |
| `APP_PIN` | PIN masuk. Kosong berarti tanpa PIN |
| `NEXT_PUBLIC_DEMO_PIN_HINT` | Teks petunjuk PIN demo di halaman masuk (opsional) |
| `DISCORD_WEBHOOK_URL` | Notifikasi persetujuan (opsional) |
| `GEMMA_FALLBACK_MODEL` | Model Gemma cadangan jika model utama sedang ramai (bawaan `gemma-4-31b-it`) |
| `AGENT_URL`, `AGENT_SECRET` | Alamat dan rahasia layanan agen di VPS (opsional, lihat `docs/PANDUAN_VPS.md`) |
| `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, `LLM_FIRST` | Penyedia AI cadangan terakhir kompatibel OpenAI (opsional; deklarasikan jika dipakai) |

# 6. Getting Started

1. Buat proyek Supabase, lalu jalankan seluruh `supabase/schema.sql` di SQL Editor.
2. Isi `.env.local`.
3. Jalankan:

```bash
npm install
npm run dev
```

4. Buka `http://localhost:3000/status`, tekan **Periksa**. Semua kartu harus **OK**.
5. Untuk produksi lokal: `npm run build` lalu `npm start`.
6. *Deploy*: impor repositori ke Vercel dan isi variabel lingkungan yang sama.

# 7. Usage Example

1. Buka **Perintah Kocin**, kirim: *Siapkan tagihan 2026-12, cocokkan mutasi, dan ingatkan yang belum lunas.*
2. Kocin memanggil *tool* ke database. Langkahnya terlihat di bagian **Kata Kocin**.
3. Buka **Kotak Setuju**. Tinjau usulan, ubah nominal bila perlu, lalu **Setujui** atau **Tolak**.
4. Cek **Tagihan** untuk melihat status berubah, dan **Jejak Kocin** untuk riwayatnya.
5. Pengujian logika: `npm test`.

# 8. Demo Credentials

- Alamat: [https://kostinaja.my.id](https://kostinaja.my.id)
- PIN demo: `[isi sama dengan APP_PIN produksi]`
- Semua data adalah **data fiktif** (nama berakhiran "Fiktif", nomor HP rekaan). Jangan memasukkan data pribadi asli.
- Tombol **Reset data demo** ada di halaman Denah Kos.

# 9. License & Acknowledgments

- Lisensi: MIT, lihat [`LICENSE`](LICENSE).
- Maskot Kocin dan ilustrasi: dibuat tim dengan bantuan alat AI generatif [sebutkan alatnya].
- Desain antarmuka: dirancang dengan bantuan Google Stitch.
- Claude (Anthropic) membantu membuat kerangka awal kode, skema database, dan dokumen, serta perbaikan antarmuka (navigasi, halaman Perintah Kocin, tampilan jawaban, dan animasi).
- Model AI dalam aplikasi: Gemma 4 lewat Gemini API (Google).
- *Library* dan font: lihat [`docs/LIBRARY_DAN_LISENSI.md`](docs/LIBRARY_DAN_LISENSI.md).
- Deklarasi lengkap penggunaan AI: [`docs/DEKLARASI_AI.md`](docs/DEKLARASI_AI.md).
