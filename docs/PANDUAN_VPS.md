# Panduan menjalankan agen Kocin di VPS

Agen (loop dan *tool*) berjalan sebagai layanan terpisah di VPS. Aplikasi di Vercel memanggilnya lewat `AGENT_URL`. Jika VPS mati atau gagal cepat, aplikasi otomatis menjalankan agen di Vercel (memakai Gemma).

## Batas realistis
- Memindahkan agen ke VPS **tidak menghilangkan** kebutuhan model AI. Model tetap harus ada: di VPS (Ollama) atau lewat API.
- VPS kecil (sekitar 2 GB RAM, tanpa GPU) hanya kuat menjalankan model sekitar 1,5 miliar parameter. Jawabannya lambat (beberapa menit per perintah) dan kurang andal memilih *tool*. Cocok sebagai **cadangan darurat**, bukan model utama.
- Saldo Rp100.000 kira-kira cukup sebulan untuk VPS kecil. Cek tanggal habisnya, karena aplikasi harus aktif sampai 19 Januari 2027.

## 0. Migrasi database (sekali, tanpa menghapus data)
Di SQL Editor Supabase, jalankan isi `supabase/migrasi_agen_bebas.sql`. Tanpa ini, usulan jenis baru (pesan, keluhan, sewa) gagal disetujui.

## 1. Buat VPS
Ubuntu 24.04, catat alamat IP publik. Buka port 22, 80, dan 443 di panel penyedia jika ada *firewall* bawaan.

## 2. Persiapan server
```bash
ssh root@IP_VPS
apt update && apt upgrade -y
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs git
```

## 3. Ambil kode
```bash
useradd -r -m -s /usr/sbin/nologin kocin
git clone https://github.com/USERNAME/REPO.git /opt/kocin
cd /opt/kocin && npm install && chown -R kocin:kocin /opt/kocin
```

## 4. Model lokal (opsional, tanpa Gemma)
```bash
curl -fsSL https://ollama.com/install.sh | sh
ollama pull qwen2.5:1.5b
ollama run qwen2.5:1.5b "Halo"
```
Nama model dan dukungan *tool calling* bisa berubah. Cek di ollama.com/library, pilih model berlabel *tools*, dan periksa lisensinya. Pantau memori dengan `free -h`.

## 5. Pengaturan agen
```bash
cd /opt/kocin
cp .env.agent.example .env.agent
openssl rand -hex 24      # salin hasilnya sebagai AGENT_SECRET
nano .env.agent
chown kocin:kocin .env.agent && chmod 600 .env.agent
```
Isi `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `AGENT_SECRET`. Biarkan `GEMINI_API_KEY` kosong agar tidak memakai Gemma.

Alternatif tanpa model lokal: isi `LLM_BASE_URL`, `LLM_API_KEY`, dan `LLM_MODEL` dengan penyedia API yang kompatibel OpenAI, dan kosongkan `LLM_FIRST` jika Gemma tetap ingin dicoba lebih dulu.

## 6. Jalankan sebagai layanan
```bash
cat > /etc/systemd/system/kocin-agent.service <<'EOF'
[Unit]
Description=Agen Kocin
After=network.target

[Service]
User=kocin
WorkingDirectory=/opt/kocin
ExecStart=/usr/bin/node --env-file=/opt/kocin/.env.agent agent-service/server.js
Restart=always

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload && systemctl enable --now kocin-agent
journalctl -u kocin-agent -n 20 --no-pager
curl http://127.0.0.1:8787/health
```

## 7. HTTPS dengan Caddy
1. Di DNS domainmu, buat *record* **A**: nama `agent`, nilai IP VPS.
2. Pasang dan atur Caddy:
```bash
apt install -y caddy
echo 'agent.kostinaja.my.id { reverse_proxy 127.0.0.1:8787 }' > /etc/caddy/Caddyfile
systemctl reload caddy
curl https://agent.kostinaja.my.id/health
```

## 8. Hubungkan ke aplikasi
Di Vercel (**Settings → Environment Variables**) dan di `.env.local`:
```
AGENT_URL=https://agent.kostinaja.my.id
AGENT_SECRET=isi_sama_dengan_di_VPS
AGENT_TIMEOUT_MS=240000
```
Lalu *redeploy*. Uji: **Perintah Kocin** → kirim perintah → di VPS `journalctl -u kocin-agent -f` menunjukkan aktivitasnya.

## 9. Perawatan
- Perbarui kode: `cd /opt/kocin && git pull && npm install && systemctl restart kocin-agent`.
- Setelah 6 Januari 2027 kode dibekukan: hanya *restart* dan perawatan.
- Hapus VPS saat tidak dipakai agar saldo tidak terbuang, tetapi setelah Awarding (30 Januari 2027).
