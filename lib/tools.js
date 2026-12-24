import { db, must } from './db.js';
import { RATE, invoiceTotal, fineFor, matchMutation } from './billing.js';
const f = n => 'Rp' + Number(n).toLocaleString('id-ID');
const tool = (name, description, props = {}, req) => ({ name, description, ...(Object.keys(props).length && { parameters: { type: 'object', properties: props, required: req ?? Object.keys(props) } }) });
const str = { type: 'string' }, int = { type: 'integer' };
const period = { period: { type: 'string', description: 'YYYY-MM' } };

export const declarations = [
  tool('get_billing_status', 'Lihat penghuni dan tagihan yang belum lunas'),
  tool('create_invoice_drafts', 'Buat draf tagihan bulan tertentu; melaporkan kamar tanpa meteran', period),
  tool('match_payments', 'Cocokkan mutasi yang belum dipakai dengan tagihan terbit'),
  tool('propose_reminders', 'Usulkan pengingat untuk tagihan belum lunas'),
  tool('propose_fines', 'Usulkan denda untuk tagihan yang lewat jatuh tempo'),
  tool('propose_installments', 'Usulkan cicilan untuk tagihan yang baru dibayar sebagian'),
  tool('get_complaints', 'Lihat keluhan penghuni yang belum selesai'),
  tool('query_data', 'Baca data kos (hanya baca). Untuk menjawab pertanyaan bebas.', { entity: { type: 'string', enum: ['tenants', 'rooms', 'invoices', 'mutations', 'complaints', 'meters'] }, status: str, period: str, cari: str, limit: int }, ['entity']),
  tool('get_summary', 'Ringkasan keuangan satu bulan: total tagihan, terbayar, sisa, jumlah per status', { period: str }),
  tool('propose_message', 'Usulkan pesan WhatsApp bebas (pengumuman atau pesan khusus). kepada: "semua" atau nama penghuni dipisah koma', { kepada: str, teks: str }),
  tool('propose_complaint', 'Usulkan pencatatan keluhan baru', { kamar: str, isi: str }),
  tool('propose_complaint_status', 'Usulkan perubahan status keluhan (BARU, DIPROSES, SELESAI)', { id: int, status: str }),
  tool('propose_rent_change', 'Usulkan perubahan sewa kamar (berlaku untuk tagihan berikutnya)', { kamar: str, sewa_baru: int }),
  tool('ask_owner', 'Ajukan pertanyaan ke pemilik', { question: { type: 'string' } }),
];

const tenants = () => must(db().from('tenants').select('*, rooms(number, rent)').eq('active', true).order('id'));
const open = () => must(db().from('invoices').select('*, tenants(name, due_day)').in('status', ['ISSUED', 'PARTIAL']).order('id'));

async function propose(run_id, type, reason, invoice_id = null, mutation_id = null, amount = null, payload = null) {
  let q = db().from('proposals').select('id').eq('status', 'PENDING').eq('type', type);
  q = invoice_id ? q.eq('invoice_id', invoice_id) : q.is('invoice_id', null);
  q = mutation_id ? q.eq('mutation_id', mutation_id) : q.is('mutation_id', null);
  if (!invoice_id && !mutation_id) q = q.eq('reason', reason);
  if ((await must(q)).length) return false;
  await must(db().from('proposals').insert({ run_id, type, reason, invoice_id, mutation_id, amount, payload }));
  return true;
}

export const handlers = {
  async get_billing_status() {
    return { jumlah_penghuni: (await tenants()).length, belum_lunas: (await open()).map(i => ({ nama: i.tenants.name, bulan: i.period, sisa: i.total - i.paid })) };
  },
  async create_invoice_drafts({ period }, runId) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new Error('period harus YYYY-MM');
    const meters = await must(db().from('meter_readings').select().eq('period', period));
    const missing = []; let drafted = 0;
    for (const t of await tenants()) {
      const m = meters.find(x => x.room_id === t.room_id);
      if (!m) {
        missing.push(t.rooms.number);
        await propose(runId, 'ASK', `Meteran kamar ${t.rooms.number} bulan ${period} belum diisi. Isi di halaman Data lalu jalankan agen lagi.`);
        continue;
      }
      const electricity = (m.end_kwh - m.start_kwh) * RATE, total = invoiceTotal(t.rooms.rent, m.start_kwh, m.end_kwh);
      await must(db().from('invoices').upsert({ tenant_id: t.id, period, rent: t.rooms.rent, electricity, total }, { onConflict: 'tenant_id,period', ignoreDuplicates: true }));
      const inv = await must(db().from('invoices').select().eq('tenant_id', t.id).eq('period', period).single());
      if (inv.status === 'DRAFT' && await propose(runId, 'ISSUE', `Terbitkan ${t.name} ${period}: sewa ${f(inv.rent)} + listrik ${f(inv.electricity)} = ${f(inv.total)}`, inv.id)) drafted++;
    }
    return { draf_baru: drafted, meteran_kosong: missing };
  },
  async match_payments(_, runId) {
    const invoices = await open();
    const list = await must(db().from('mutations').select().eq('used', false).order('id'));
    const result = [];
    for (const m of list) {
      const r = matchMutation(m, invoices);
      if (r.type === 'PAY') {
        const left = r.invoice.total - r.invoice.paid;
        const kind = m.amount === left ? 'lunas' : `sebagian, sisa ${f(left - m.amount)}`;
        await propose(runId, 'PAY', `${m.sender} transfer ${f(m.amount)} untuk ${r.invoice.tenants.name} ${r.invoice.period}: ${kind}`, r.invoice.id, m.id);
        result.push(kind);
      } else {
        const same = r.same.map(x => x.tenants.name);
        await propose(runId, 'ASK', `Transfer ${f(m.amount)} dari "${m.sender}" belum pasti. ${same.length ? 'Nominal sama: ' + same.join(', ') : 'Tidak ada yang cocok'}.`, null, m.id);
        result.push('perlu pemilik');
      }
    }
    return { mutasi_diperiksa: list.length, result };
  },
  async propose_reminders(_, runId) {
    const paying = await must(db().from('proposals').select('invoice_id').eq('type', 'PAY').eq('status', 'PENDING'));
    const late = (await open()).filter(i => !paying.some(p => p.invoice_id === i.id));
    for (const i of late) await propose(runId, 'REMIND', `Ingatkan ${i.tenants.name}: sisa tagihan ${i.period} ${f(i.total - i.paid)}`, i.id);
    return { pengingat: late.length, catatan: 'Tagihan dengan pembayaran menunggu persetujuan dilewati' };
  },
  async propose_fines(_, runId) {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
    let n = 0;
    for (const i of await open()) {
      const fine = fineFor(i.period, i.tenants.due_day, today);
      if (!i.fine && fine && await propose(runId, 'FINE', `Denda ${i.tenants.name} ${i.period} (lewat jatuh tempo). Nominal bisa diubah.`, i.id, null, fine)) n++;
    }
    return { usulan_denda: n };
  },
  async propose_installments(_, runId) {
    let n = 0;
    for (const i of (await open()).filter(x => x.status === 'PARTIAL' && !x.plan)) {
      const amount = Math.ceil((i.total - i.paid) / 2);
      if (await propose(runId, 'PLAN', `Cicilan 2x untuk ${i.tenants.name}, sisa ${f(i.total - i.paid)}`, i.id, null, amount)) n++;
    }
    return { usulan_cicilan: n };
  },
  async get_complaints() {
    const list = await must(db().from('complaints').select('body, status, rooms(number)').neq('status', 'SELESAI').limit(20));
    return { keluhan: list.map(c => ({ kamar: c.rooms.number, isi: c.body, status: c.status })) };
  },
  async query_data({ entity, status, period, cari, limit }) {
    const n = Math.min(Math.max(+limit || 20, 1), 50), e = String(entity), q = String(cari || '').trim().toLowerCase();
    if (e === 'tenants') return (await tenants()).filter(t => !q || t.name.toLowerCase().includes(q)).slice(0, n).map(t => ({ id: t.id, nama: t.name, kamar: t.rooms.number, hp: t.phone, jatuh_tempo_tanggal: t.due_day }));
    if (e === 'rooms') return (await must(db().from('rooms').select('number, rent, tenants(name, active)').order('number'))).slice(0, n).map(r => ({ kamar: r.number, sewa: r.rent, penghuni: r.tenants.find(t => t.active)?.name || null }));
    if (e === 'invoices') {
      let query = db().from('invoices').select(`id, period, rent, electricity, fine, total, paid, status, plan, tenants${q ? '!inner' : ''}(name)`).order('id', { ascending: false }).limit(n);
      if (status) query = query.eq('status', String(status).toUpperCase());
      if (period && /^\d{4}-\d{2}$/.test(period)) query = query.eq('period', period);
      if (q) query = query.ilike('tenants.name', `%${q.replace(/[%,]/g, '')}%`);
      return (await must(query)).map(i => ({ id: i.id, nama: i.tenants.name, bulan: i.period, total: i.total, terbayar: i.paid, sisa: i.total - i.paid, denda: i.fine, status: i.status, cicilan: i.plan }));
    }
    if (e === 'mutations') return (await must(db().from('mutations').select('date, sender, amount, used').order('id', { ascending: false }).limit(n))).map(m => ({ tanggal: m.date, pengirim: m.sender, nominal: m.amount, sudah_dipakai: m.used }));
    if (e === 'complaints') {
      let query = db().from('complaints').select('id, body, status, rooms(number)').order('id', { ascending: false }).limit(n);
      if (status) query = query.eq('status', String(status).toUpperCase());
      return (await must(query)).map(c => ({ id: c.id, kamar: c.rooms.number, isi: c.body, status: c.status }));
    }
    if (e === 'meters') {
      let query = db().from('meter_readings').select('period, start_kwh, end_kwh, rooms(number)').limit(n);
      if (period && /^\d{4}-\d{2}$/.test(period)) query = query.eq('period', period);
      return (await must(query)).map(m => ({ kamar: m.rooms.number, bulan: m.period, awal: m.start_kwh, akhir: m.end_kwh, pemakaian: m.end_kwh - m.start_kwh }));
    }
    throw new Error('entity tidak dikenal');
  },
  async get_summary({ period }) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new Error('period harus YYYY-MM');
    const list = (await must(db().from('invoices').select('total, paid, status').eq('period', period))).filter(i => i.status !== 'VOID');
    const per = {};
    for (const i of list) per[i.status] = (per[i.status] || 0) + 1;
    const total = list.reduce((s, i) => s + i.total, 0), paid = list.reduce((s, i) => s + i.paid, 0);
    return { bulan: period, jumlah_tagihan: list.length, total_tagihan: total, terbayar: paid, sisa: total - paid, per_status: per };
  },
  async propose_message({ kepada, teks }, runId) {
    const text = String(teks || '').trim().slice(0, 500);
    if (!text) throw new Error('teks kosong');
    const all = await tenants(), names = String(kepada || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
    const chosen = names.includes('semua') ? all : all.filter(t => names.some(n => t.name.toLowerCase().includes(n)));
    if (!chosen.length) return { error: 'Penghuni tidak ditemukan' };
    let n = 0;
    for (const t of chosen.slice(0, 30)) if (await propose(runId, 'MSG', `Pesan untuk ${t.name}: ${text.slice(0, 120)}`, null, null, null, { tenant_id: t.id, text })) n++;
    return { usulan_pesan: n };
  },
  async propose_complaint({ kamar, isi }, runId) {
    const room = (await must(db().from('rooms').select('number').eq('number', String(kamar)))).length;
    if (!room) return { error: 'Kamar tidak ditemukan' };
    const body = String(isi || '').trim().slice(0, 300);
    if (!body) throw new Error('isi keluhan kosong');
    await propose(runId, 'COMPLAINT', `Catat keluhan kamar ${kamar}: ${body}`, null, null, null, { room: String(kamar), body });
    return { ok: true };
  },
  async propose_complaint_status({ id, status }, runId) {
    const st = String(status).toUpperCase();
    if (!['BARU', 'DIPROSES', 'SELESAI'].includes(st)) throw new Error('status tidak valid');
    const c = await must(db().from('complaints').select('id, body, rooms(number)').eq('id', +id));
    if (!c.length) return { error: 'Keluhan tidak ditemukan' };
    await propose(runId, 'CSTATUS', `Ubah keluhan kamar ${c[0].rooms.number} ("${c[0].body}") menjadi ${st}`, null, null, null, { id: +id, status: st });
    return { ok: true };
  },
  async propose_rent_change({ kamar, sewa_baru }, runId) {
    const rent = Math.round(+sewa_baru);
    if (!(rent >= 100000 && rent <= 50000000)) throw new Error('sewa harus 100.000 sampai 50.000.000');
    const r = await must(db().from('rooms').select('number, rent').eq('number', String(kamar)));
    if (!r.length) return { error: 'Kamar tidak ditemukan' };
    await propose(runId, 'RENT', `Ubah sewa kamar ${kamar} dari ${f(r[0].rent)} menjadi ${f(rent)} (berlaku untuk tagihan berikutnya)`, null, null, null, { room: String(kamar), rent });
    return { ok: true };
  },
  async ask_owner({ question }, runId) {
    await propose(runId, 'ASK', String(question).slice(0, 300));
    return { ok: true };
  },
};
