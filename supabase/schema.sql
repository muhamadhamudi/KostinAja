-- PERINGATAN: menghapus tabel aplikasi ini lalu membuat ulang
drop table if exists complaints,tool_logs,proposals,agent_runs,payments,mutations,invoices,meter_readings,tenants,rooms cascade;
drop function if exists approve_proposal(int,int),approve_proposal(int,int,int),reset_demo();
create table rooms(id serial primary key,number text unique not null,rent int not null);
create table tenants(id serial primary key,room_id int not null references rooms,name text not null,phone text not null,due_day int not null check(due_day between 1 and 28),active boolean not null default true);
create unique index one_active_tenant on tenants(room_id) where active;
create table meter_readings(room_id int references rooms,period text,start_kwh int not null,end_kwh int not null check(end_kwh>=start_kwh),primary key(room_id,period));
create table invoices(id serial primary key,tenant_id int not null references tenants,period text,rent int,electricity int,total int,
 fine int not null default 0,plan text,
 paid int not null default 0 check(paid<=total),status text not null default 'DRAFT',unique(tenant_id,period));
create table mutations(id serial primary key,date date not null,sender text not null,amount int not null check(amount>0),note text not null default '',
 used boolean not null default false,unique(date,sender,amount,note));
create table payments(id serial primary key,invoice_id int references invoices,mutation_id int unique references mutations,amount int);
create table agent_runs(id uuid primary key default gen_random_uuid(),prompt text,status text default 'RUNNING',summary text,created_at timestamptz default now());
create table proposals(id serial primary key,run_id uuid references agent_runs,type text,invoice_id int references invoices,
 mutation_id int references mutations,amount int,payload jsonb,reason text,status text not null default 'PENDING');
create table tool_logs(id serial primary key,run_id uuid references agent_runs,tool text,input jsonb,output jsonb,created_at timestamptz default now());
create table complaints(id serial primary key,room_id int not null references rooms,body text not null,
 status text not null default 'BARU' check(status in('BARU','DIPROSES','SELESAI')),created_at timestamptz default now());
do $$ declare t text; begin foreach t in array array['rooms','tenants','meter_readings','invoices','mutations','payments','agent_runs','proposals','tool_logs','complaints']
loop execute format('alter table %I enable row level security',t); end loop; end $$;

create function approve_proposal(p_id int,p_invoice int default null,p_amount int default null) returns void language plpgsql as $$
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

create function reset_demo() returns void language plpgsql as $$
begin
 truncate complaints,tool_logs,proposals,agent_runs,payments,mutations,invoices,meter_readings,tenants,rooms restart identity;
 insert into rooms(number,rent) select lpad(i::text,2,'0'),900000 from generate_series(1,12) i;
 insert into tenants(room_id,name,phone,due_day) select i,(array['Andi','Budi','Citra','Dewi','Eka','Fajar','Gita','Hadi','Intan','Joko'])[i]||' Fiktif','62800000000'||(i-1),5 from generate_series(1,10) i;
 insert into meter_readings select i,'2026-12',100,160 from generate_series(1,10) i where i<>7;
 insert into invoices(tenant_id,period,rent,electricity,total,status) select i,'2026-11',900000,90000,990000,'ISSUED' from generate_series(1,4) i;
 insert into mutations(date,sender,amount) values('2026-12-04','ANDI FIKTIF',990000),('2026-12-05','BUDI FIKTIF',500000),('2026-12-06','TRF 8812',990000);
 insert into complaints(room_id,body) values(3,'Keran kamar mandi bocor');
 -- riwayat: meteran November untuk semua penghuni
 insert into meter_readings select i,'2026-11',40,100 from generate_series(1,10) i;
 -- November sudah lunas untuk kamar 05-10 (lengkap dengan mutasi dan pembayaran)
 insert into invoices(tenant_id,period,rent,electricity,total,paid,status) select i,'2026-11',900000,90000,990000,990000,'PAID' from generate_series(5,10) i;
 insert into mutations(date,sender,amount,note,used) select date '2026-11-02'+t.id,upper(t.name),990000,'sewa november',true from tenants t where t.id between 5 and 10 order by t.id;
 insert into payments(invoice_id,mutation_id,amount) select i,i-1,990000 from generate_series(5,10) i;
 -- keluhan contoh
 insert into complaints(room_id,body,status) values(5,'Wi-Fi lemot','DIPROSES'),(9,'Lampu koridor mati','SELESAI');
 -- satu riwayat perintah Kocin (untuk halaman Jejak Kocin)
 insert into agent_runs(id,prompt,status,summary,created_at) values('a0000000-0000-4000-8000-000000000001','Siapkan tagihan 2026-11 dan ingatkan yang belum lunas.','DONE','Beres! Empat tagihan November sudah diterbitkan setelah kamu setujui.',now()-interval '30 days');
 insert into proposals(run_id,type,invoice_id,reason,status) select 'a0000000-0000-4000-8000-000000000001','ISSUE',i,'Terbitkan tagihan November: sewa Rp900.000 + listrik Rp90.000 = Rp990.000','EXECUTED' from generate_series(1,4) i;
 insert into tool_logs(run_id,tool,input,output) values('a0000000-0000-4000-8000-000000000001','check_meter_readings','{"period":"2026-11"}','{"meteran_kosong":[]}'),('a0000000-0000-4000-8000-000000000001','create_invoice_drafts','{"period":"2026-11"}','{"draf_baru":4}');
end $$;
revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on all functions in schema public to service_role;
select reset_demo();

-- Pemeriksaan: tabel di bawah ini menunjukkan jumlah baris tiap tabel
select 'rooms' as tabel,count(*) as baris from rooms union all select 'tenants',count(*) from tenants union all select 'invoices',count(*) from invoices union all select 'mutations',count(*) from mutations union all select 'payments',count(*) from payments union all select 'complaints',count(*) from complaints union all select 'agent_runs',count(*) from agent_runs union all select 'proposals',count(*) from proposals;
