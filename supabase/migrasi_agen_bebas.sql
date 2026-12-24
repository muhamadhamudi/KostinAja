-- Jalankan SEKALI di SQL Editor Supabase (tidak menghapus data).
-- Menambah dukungan usulan bebas: pesan, keluhan, ubah sewa.
alter table proposals add column if not exists payload jsonb;

create or replace function approve_proposal(p_id int,p_invoice int default null,p_amount int default null) returns void language plpgsql as $$
declare p proposals; i invoices; m mutations; a int;
begin
 select * into p from proposals where id=p_id for update;
 if p.status is distinct from 'PENDING' then raise 'Usulan sudah diproses'; end if;
 if p.type='ISSUE' then
  update invoices set status='ISSUED' where id=p.invoice_id and status='DRAFT';
  if not found then raise 'Data sudah berubah'; end if;
 elsif p.type='MSG' then
  perform 1 from tenants where id=(p.payload->>'tenant_id')::int and active;
  if not found then raise 'Penghuni sudah tidak aktif'; end if;
 elsif p.type='COMPLAINT' then
  insert into complaints(room_id,body) select r.id,p.payload->>'body' from rooms r where r.number=p.payload->>'room';
  if not found then raise 'Kamar tidak ditemukan'; end if;
 elsif p.type='CSTATUS' then
  update complaints set status=p.payload->>'status' where id=(p.payload->>'id')::int;
  if not found then raise 'Keluhan tidak ditemukan'; end if;
 elsif p.type='RENT' then
  update rooms set rent=(p.payload->>'rent')::int where number=p.payload->>'room' and (p.payload->>'rent')::int>0;
  if not found then raise 'Kamar tidak ditemukan'; end if;
 elsif p.type in('FINE','PLAN') then
  a:=coalesce(p_amount,p.amount);
  select * into i from invoices where id=p.invoice_id and status in('ISSUED','PARTIAL') for update;
  if i.id is null then raise 'Tagihan sudah berubah'; end if;
  if p.type='FINE' then
   if i.fine>0 or a is null or a not between 1 and 100000 then raise 'Denda sudah ada atau di luar 1-100000'; end if;
   update invoices set fine=a,total=total+a where id=i.id;
  else
   if a is null or a<1 or a>i.total-i.paid then raise 'Nominal cicilan tidak valid'; end if;
   update invoices set plan='Cicilan '||a||' per pembayaran' where id=i.id;
  end if;
 elsif p.mutation_id is not null then
  select * into m from mutations where id=p.mutation_id for update;
  select * into i from invoices where id=coalesce(p_invoice,p.invoice_id) for update;
  if i.id is null then raise 'Pilih tagihan dulu, atau tolak'; end if;
  if m.used or i.status not in('ISSUED','PARTIAL') or m.amount>i.total-i.paid then raise 'Tidak bisa dicatat: data berubah atau nominal lebih'; end if;
  insert into payments(invoice_id,mutation_id,amount) values(i.id,m.id,m.amount);
  update invoices set paid=paid+m.amount,status=case when paid+m.amount=total then 'PAID' else 'PARTIAL' end where id=i.id;
  update mutations set used=true where id=m.id;
 elsif p.type='REMIND' then
  perform 1 from invoices where id=p.invoice_id and status in('ISSUED','PARTIAL');
  if not found then raise 'Tagihan sudah lunas'; end if;
 end if;
 update proposals set status='EXECUTED' where id=p_id;
end $$;

revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on all functions in schema public to service_role;
