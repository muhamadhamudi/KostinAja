import { db, must } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  try {
    if (new URL(req.url).searchParams.has('pending')) return Response.json({ pending: (await must(db().from('proposals').select('id').eq('status', 'PENDING'))).length });
    const all = (t, sel = '*') => must(db().from(t).select(sel).order('id'));
    const [rooms, invoices, mutations, proposals, runs, logs, complaints, meters] = await Promise.all([
      all('rooms', '*, tenants(*)'), all('invoices', '*, tenants(name, phone)'), all('mutations'), all('proposals'),
      must(db().from('agent_runs').select().order('created_at', { ascending: false }).limit(20)),
      must(db().from('tool_logs').select().order('id', { ascending: false }).limit(100)),
      all('complaints', '*, rooms(number)'), must(db().from('meter_readings').select()),
    ]);
    return Response.json({ rooms, invoices, mutations, proposals, run: runs[0], runs, complaints, meters, logs: logs.reverse() });
  } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
export async function POST(req) {
  try {
    const b = await req.json();
    if (b.action === 'reset') await must(db().rpc('reset_demo'));
    else if (b.action === 'meter') await must(db().from('meter_readings').upsert({ room_id: +b.room, period: b.period, start_kwh: +b.start, end_kwh: +b.end }));
    else if (b.action === 'room') {
      if (!b.number?.trim() || !(+b.rent > 0)) throw new Error('Isi nomor kamar dan sewa');
      await must(db().from('rooms').upsert({ number: b.number.trim(), rent: +b.rent }, { onConflict: 'number' }));
    } else if (b.action === 'tenant') {
      if (!b.name?.trim() || !/^62\d{8,13}$/.test(b.phone)) throw new Error('Isi nama dan nomor HP berawalan 62');
      const room = await must(db().from('rooms').select('id').eq('number', b.number).single());
      await must(db().from('tenants').insert({ room_id: room.id, name: b.name.trim(), phone: b.phone, due_day: +b.due }));
    } else if (b.action === 'leave') await must(db().from('tenants').update({ active: false }).eq('id', b.id));
    else if (b.action === 'tenant_edit') {
      if (!b.name?.trim() || !/^62\d{8,13}$/.test(b.phone)) throw new Error('Isi nama dan nomor HP berawalan 62');
      await must(db().from('tenants').update({ name: b.name.trim(), phone: b.phone, due_day: +b.due }).eq('id', b.id));
    } else if (b.action === 'draft') {
      const rent = +b.rent, electricity = +b.electricity;
      if (!(rent > 0) || !(electricity >= 0)) throw new Error('Nominal tidak valid');
      const total = rent + electricity;
      const rows = await must(db().from('invoices').update({ rent, electricity, total }).eq('id', b.id).eq('status', 'DRAFT').select('*, tenants(name)'));
      if (!rows.length) throw new Error('Hanya draf yang bisa diubah');
      await must(db().from('proposals').update({ reason: `Terbitkan ${rows[0].tenants.name} ${rows[0].period}: sewa Rp${rent.toLocaleString('id-ID')} + listrik Rp${electricity.toLocaleString('id-ID')} = Rp${total.toLocaleString('id-ID')}` }).eq('invoice_id', b.id).eq('type', 'ISSUE').eq('status', 'PENDING'));
    } else if (b.action === 'complaint') {
      if (!b.body?.trim()) throw new Error('Isi keluhan');
      const room = await must(db().from('rooms').select('id').eq('number', b.number).single());
      await must(db().from('complaints').insert({ room_id: room.id, body: b.body.trim().slice(0, 300) }));
    } else if (b.action === 'complaint_status') await must(db().from('complaints').update({ status: b.status }).eq('id', b.id));
    else if (b.action === 'csv') {
      const rows = String(b.csv).trim().split('\n').filter(l => !l.toLowerCase().startsWith('tanggal')).slice(0, 200).map(line => {
        const [date, sender, amount, note = ''] = line.split(',').map(x => x.trim());
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !sender || !(+amount > 0)) throw new Error('Baris salah: ' + line);
        return { date, sender, amount: +amount, note };
      });
      await must(db().from('mutations').upsert(rows, { onConflict: 'date,sender,amount,note', ignoreDuplicates: true }));
    } else throw new Error('Aksi tidak dikenal');
    return Response.json({ ok: true });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}
