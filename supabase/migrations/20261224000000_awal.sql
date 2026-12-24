-- Aplikasi Warung: tabel awal. Penjelasannya ada di docs/database.md.
--
-- Aturan dasar: aplikasi hanya boleh MEMBACA tabel (dibatasi Row Level Security).
-- Semua perubahan lewat fungsi di bagian bawah, yang memeriksa dulu lalu menyimpan
-- semuanya atau tidak sama sekali.
--
-- Kode galat untuk aplikasi:
--   WR001 = HP ini bukan (atau bukan lagi) anggota warung
--   WR002 = datanya ditolak, mengirim ulang tidak akan membantu
--   WR003 = hanya pemilik yang boleh

create schema if not exists privat;
revoke all on schema privat from public;

-- ---------------------------------------------------------------- Tabel: orang

create table public.warung (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (length(trim(nama)) between 1 and 60),
  dibuat_pada timestamptz not null default now()
);

create table public.anggota (
  warung_id uuid not null references public.warung (id),
  user_id uuid not null references auth.users (id),
  nama text not null check (length(trim(nama)) between 1 and 40),
  peran text not null check (peran in ('pemilik', 'pembantu')),
  dibuat_pada timestamptz not null default now(),
  dicabut_pada timestamptz,
  primary key (warung_id, user_id),
  unique (user_id)
);

create table public.undangan (
  id uuid primary key default gen_random_uuid(),
  warung_id uuid not null references public.warung (id),
  kode_hash text not null,
  kedaluwarsa_pada timestamptz not null,
  dipakai_oleh uuid references auth.users (id),
  dibuat_pada timestamptz not null default now()
);
create index undangan_kode on public.undangan (kode_hash);
create index undangan_warung on public.undangan (warung_id);

-- Kode yang salah, untuk membatasi tebak-tebakan.
create table privat.percobaan_kode (
  user_id uuid not null,
  waktu timestamptz not null default now()
);
create index percobaan_waktu on privat.percobaan_kode (waktu);

-- ------------------------------------------------------ Tabel: barang dan harga

create table public.barang (
  id uuid primary key,
  warung_id uuid not null references public.warung (id),
  nama text not null check (length(trim(nama)) between 1 and 80),
  dibuat_pada timestamptz not null default now(),
  diubah_pada timestamptz not null default now(),
  dihapus_pada timestamptz,
  unique (warung_id, id)
);
create unique index barang_nama on public.barang (warung_id, lower(nama)) where dihapus_pada is null;
create index barang_diubah on public.barang (warung_id, diubah_pada);

create table public.satuan (
  id uuid primary key,
  warung_id uuid not null,
  barang_id uuid not null,
  jumlah numeric(10, 3) not null check (jumlah > 0),
  nama text not null check (length(trim(nama)) between 1 and 30),
  harga bigint not null check (harga > 0 and harga < 1000000000),
  utama boolean not null default false,
  urutan int not null default 0,
  diubah_pada timestamptz not null default now(),
  dihapus_pada timestamptz,
  foreign key (warung_id, barang_id) references public.barang (warung_id, id)
);
create unique index satuan_unik on public.satuan (barang_id, jumlah, lower(nama)) where dihapus_pada is null;
create unique index satuan_utama on public.satuan (barang_id) where utama;
create index satuan_barang on public.satuan (warung_id, barang_id);

create table public.riwayat_harga (
  id uuid primary key default gen_random_uuid(),
  warung_id uuid not null references public.warung (id),
  satuan_id uuid not null references public.satuan (id),
  harga_lama bigint,
  harga_baru bigint not null,
  oleh uuid,
  waktu timestamptz not null default now()
);
create index riwayat_harga_satuan on public.riwayat_harga (satuan_id);
create index riwayat_harga_warung on public.riwayat_harga (warung_id, waktu);

-- --------------------------------------------------- Tabel: penjualan dan hutang

create table public.pelanggan (
  id uuid primary key,
  warung_id uuid not null references public.warung (id),
  nama text not null check (length(trim(nama)) between 1 and 60),
  wa text not null default '' check (length(wa) <= 30),
  diubah_pada timestamptz not null default now(),
  unique (warung_id, id)
);
create index pelanggan_diubah on public.pelanggan (warung_id, diubah_pada);

create table public.penjualan (
  id uuid primary key,
  warung_id uuid not null,
  oleh uuid not null,
  cara text not null check (cara in ('cash', 'qris', 'hutang')),
  pelanggan_id uuid,
  total bigint not null check (total > 0),
  uang bigint,
  kembalian bigint not null default 0,
  waktu timestamptz not null,
  diterima_pada timestamptz not null default now(),
  diubah_pada timestamptz not null default now(),
  dibatalkan_pada timestamptz,
  dibatalkan_oleh uuid,
  unique (warung_id, id),
  foreign key (warung_id, oleh) references public.anggota (warung_id, user_id),
  foreign key (warung_id, pelanggan_id) references public.pelanggan (warung_id, id),
  check (cara <> 'hutang' or pelanggan_id is not null),
  check (case when cara = 'cash'
         then uang is not null and uang >= total and kembalian = uang - total
         else uang is null and kembalian = 0 end)
);
create index penjualan_diubah on public.penjualan (warung_id, diubah_pada);
create index penjualan_waktu on public.penjualan (warung_id, waktu);
create index penjualan_pelanggan on public.penjualan (warung_id, pelanggan_id);

create table public.baris_penjualan (
  warung_id uuid not null,
  penjualan_id uuid not null,
  urutan int not null,
  barang_id uuid not null,
  nama_barang text not null,
  jumlah numeric(10, 3) not null check (jumlah > 0),
  satuan text not null,
  harga bigint not null check (harga > 0),
  banyak int not null check (banyak > 0),
  primary key (penjualan_id, urutan),
  foreign key (warung_id, penjualan_id) references public.penjualan (warung_id, id),
  foreign key (warung_id, barang_id) references public.barang (warung_id, id)
);
create index baris_barang on public.baris_penjualan (warung_id, barang_id);

create table public.bayar_hutang (
  id uuid primary key,
  warung_id uuid not null,
  pelanggan_id uuid not null,
  oleh uuid not null,
  jumlah bigint not null check (jumlah > 0),
  cara text not null check (cara in ('cash', 'qris')),
  waktu timestamptz not null,
  diterima_pada timestamptz not null default now(),
  foreign key (warung_id, oleh) references public.anggota (warung_id, user_id),
  foreign key (warung_id, pelanggan_id) references public.pelanggan (warung_id, id)
);
create index bayar_diterima on public.bayar_hutang (warung_id, diterima_pada);
create index bayar_pelanggan on public.bayar_hutang (warung_id, pelanggan_id);

-- ------------------------------------------------------------- Pemeriksaan dasar

create function privat.warung_saya() returns uuid
language sql stable security definer set search_path = '' as $$
  select warung_id from public.anggota
  where user_id = (select auth.uid()) and dicabut_pada is null
$$;

create function privat.wajib_anggota() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v uuid := privat.warung_saya();
begin
  if v is null then
    raise exception 'HP ini tidak tersambung ke warung.' using errcode = 'WR001';
  end if;
  return v;
end $$;

create function privat.wajib_pemilik() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v uuid := privat.wajib_anggota();
begin
  if not exists (select 1 from public.anggota
                 where user_id = (select auth.uid()) and peran = 'pemilik' and dicabut_pada is null) then
    raise exception 'Hanya pemilik yang bisa mengatur HP.' using errcode = 'WR003';
  end if;
  return v;
end $$;

/* Waktu dalam bentuk yang sama dengan yang dibuat di HP: 2026-12-24T07:32:00.000Z */
create function privat.iso(t timestamptz) returns text
language sql immutable set search_path = '' as $$
  select to_char(t at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
$$;

-- ----------------------------------------------------------- Row Level Security

alter table public.warung enable row level security;
alter table public.anggota enable row level security;
alter table public.undangan enable row level security;
alter table public.barang enable row level security;
alter table public.satuan enable row level security;
alter table public.riwayat_harga enable row level security;
alter table public.pelanggan enable row level security;
alter table public.penjualan enable row level security;
alter table public.baris_penjualan enable row level security;
alter table public.bayar_hutang enable row level security;
alter table privat.percobaan_kode enable row level security;

create policy baca on public.warung for select to authenticated using (id = (select privat.warung_saya()));
create policy baca on public.anggota for select to authenticated using (warung_id = (select privat.warung_saya()));
create policy baca on public.barang for select to authenticated using (warung_id = (select privat.warung_saya()));
create policy baca on public.satuan for select to authenticated using (warung_id = (select privat.warung_saya()));
create policy baca on public.riwayat_harga for select to authenticated using (warung_id = (select privat.warung_saya()));
create policy baca on public.pelanggan for select to authenticated using (warung_id = (select privat.warung_saya()));
create policy baca on public.penjualan for select to authenticated using (warung_id = (select privat.warung_saya()));
create policy baca on public.baris_penjualan for select to authenticated using (warung_id = (select privat.warung_saya()));
create policy baca on public.bayar_hutang for select to authenticated using (warung_id = (select privat.warung_saya()));
-- undangan dan percobaan_kode sengaja tanpa policy: tidak ada yang bisa membacanya.

revoke all on all tables in schema public from anon, authenticated;
grant select on public.warung, public.anggota, public.barang, public.satuan, public.riwayat_harga,
  public.pelanggan, public.penjualan, public.baris_penjualan, public.bayar_hutang to authenticated;

-- ----------------------------------------------------------- Pencatat otomatis

create function privat.catat_harga() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.riwayat_harga (warung_id, satuan_id, harga_lama, harga_baru, oleh)
    values (new.warung_id, new.id, null, new.harga, (select auth.uid()));
  elsif new.harga <> old.harga then
    insert into public.riwayat_harga (warung_id, satuan_id, harga_lama, harga_baru, oleh)
    values (new.warung_id, new.id, old.harga, new.harga, (select auth.uid()));
  end if;
  return null;
end $$;
create trigger catat_harga after insert or update on public.satuan
  for each row execute function privat.catat_harga();

/* Memberi tahu HP lain bahwa ada yang berubah. Isinya kosong: tidak ada nama atau uang. */
create function privat.beri_tahu() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send('{}'::jsonb, 'berubah', 'warung:' || new.warung_id::text, true);
  return null;
end $$;
create trigger beri_tahu after insert or update on public.barang for each row execute function privat.beri_tahu();
create trigger beri_tahu after insert or update on public.penjualan for each row execute function privat.beri_tahu();
create trigger beri_tahu after insert on public.bayar_hutang for each row execute function privat.beri_tahu();
create trigger beri_tahu after insert or update on public.anggota for each row execute function privat.beri_tahu();

create policy dengar_warung_sendiri on realtime.messages for select to authenticated
  using (realtime.messages.extension = 'broadcast'
         and (select realtime.topic()) = 'warung:' || (select privat.warung_saya())::text);

-- ------------------------------------------------------- Fungsi: warung dan HP

/* {warung: {id, nama}, saya: {id, nama, peran}} atau null kalau belum punya warung. */
create function public.siapa_saya() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'warung', jsonb_build_object('id', w.id, 'nama', w.nama),
    'saya', jsonb_build_object('id', a.user_id, 'nama', a.nama, 'peran', a.peran))
  from public.anggota a join public.warung w on w.id = a.warung_id
  where a.user_id = (select auth.uid()) and a.dicabut_pada is null
$$;

create function public.buat_warung(p_nama text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if (select auth.uid()) is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, true) then
    raise exception 'Masuk dengan Google dulu.' using errcode = 'WR003';
  end if;
  if exists (select 1 from public.anggota where user_id = (select auth.uid())) then
    return public.siapa_saya();
  end if;
  if length(trim(coalesce(p_nama, ''))) not between 1 and 60 then
    raise exception 'Nama warung belum diisi.' using errcode = 'WR002';
  end if;
  insert into public.warung (nama) values (trim(p_nama)) returning id into v;
  insert into public.anggota (warung_id, user_id, nama, peran)
  values (v, (select auth.uid()), 'Pemilik', 'pemilik');
  return public.siapa_saya();
end $$;

/* Kode 6 angka, berlaku 15 menit. Kode lama yang belum dipakai langsung mati. */
create function public.buat_undangan() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v uuid := privat.wajib_pemilik();
  v_kode text;
  v_hash text;
  v_sampai timestamptz := now() + interval '15 minutes';
begin
  update public.undangan set kedaluwarsa_pada = now()
  where warung_id = v and dipakai_oleh is null and kedaluwarsa_pada > now();
  loop
    v_kode := lpad((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0');
    v_hash := encode(sha256(convert_to(v_kode, 'UTF8')), 'hex');
    exit when not exists (select 1 from public.undangan
                          where kode_hash = v_hash and dipakai_oleh is null and kedaluwarsa_pada > now());
  end loop;
  insert into public.undangan (warung_id, kode_hash, kedaluwarsa_pada) values (v, v_hash, v_sampai);
  return jsonb_build_object('kode', v_kode, 'sampai', privat.iso(v_sampai));
end $$;

/*
  Hasilnya {salah: "..."} dan bukan galat, supaya percobaan yang salah ikut tersimpan.
  Batasnya: 5 kali salah per HP dan 100 kali salah untuk semua, tiap 15 menit.
*/
create function public.pakai_undangan(p_kode text, p_nama text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_undangan public.undangan;
begin
  if v_user is null then
    raise exception 'Belum masuk.' using errcode = 'WR001';
  end if;
  if exists (select 1 from public.anggota where user_id = v_user and dicabut_pada is null) then
    return public.siapa_saya();
  end if;
  if length(trim(coalesce(p_nama, ''))) not between 1 and 40 then
    return jsonb_build_object('salah', 'Nama belum diisi.');
  end if;

  delete from privat.percobaan_kode where waktu < now() - interval '15 minutes';
  if (select count(*) from privat.percobaan_kode where user_id = v_user) >= 5
     or (select count(*) from privat.percobaan_kode) >= 100 then
    return jsonb_build_object('salah', 'Terlalu banyak kode salah. Coba lagi 15 menit lagi.');
  end if;

  select * into v_undangan from public.undangan
  where kode_hash = encode(sha256(convert_to(coalesce(p_kode, ''), 'UTF8')), 'hex')
    and dipakai_oleh is null and kedaluwarsa_pada > now()
  for update;
  if not found then
    insert into privat.percobaan_kode (user_id) values (v_user);
    return jsonb_build_object('salah', 'Kodenya salah atau sudah tidak berlaku.');
  end if;

  if exists (select 1 from public.anggota where user_id = v_user) then
    -- Pernah dicabut. Hanya boleh kembali ke warung yang sama.
    update public.anggota set dicabut_pada = null, nama = trim(p_nama)
    where user_id = v_user and warung_id = v_undangan.warung_id;
    if not found then
      return jsonb_build_object('salah', 'HP ini pernah dipakai di warung lain. Hapus data browser dulu.');
    end if;
  else
    insert into public.anggota (warung_id, user_id, nama, peran)
    values (v_undangan.warung_id, v_user, trim(p_nama), 'pembantu');
  end if;
  update public.undangan set dipakai_oleh = v_user where id = v_undangan.id;
  return public.siapa_saya();
end $$;

create function public.cabut_anggota(p_user_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := privat.wajib_pemilik();
begin
  update public.anggota set dicabut_pada = now()
  where warung_id = v and user_id = p_user_id and peran = 'pembantu' and dicabut_pada is null;
end $$;

/* Semua HP yang masih tersambung, pemilik di atas. */
create function public.daftar_hp() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v uuid := privat.wajib_anggota();
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', user_id, 'nama', nama, 'peran', peran, 'sejak', privat.iso(dibuat_pada))
                     order by peran <> 'pemilik', dibuat_pada)
    from public.anggota where warung_id = v and dicabut_pada is null), '[]'::jsonb);
end $$;

-- ------------------------------------------------------ Fungsi: barang dan harga

/*
  Membuat barang (p_baru) atau mengubahnya. p_satuan hanya berisi satuan yang baru
  atau yang harganya diganti, supaya dua HP yang mengubah satuan berbeda tidak
  saling menimpa. Satuan pertama barang baru menjadi satuan utama.
*/
create function public.simpan_barang(p_id uuid, p_nama text, p_satuan jsonb, p_baru boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v uuid := privat.wajib_anggota();
  s record;
  v_urutan int;
begin
  if p_baru then
    insert into public.barang (id, warung_id, nama) values (p_id, v, trim(p_nama)) on conflict (id) do nothing;
  end if;
  perform 1 from public.barang where id = p_id and warung_id = v and dihapus_pada is null for update;
  if not found then
    raise exception 'Barang ini sudah tidak ada di daftar harga.' using errcode = 'WR002';
  end if;

  select coalesce(max(urutan) + 1, 0) into v_urutan from public.satuan where barang_id = p_id;
  for s in
    select x.id, x.jumlah, lower(trim(x.nama)) as nama, x.harga
    from jsonb_to_recordset(p_satuan) as x(id uuid, jumlah numeric, nama text, harga bigint)
  loop
    update public.satuan set harga = s.harga, diubah_pada = now()
    where id = s.id and barang_id = p_id and warung_id = v and dihapus_pada is null;
    if not found then
      insert into public.satuan (id, warung_id, barang_id, jumlah, nama, harga, urutan, utama)
      values (s.id, v, p_id, s.jumlah, s.nama, s.harga, v_urutan,
              not exists (select 1 from public.satuan where barang_id = p_id and utama));
      v_urutan := v_urutan + 1;
    end if;
  end loop;
  if not exists (select 1 from public.satuan where barang_id = p_id) then
    raise exception 'Barang harus punya harga.' using errcode = 'WR002';
  end if;
  update public.barang set diubah_pada = now() where id = p_id;
exception
  when unique_violation then
    raise exception 'Nama atau satuan ini sudah ada.' using errcode = 'WR002';
  when data_exception or integrity_constraint_violation then
    raise exception 'Nama, satuan, atau harganya belum benar.' using errcode = 'WR002';
end $$;

create function public.hapus_barang(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := privat.wajib_anggota();
begin
  update public.barang set dihapus_pada = now(), diubah_pada = now()
  where id = p_id and warung_id = v and dihapus_pada is null;
end $$;

create function public.pulihkan_barang(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := privat.wajib_anggota();
begin
  update public.barang set dihapus_pada = null, diubah_pada = now()
  where id = p_id and warung_id = v and dihapus_pada is not null;
exception when unique_violation then
  raise exception 'Sudah ada barang lain dengan nama ini.' using errcode = 'WR002';
end $$;

-- --------------------------------------------------- Fungsi: penjualan dan hutang

/*
  p = {id, cara, uang, waktu, total, pelanggan: {id, nama, wa} | null,
       baris: [{barangId, nama, jumlah, satuan, harga, banyak}]}
  Aman dikirim dua kali: nomor yang sama hanya disimpan sekali.
  Harganya tidak dibandingkan dengan daftar harga, karena penjualan tanpa internet
  memakai harga yang benar-benar dibayar pembeli.
*/
create function public.catat_penjualan(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v uuid := privat.wajib_anggota();
  v_id uuid;
  v_total bigint;
  v_uang bigint;
  v_pelanggan uuid;
begin
  -- Di sini, bukan di declare, supaya isi yang rusak ditolak (WR002) dan tidak dikirim ulang terus.
  v_id := (p ->> 'id')::uuid;
  v_uang := case when p ->> 'cara' = 'cash' then (p ->> 'uang')::bigint end;
  v_pelanggan := (p -> 'pelanggan' ->> 'id')::uuid;
  if exists (select 1 from public.penjualan where id = v_id and warung_id = v) then
    return;
  end if;
  if jsonb_typeof(p -> 'baris') is distinct from 'array' then
    raise exception 'Penjualan ini kosong.' using errcode = 'WR002';
  end if;
  select sum((b ->> 'harga')::bigint * (b ->> 'banyak')::int) into v_total from jsonb_array_elements(p -> 'baris') b;
  if v_total is null or v_total is distinct from (p ->> 'total')::bigint then
    raise exception 'Total penjualan tidak cocok.' using errcode = 'WR002';
  end if;

  if v_pelanggan is not null then
    insert into public.pelanggan (id, warung_id, nama, wa)
    values (v_pelanggan, v, trim(p -> 'pelanggan' ->> 'nama'), coalesce(p -> 'pelanggan' ->> 'wa', ''))
    on conflict (id) do nothing;
  end if;

  insert into public.penjualan (id, warung_id, oleh, cara, pelanggan_id, total, uang, kembalian, waktu)
  values (v_id, v, (select auth.uid()), p ->> 'cara', v_pelanggan, v_total, v_uang,
          coalesce(v_uang - v_total, 0), least((p ->> 'waktu')::timestamptz, now()))
  on conflict (id) do nothing;
  if not found then
    -- Dikirim bersamaan dari dua tempat: yang satunya sudah menyimpan.
    if exists (select 1 from public.penjualan where id = v_id and warung_id = v) then return; end if;
    raise exception 'Nomor penjualan sudah dipakai.' using errcode = 'WR002';
  end if;

  insert into public.baris_penjualan
    (warung_id, penjualan_id, urutan, barang_id, nama_barang, jumlah, satuan, harga, banyak)
  select v, v_id, n, (b ->> 'barangId')::uuid, b ->> 'nama', (b ->> 'jumlah')::numeric, b ->> 'satuan',
         (b ->> 'harga')::bigint, (b ->> 'banyak')::int
  from jsonb_array_elements(p -> 'baris') with ordinality as x(b, n);
exception
  when data_exception or integrity_constraint_violation then
    raise exception 'Data penjualan tidak lengkap.' using errcode = 'WR002';
end $$;

create function public.batalkan_penjualan(p_id uuid, p_waktu timestamptz) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := privat.wajib_anggota();
begin
  update public.penjualan
  set dibatalkan_pada = least(p_waktu, now()), dibatalkan_oleh = (select auth.uid()), diubah_pada = now()
  where id = p_id and warung_id = v and dibatalkan_pada is null;
  if not found and not exists (select 1 from public.penjualan where id = p_id and warung_id = v) then
    raise exception 'Penjualan ini tidak ditemukan.' using errcode = 'WR002';
  end if;
end $$;

/* p = {id, pelangganId, jumlah, cara, waktu}. Aman dikirim dua kali. */
create function public.catat_bayar_hutang(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := privat.wajib_anggota();
begin
  insert into public.bayar_hutang (id, warung_id, pelanggan_id, oleh, jumlah, cara, waktu)
  values ((p ->> 'id')::uuid, v, (p ->> 'pelangganId')::uuid, (select auth.uid()), (p ->> 'jumlah')::bigint,
          p ->> 'cara', least((p ->> 'waktu')::timestamptz, now()))
  on conflict (id) do nothing;
exception
  when data_exception or integrity_constraint_violation then
    raise exception 'Data pembayaran tidak lengkap.' using errcode = 'WR002';
end $$;

-- ------------------------------------------------------------- Fungsi: membaca

/*
  Semua yang dibutuhkan HP, atau hanya yang berubah sejak p_sejak. Bentuknya sama
  dengan src/logika/tipe.ts. `sampai` dipakai sebagai p_sejak berikutnya; mundur
  dua menit supaya perubahan yang sedang disimpan tidak terlewat.
  Penjualan cash dan QRIS hanya dua hari terakhir; hutang dikirim semua.
*/
create function public.ambil_data(p_sejak timestamptz default null) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare
  v uuid := privat.wajib_anggota();
  v_sejak timestamptz := coalesce(p_sejak, '-infinity');
begin
  return jsonb_build_object(
    'sampai', privat.iso(now() - interval '2 minutes'),
    'barang', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', b.id, 'nama', b.nama, 'stok', null, 'stokMinimum', 5, 'dihapus', b.dihapus_pada is not null,
        'satuanUtama', (select s.id from public.satuan s where s.barang_id = b.id and s.utama),
        'hargaDiubah', privat.iso((select max(s.diubah_pada) from public.satuan s where s.barang_id = b.id)),
        'satuan', (select jsonb_agg(jsonb_build_object('id', s.id, 'jumlah', trim_scale(s.jumlah), 'nama', s.nama, 'harga', s.harga)
                                    order by s.urutan)
                   from public.satuan s where s.barang_id = b.id and s.dihapus_pada is null)
      ) order by b.dibuat_pada desc)
      from public.barang b where b.warung_id = v and b.diubah_pada > v_sejak), '[]'::jsonb),
    'pelanggan', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'nama', nama, 'wa', wa))
      from public.pelanggan where warung_id = v and diubah_pada > v_sejak), '[]'::jsonb),
    'penjualan', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'waktu', privat.iso(p.waktu), 'total', p.total, 'cara', p.cara, 'uang', p.uang,
        'kembalian', p.kembalian, 'pelangganId', p.pelanggan_id, 'dibatalkan', privat.iso(p.dibatalkan_pada),
        'baris', (select jsonb_agg(jsonb_build_object(
                    'barangId', r.barang_id, 'nama', r.nama_barang, 'jumlah', trim_scale(r.jumlah),
                    'satuan', r.satuan, 'harga', r.harga, 'banyak', r.banyak) order by r.urutan)
                  from public.baris_penjualan r where r.penjualan_id = p.id)
      ) order by p.waktu)
      from public.penjualan p
      where p.warung_id = v and p.diubah_pada > v_sejak
        and (p.cara = 'hutang' or p.waktu > now() - interval '2 days')), '[]'::jsonb),
    'bayaran', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'pelangganId', pelanggan_id, 'waktu', privat.iso(waktu),
                                          'jumlah', jumlah, 'cara', cara) order by waktu)
      from public.bayar_hutang where warung_id = v and diterima_pada > v_sejak), '[]'::jsonb),
    -- Berapa kali tiap barang dibeli dalam 30 hari, untuk "Paling sering dibeli".
    'kaliDibeli', coalesce((
      select jsonb_object_agg(barang_id, kali) from (
        select r.barang_id, count(distinct r.penjualan_id) as kali
        from public.baris_penjualan r join public.penjualan p on p.id = r.penjualan_id
        where p.warung_id = v and p.waktu > now() - interval '30 days' and p.dibatalkan_pada is null
        group by r.barang_id) x), '{}'::jsonb));
end $$;

-- --------------------------------------------------------------- Izin memanggil

revoke execute on all functions in schema public from public, anon;
revoke execute on all functions in schema privat from public, anon, authenticated;
grant usage on schema privat to authenticated;
grant execute on function privat.warung_saya(), privat.wajib_anggota(), privat.iso(timestamptz) to authenticated;
grant execute on function
  public.siapa_saya(), public.buat_warung(text), public.buat_undangan(), public.pakai_undangan(text, text),
  public.cabut_anggota(uuid), public.daftar_hp(), public.simpan_barang(uuid, text, jsonb, boolean),
  public.hapus_barang(uuid), public.pulihkan_barang(uuid), public.catat_penjualan(jsonb),
  public.batalkan_penjualan(uuid, timestamptz), public.catat_bayar_hutang(jsonb), public.ambil_data(timestamptz)
to authenticated;
