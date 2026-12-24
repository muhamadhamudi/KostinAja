// Mengizinkan akses mode dev dari jaringan lokal (HP/laptop lain). Tidak berpengaruh di produksi.
const lan = ['192.168.*.*', '10.*.*.*', ...Array.from({ length: 16 }, (_, i) => `172.${16 + i}.*.*`), '*.local'];
export default { allowedDevOrigins: lan };
