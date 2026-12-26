-- Menguji aturan database. Aman dijalankan di SQL Editor Supabase: semuanya dibatalkan
-- di akhir (rollback). Kalau ada yang salah, berhenti dengan pesan "GAGAL: ...".

begin;

create schema uji;

-- Bertindak sebagai seorang pengguna aplikasi.
create function uji.jadi(p_id uuid, p_anonim boolean default false) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_id, 'role', 'authenticated', 'is_anonymous', p_anonim)::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function uji.admin() returns void language plpgsql as $$
begin
  perform set_config('role', 'none', true);
  perform set_config('request.jwt.claims', '', true);
end $$;
create function uji.sama(p_nama text, p_hasil anyelement, p_harus anyelement) returns void language plpgsql as $$
begin
  if p_hasil is distinct from p_harus then
    raise exception 'GAGAL: % (hasil %, seharusnya %)', p_nama, p_hasil, p_harus;
  end if;
  -- Dihitung di pengaturan, bukan tabel: SQL Editor menambahkan perintah RLS untuk setiap tabel baru.
  perform set_config('uji.lulus', (coalesce(nullif(current_setting('uji.lulus', true), ''), '0')::int + 1)::text, true);
end $$;
-- Perintah ini harus ditolak dengan kode galat p_kode.
create function uji.tolak(p_nama text, p_sql text, p_kode text) returns void language plpgsql as $$
declare v_kode text := 'tidak ditolak';
begin
  begin
    execute p_sql;
  exception when others then
    v_kode := sqlstate;
  end;
  perform uji.sama(p_nama, v_kode, p_kode);
end $$;
create function uji.jual(p_id text, p_isi jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object(
    'id', p_id, 'cara', 'cash', 'uang', 50000, 'total', 24500, 'waktu', now(), 'pelanggan', null,
    'baris', jsonb_build_array(
      jsonb_build_object('barangId', 'b1000000-0000-4000-8000-000000000001', 'nama', 'Mi instan goreng',
                         'jumlah', 1, 'satuan', 'bungkus', 'harga', 3500, 'banyak', 3),
      jsonb_build_object('barangId', 'b1000000-0000-4000-8000-000000000002', 'nama', 'Telur ayam',
                         'jumlah', 0.5, 'satuan', 'kg', 'harga', 14000, 'banyak', 1))) || p_isi
$$;
grant usage on schema uji to authenticated, anon;

-- a1 = pemilik A, a2 = HP pembantu A, b1 = pemilik B, c1 = orang asing, c2 = orang asing anonim
insert into auth.users (id) values
  ('a1000000-0000-4000-8000-000000000001'), ('a1000000-0000-4000-8000-000000000002'),
  ('b1000000-0000-4000-8000-0000000000b1'), ('c1000000-0000-4000-8000-000000000001'),
  ('c1000000-0000-4000-8000-000000000002');

-- ------------------------------------------------------------------ Warung baru
do $$
declare v jsonb;
begin
  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  perform uji.sama('belum punya warung', public.siapa_saya(), null::jsonb);
  perform uji.tolak('nama warung kosong', $q$select public.buat_warung('  ')$q$, 'WR002');
  v := public.buat_warung(' Warung A ');
  perform uji.sama('pemilik', v -> 'saya' ->> 'peran', 'pemilik');
  perform uji.sama('nama warung dirapikan', v -> 'warung' ->> 'nama', 'Warung A');
  perform uji.sama('membuat lagi tidak membuat warung kedua', public.buat_warung('Lain'), v);
  perform uji.jadi('b1000000-0000-4000-8000-0000000000b1');
  perform public.buat_warung('Warung B');
  perform uji.jadi('c1000000-0000-4000-8000-000000000002', true);
  perform uji.tolak('HP tanpa Google tidak bisa membuat warung', $q$select public.buat_warung('X')$q$, 'WR003');
  perform uji.admin();
end $$;

-- ------------------------------------------------------------- Barang dan harga
do $$
declare v jsonb;
begin
  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  perform public.simpan_barang('b1000000-0000-4000-8000-000000000001', 'Mi instan goreng',
    '[{"id":"d1000000-0000-4000-8000-000000000001","jumlah":1,"nama":"bungkus","harga":3500}]', true);
  perform public.simpan_barang('b1000000-0000-4000-8000-000000000002', 'Telur ayam',
    '[{"id":"d1000000-0000-4000-8000-000000000002","jumlah":1,"nama":"kg","harga":28000},
      {"id":"d1000000-0000-4000-8000-000000000003","jumlah":0.5,"nama":"kg","harga":14000}]', true);
  perform uji.sama('satu satuan utama',
    (select string_agg(jumlah::text, ',') from public.satuan where utama and barang_id = 'b1000000-0000-4000-8000-000000000002'), '1.000');
  perform uji.tolak('nama barang kembar', $q$select public.simpan_barang(gen_random_uuid(), 'telur AYAM',
    jsonb_build_array(jsonb_build_object('id', gen_random_uuid(), 'jumlah', 1, 'nama', 'kg', 'harga', 1)), true)$q$, 'WR002');
  perform uji.tolak('satuan kembar', $q$select public.simpan_barang('b1000000-0000-4000-8000-000000000002', 'Telur ayam',
    jsonb_build_array(jsonb_build_object('id', gen_random_uuid(), 'jumlah', 0.5, 'nama', 'KG', 'harga', 1)), false)$q$, 'WR002');
  perform uji.tolak('harga nol', $q$select public.simpan_barang('b1000000-0000-4000-8000-000000000001', 'Mi',
    '[{"id":"d1000000-0000-4000-8000-000000000001","jumlah":1,"nama":"bungkus","harga":0}]', false)$q$, 'WR002');
  perform uji.tolak('barang tanpa harga', $q$select public.simpan_barang(gen_random_uuid(), 'Kosong', '[]', true)$q$, 'WR002');
  perform uji.sama('yang ditolak tidak tertinggal', (select count(*) from public.barang), 2::bigint);
  -- Menekan Simpan lagi sesudah sinyal putus.
  perform public.simpan_barang('b1000000-0000-4000-8000-000000000001', 'Mi instan goreng',
    '[{"id":"d1000000-0000-4000-8000-000000000001","jumlah":1,"nama":"bungkus","harga":3500}]', true);
  perform uji.sama('barang baru dikirim dua kali = satu', (select count(*) from public.barang), 2::bigint);
  perform uji.sama('harga sama tidak dicatat lagi', (select count(*) from public.riwayat_harga), 3::bigint);
  perform uji.admin();
end $$;

-- ----------------------------------------------------------------- HP pembantu
do $$
declare v jsonb; v_kode text; v_lama text;
begin
  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  v_lama := public.buat_undangan() ->> 'kode';
  v_kode := public.buat_undangan() ->> 'kode';
  perform uji.sama('kode 6 angka', v_kode ~ '^\d{6}$', true);
  perform uji.tolak('kode tidak bisa dibaca', 'select * from public.undangan', '42501');

  perform uji.jadi('a1000000-0000-4000-8000-000000000002', true);
  if v_lama <> v_kode then
    perform uji.sama('kode lama mati saat ada yang baru', public.pakai_undangan(v_lama, 'HP Dewi') ? 'salah', true);
  end if;
  perform uji.sama('nama wajib', public.pakai_undangan(v_kode, ' ') ->> 'salah', 'Nama belum diisi.');
  v := public.pakai_undangan(v_kode, 'HP Dewi');
  perform uji.sama('pembantu tersambung', v -> 'saya' ->> 'peran', 'pembantu');
  perform uji.sama('ke warung yang benar', v -> 'warung' ->> 'nama', 'Warung A');

  perform uji.jadi('c1000000-0000-4000-8000-000000000001');
  perform uji.sama('kode hanya sekali pakai', public.pakai_undangan(v_kode, 'Asing') ? 'salah', true);

  -- Pembantu boleh mengubah harga, tapi tidak mengatur HP.
  perform uji.jadi('a1000000-0000-4000-8000-000000000002', true);
  perform public.simpan_barang('b1000000-0000-4000-8000-000000000002', 'Telur ayam',
    '[{"id":"d1000000-0000-4000-8000-000000000002","jumlah":1,"nama":"kg","harga":29000}]', false);
  perform uji.sama('harga 1 kg berubah', (select harga from public.satuan where id = 'd1000000-0000-4000-8000-000000000002'), 29000::bigint);
  perform uji.sama('harga ½ kg tetap', (select harga from public.satuan where id = 'd1000000-0000-4000-8000-000000000003'), 14000::bigint);
  perform uji.sama('riwayat: siapa, lama, baru',
    (select oleh || '|' || harga_lama || '|' || harga_baru from public.riwayat_harga where harga_lama is not null),
    'a1000000-0000-4000-8000-000000000002|28000|29000');
  perform uji.tolak('pembantu tidak bisa membuat kode', 'select public.buat_undangan()', 'WR003');
  perform uji.tolak('pembantu tidak bisa mencabut HP', $q$select public.cabut_anggota('a1000000-0000-4000-8000-000000000001')$q$, 'WR003');
  perform uji.sama('pembantu melihat daftar HP', jsonb_array_length(public.daftar_hp()), 2);
  perform uji.sama('pemilik di atas', public.daftar_hp() -> 0 ->> 'peran', 'pemilik');
  perform uji.admin();
end $$;

-- ------------------------------------------------------------------- Penjualan
do $$
declare v public.penjualan; sari jsonb := '{"id":"e1000000-0000-4000-8000-000000000001","nama":"Bu Sari","wa":""}';
begin
  perform uji.jadi('a1000000-0000-4000-8000-000000000002', true);
  perform public.catat_penjualan(uji.jual('f1000000-0000-4000-8000-000000000001'));
  perform public.catat_penjualan(uji.jual('f1000000-0000-4000-8000-000000000001'));
  perform uji.sama('dikirim dua kali = satu', (select count(*) from public.penjualan), 1::bigint);
  perform uji.sama('dua baris', (select count(*) from public.baris_penjualan), 2::bigint);
  select * into v from public.penjualan;
  perform uji.sama('24500, 50000, 25500', array[v.total, v.uang, v.kembalian], array[24500, 50000, 25500]::bigint[]);
  perform uji.sama('tahu siapa yang menjual', v.oleh, 'a1000000-0000-4000-8000-000000000002'::uuid);
  perform uji.sama('nama pembeli boleh kosong', v.pelanggan_id, null::uuid);

  perform uji.tolak('total tidak cocok', $q$select public.catat_penjualan(uji.jual(gen_random_uuid()::text, '{"total":20000}'))$q$, 'WR002');
  perform uji.tolak('uang kurang', $q$select public.catat_penjualan(uji.jual(gen_random_uuid()::text, '{"uang":20000}'))$q$, 'WR002');
  perform uji.tolak('cash tanpa uang', $q$select public.catat_penjualan(uji.jual(gen_random_uuid()::text, '{"uang":null}'))$q$, 'WR002');
  perform uji.tolak('hutang tanpa orang', $q$select public.catat_penjualan(uji.jual(gen_random_uuid()::text, '{"cara":"hutang","uang":null}'))$q$, 'WR002');
  perform uji.tolak('tanpa barang', $q$select public.catat_penjualan(uji.jual(gen_random_uuid()::text, '{"baris":[]}'))$q$, 'WR002');
  perform uji.tolak('nomor bukan uuid', $q$select public.catat_penjualan(uji.jual('abc'))$q$, 'WR002');
  perform uji.sama('yang ditolak tidak tersimpan', (select count(*) from public.penjualan), 1::bigint);

  -- Jam HP yang terlalu cepat tidak membuat penjualan di masa depan.
  perform public.catat_penjualan(uji.jual('f1000000-0000-4000-8000-000000000002',
    jsonb_build_object('cara', 'qris', 'uang', null, 'waktu', now() + interval '3 days')));
  perform uji.sama('waktu tidak di masa depan', (select waktu <= now() from public.penjualan where cara = 'qris'), true);

  -- Cash dengan nama bukan hutang; hutang harus dengan nama. Harga lama tetap diterima.
  perform public.catat_penjualan(uji.jual('f1000000-0000-4000-8000-000000000003', jsonb_build_object('pelanggan', sari)));
  perform public.catat_penjualan(uji.jual('f1000000-0000-4000-8000-000000000004',
    jsonb_build_object('pelanggan', sari, 'cara', 'hutang', 'uang', null)));
  perform uji.sama('orangnya disimpan sekali', (select count(*) from public.pelanggan), 1::bigint);
  perform uji.sama('hanya satu hutang', (select sum(total) from public.penjualan where cara = 'hutang'), 24500::numeric);

  perform public.catat_bayar_hutang('{"id":"a9000000-0000-4000-8000-000000000001","pelangganId":"e1000000-0000-4000-8000-000000000001","jumlah":10000,"cara":"cash","waktu":"2026-12-24T07:00:00Z"}');
  perform public.catat_bayar_hutang('{"id":"a9000000-0000-4000-8000-000000000001","pelangganId":"e1000000-0000-4000-8000-000000000001","jumlah":10000,"cara":"cash","waktu":"2026-12-24T07:00:00Z"}');
  perform uji.sama('bayar dikirim dua kali = satu', (select count(*) from public.bayar_hutang), 1::bigint);
  perform uji.tolak('bayar nol', $q$select public.catat_bayar_hutang(jsonb_build_object('id', gen_random_uuid(),
    'pelangganId', 'e1000000-0000-4000-8000-000000000001', 'jumlah', 0, 'cara', 'cash', 'waktu', now()))$q$, 'WR002');

  -- Pemilik membatalkan penjualan pembantu, dua kali.
  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  perform public.batalkan_penjualan('f1000000-0000-4000-8000-000000000002', now() - interval '1 minute');
  perform public.batalkan_penjualan('f1000000-0000-4000-8000-000000000002', now());
  select * into v from public.penjualan where id = 'f1000000-0000-4000-8000-000000000002';
  perform uji.sama('batal ditandai sekali, catatan tetap ada', v.dibatalkan_pada, now() - interval '1 minute');
  perform uji.sama('tahu siapa yang membatalkan', v.dibatalkan_oleh, 'a1000000-0000-4000-8000-000000000001'::uuid);
  perform uji.tolak('batal yang tidak ada', 'select public.batalkan_penjualan(gen_random_uuid(), now())', 'WR002');
  perform uji.admin();
end $$;

-- ------------------------------------------------------------------- ambil_data
do $$
declare v jsonb; p jsonb;
begin
  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  v := public.ambil_data();
  perform uji.sama('semua bagian ada', (select string_agg(k, ',' order by k) from jsonb_object_keys(v) k),
    'barang,bayaran,kaliDibeli,pelanggan,penjualan,sampai');
  perform uji.sama('jumlah isi', array[jsonb_array_length(v -> 'barang'), jsonb_array_length(v -> 'penjualan'),
    jsonb_array_length(v -> 'pelanggan'), jsonb_array_length(v -> 'bayaran')], array[2, 4, 1, 1]);
  select b into p from jsonb_array_elements(v -> 'barang') b where b ->> 'nama' = 'Telur ayam';
  perform uji.sama('bentuk barang', p - 'hargaDiubah', '{"id":"b1000000-0000-4000-8000-000000000002","nama":"Telur ayam","stok":null,
    "stokMinimum":5,"dihapus":false,"satuanUtama":"d1000000-0000-4000-8000-000000000002","satuan":[
    {"id":"d1000000-0000-4000-8000-000000000002","jumlah":1,"nama":"kg","harga":29000},
    {"id":"d1000000-0000-4000-8000-000000000003","jumlah":0.5,"nama":"kg","harga":14000}]}'::jsonb);
  perform uji.sama('bentuk waktu', (p ->> 'hargaDiubah') ~ '^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$', true);
  select x into p from jsonb_array_elements(v -> 'penjualan') x where x ->> 'id' = 'f1000000-0000-4000-8000-000000000001';
  perform uji.sama('bentuk penjualan', p - 'waktu' - 'baris',
    '{"id":"f1000000-0000-4000-8000-000000000001","total":24500,"cara":"cash","uang":50000,"kembalian":25500,"pelangganId":null,"dibatalkan":null,"dihapus":false}'::jsonb);
  perform uji.sama('bentuk baris', p -> 'baris' -> 1,
    '{"barangId":"b1000000-0000-4000-8000-000000000002","nama":"Telur ayam","jumlah":0.5,"satuan":"kg","harga":14000,"banyak":1}'::jsonb);
  perform uji.sama('kali dibeli tanpa yang batal', v -> 'kaliDibeli' ->> 'b1000000-0000-4000-8000-000000000001', '3');

  perform uji.sama('sebagian: yang baru ikut', jsonb_array_length(public.ambil_data(now() - interval '1 second') -> 'barang'), 2);
  v := public.ambil_data(now() + interval '1 second');
  perform uji.sama('sebagian: yang lama tidak ikut', array[jsonb_array_length(v -> 'barang'), jsonb_array_length(v -> 'penjualan'),
    jsonb_array_length(v -> 'pelanggan'), jsonb_array_length(v -> 'bayaran')], array[0, 0, 0, 0]);

  perform public.hapus_barang('b1000000-0000-4000-8000-000000000001');
  perform uji.sama('barang dihapus ikut terkirim',
    (select b ->> 'dihapus' from jsonb_array_elements(public.ambil_data() -> 'barang') b where b ->> 'nama' = 'Mi instan goreng'), 'true');
  perform uji.sama('penjualan lama tetap ada', (select count(*) from public.baris_penjualan where nama_barang = 'Mi instan goreng'), 4::bigint);
  perform uji.tolak('barang terhapus tidak bisa diubah', $q$select public.simpan_barang('b1000000-0000-4000-8000-000000000001', 'Mi',
    '[{"id":"d1000000-0000-4000-8000-000000000001","jumlah":1,"nama":"bungkus","harga":1}]', false)$q$, 'WR002');
  perform public.pulihkan_barang('b1000000-0000-4000-8000-000000000001');
  perform uji.sama('barang dipulihkan', (select dihapus_pada from public.barang where nama = 'Mi instan goreng'), null::timestamptz);
  perform uji.admin();

  -- Penjualan cash lama tidak dikirim, hutang lama tetap dikirim.
  update public.penjualan set waktu = now() - interval '10 days'
  where id in ('f1000000-0000-4000-8000-000000000001', 'f1000000-0000-4000-8000-000000000004');
  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  perform uji.sama('hanya hutang yang dikirim walau lama',
    (select count(*) from jsonb_array_elements(public.ambil_data() -> 'penjualan') x
     where x ->> 'id' in ('f1000000-0000-4000-8000-000000000001', 'f1000000-0000-4000-8000-000000000004')), 1::bigint);
  perform uji.admin();
end $$;

-- -------------------------------------------------------------- laporan_bulanan
do $$
declare v jsonb; v_ini timestamptz := date_trunc('month', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
begin
  -- 1 = tepat awal bulan ini, 4 = sedetik sebelumnya (bulan lalu), 2 = dibatalkan, 3 = sekarang.
  update public.penjualan set waktu = v_ini where id = 'f1000000-0000-4000-8000-000000000001';
  update public.penjualan set waktu = v_ini - interval '1 second' where id = 'f1000000-0000-4000-8000-000000000004';
  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  v := public.laporan_bulanan();
  perform uji.sama('empat bulan, yang terlama dulu', (select string_agg(b ->> 'total', ',' order by n)
    from jsonb_array_elements(v -> 'bulan') with ordinality as x(b, n)), '0,0,24500,49000');
  perform uji.sama('bulan ini menurut Jakarta', v -> 'bulan' -> 3 ->> 'bulan', to_char(now() at time zone 'Asia/Jakarta', 'YYYY-MM'));
  perform uji.sama('paling laku bulan ini', v -> 'laku',
    '[{"nama":"Mi instan goreng","satuan":"bungkus","jumlah":6},{"nama":"Telur ayam","satuan":"kg","jumlah":1}]'::jsonb);
  perform uji.jadi('a1000000-0000-4000-8000-000000000002', true);
  perform uji.sama('pembantu melihat laporan yang sama', public.laporan_bulanan(), v);
  perform uji.admin();
end $$;

-- ------------------------------------------------- Warung lain dan orang asing
do $$
declare t text; siapa uuid;
begin
  foreach siapa in array array['b1000000-0000-4000-8000-0000000000b1', 'c1000000-0000-4000-8000-000000000001',
                               'c1000000-0000-4000-8000-000000000002']::uuid[] loop
    perform uji.jadi(siapa, siapa = 'c1000000-0000-4000-8000-000000000002');
    foreach t in array array['barang', 'satuan', 'riwayat_harga', 'pelanggan', 'penjualan', 'baris_penjualan', 'bayar_hutang'] loop
      execute format('select uji.sama(%L, (select count(*) from public.%I), 0::bigint)', t || ' tidak terlihat oleh ' || siapa, t);
    end loop;
    perform uji.sama('hanya warung sendiri: ' || siapa, (select count(*) from public.warung where nama = 'Warung A'), 0::bigint);
    perform uji.sama('hanya anggota sendiri: ' || siapa, (select count(*) from public.anggota where nama = 'HP Dewi'), 0::bigint);
  end loop;

  foreach siapa in array array['c1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000002']::uuid[] loop
    perform uji.jadi(siapa, siapa = 'c1000000-0000-4000-8000-000000000002');
    perform uji.tolak('asing: ambil_data', 'select public.ambil_data()', 'WR001');
    perform uji.tolak('asing: laporan', 'select public.laporan_bulanan()', 'WR001');
    perform uji.tolak('asing: jual', $q$select public.catat_penjualan(uji.jual(gen_random_uuid()::text))$q$, 'WR001');
    perform uji.tolak('asing: hapus penjualan', $q$select public.hapus_penjualan('f1000000-0000-4000-8000-000000000003')$q$, 'WR001');
    perform uji.tolak('asing: daftar HP', 'select public.daftar_hp()', 'WR001');
    perform uji.tolak('asing: buat kode', 'select public.buat_undangan()', 'WR001');
  end loop;

  -- Pemilik B memakai nomor milik warung A.
  perform uji.jadi('b1000000-0000-4000-8000-0000000000b1');
  perform uji.sama('ambil_data B kosong', jsonb_array_length(public.ambil_data() -> 'barang'), 0);
  perform uji.sama('kaliDibeli B kosong', public.ambil_data() -> 'kaliDibeli', '{}'::jsonb);
  perform uji.sama('laporan B kosong', (select sum((b ->> 'total')::bigint) from jsonb_array_elements(public.laporan_bulanan() -> 'bulan') b), 0::numeric);
  perform uji.sama('paling laku B kosong', public.laporan_bulanan() -> 'laku', '[]'::jsonb);
  perform uji.sama('B hanya melihat HP sendiri', jsonb_array_length(public.daftar_hp()), 1);
  perform uji.tolak('B mengubah harga A', $q$select public.simpan_barang('b1000000-0000-4000-8000-000000000001', 'Mi',
    '[{"id":"d1000000-0000-4000-8000-000000000001","jumlah":1,"nama":"bungkus","harga":1}]', false)$q$, 'WR002');
  perform uji.tolak('B menimpa barang A sebagai baru', $q$select public.simpan_barang('b1000000-0000-4000-8000-000000000001', 'Mi',
    '[{"id":"d1000000-0000-4000-8000-000000000001","jumlah":1,"nama":"bungkus","harga":1}]', true)$q$, 'WR002');
  perform uji.tolak('B memakai nomor satuan A', $q$select public.simpan_barang(gen_random_uuid(), 'Baru',
    '[{"id":"d1000000-0000-4000-8000-000000000001","jumlah":1,"nama":"bungkus","harga":1}]', true)$q$, 'WR002');
  perform uji.tolak('B menjual barang A', $q$select public.catat_penjualan(uji.jual(gen_random_uuid()::text))$q$, 'WR002');
  perform uji.tolak('B memakai nomor penjualan A', $q$select public.catat_penjualan(uji.jual('f1000000-0000-4000-8000-000000000001'))$q$, 'WR002');
  perform uji.tolak('B membatalkan penjualan A', $q$select public.batalkan_penjualan('f1000000-0000-4000-8000-000000000001', now())$q$, 'WR002');
  perform uji.tolak('B menghapus penjualan A', $q$select public.hapus_penjualan('f1000000-0000-4000-8000-000000000003')$q$, 'WR002');
  perform uji.tolak('B mencatat bayar untuk orang A', $q$select public.catat_bayar_hutang(jsonb_build_object('id', gen_random_uuid(),
    'pelangganId', 'e1000000-0000-4000-8000-000000000001', 'jumlah', 1, 'cara', 'cash', 'waktu', now()))$q$, 'WR002');
  perform public.hapus_barang('b1000000-0000-4000-8000-000000000001');
  perform public.cabut_anggota('a1000000-0000-4000-8000-000000000002');
  perform uji.admin();
  perform uji.sama('barang A tidak terhapus oleh B',
    (select dihapus_pada from public.barang where id = 'b1000000-0000-4000-8000-000000000001'), null::timestamptz);
  perform uji.sama('harga A tidak berubah oleh B',
    (select harga from public.satuan where id = 'd1000000-0000-4000-8000-000000000001'), 3500::bigint);
  perform uji.sama('HP A tidak dicabut oleh B',
    (select dicabut_pada from public.anggota where user_id = 'a1000000-0000-4000-8000-000000000002'), null::timestamptz);
end $$;

-- ------------------------------------------ Tabel tidak bisa ditulis langsung
do $$
declare t text;
begin
  foreach t in array array['warung', 'anggota', 'undangan', 'barang', 'satuan', 'riwayat_harga', 'pelanggan',
                           'penjualan', 'baris_penjualan', 'bayar_hutang'] loop
    perform uji.jadi('a1000000-0000-4000-8000-000000000001');
    perform uji.tolak('tulis langsung: ' || t, format('insert into public.%I default values', t), '42501');
    perform uji.tolak('ubah langsung: ' || t, format('update public.%I set warung_id = warung_id', t), case when t = 'warung' then '42703' else '42501' end);
    perform uji.tolak('hapus langsung: ' || t, format('delete from public.%I', t), '42501');
    perform set_config('role', 'anon', true);
    perform uji.tolak('tanpa masuk, baca: ' || t, format('select * from public.%I', t), '42501');
    perform uji.admin();
  end loop;
  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  perform uji.tolak('ubah nama warung langsung', $q$update public.warung set nama = 'x'$q$, '42501');
  perform uji.tolak('percobaan kode tersembunyi', 'select * from privat.percobaan_kode', '42501');
  perform uji.tolak('fungsi dalam tidak bisa dipanggil', 'select privat.wajib_pemilik()', '42501');

  perform set_config('role', 'anon', true);
  foreach t in array array['siapa_saya()', $q$buat_warung('x')$q$, 'buat_undangan()', $q$pakai_undangan('1', 'x')$q$,
    'cabut_anggota(gen_random_uuid())', 'daftar_hp()', $q$simpan_barang(gen_random_uuid(), 'x', '[]', true)$q$,
    'hapus_barang(gen_random_uuid())', 'pulihkan_barang(gen_random_uuid())', $q$catat_penjualan('{}')$q$,
    'batalkan_penjualan(gen_random_uuid(), now())', $q$catat_bayar_hutang('{}')$q$, 'ambil_data()',
    'laporan_bulanan()', 'hapus_penjualan(gen_random_uuid())'] loop
    perform uji.tolak('tanpa masuk: ' || t, 'select public.' || t, '42501');
  end loop;
  perform uji.admin();
end $$;

-- ------------------------------------------- Menghapus penjualan: hanya pemilik
do $$
declare v public.penjualan; v_batal public.penjualan; x jsonb; v_total bigint;
begin
  perform uji.jadi('a1000000-0000-4000-8000-000000000002', true);
  v_total := (public.laporan_bulanan() -> 'bulan' -> 3 ->> 'total')::bigint;
  -- f3 dijual oleh HP pembantu ini sendiri: tetap tidak boleh dihapusnya.
  perform uji.tolak('pembantu tidak bisa menghapus penjualan',
    $q$select public.hapus_penjualan('f1000000-0000-4000-8000-000000000003')$q$, 'WR003');
  perform uji.tolak('pembantu tidak bisa menghapus langsung',
    $q$update public.penjualan set dihapus_pada = now() where id = 'f1000000-0000-4000-8000-000000000003'$q$, '42501');
  perform uji.sama('belum ada yang terhapus', (select count(*) from public.penjualan where dihapus_pada is not null), 0::bigint);

  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  select * into v_batal from public.penjualan where id = 'f1000000-0000-4000-8000-000000000002';
  perform public.hapus_penjualan('f1000000-0000-4000-8000-000000000003');
  perform public.hapus_penjualan('f1000000-0000-4000-8000-000000000003');
  perform public.hapus_penjualan('f1000000-0000-4000-8000-000000000004');
  perform public.hapus_penjualan('f1000000-0000-4000-8000-000000000002');
  perform uji.tolak('hapus yang tidak ada', 'select public.hapus_penjualan(gen_random_uuid())', 'WR002');
  select * into v from public.penjualan where id = 'f1000000-0000-4000-8000-000000000003';
  perform uji.sama('tahu siapa yang menghapus', v.dihapus_oleh, 'a1000000-0000-4000-8000-000000000001'::uuid);
  perform uji.sama('barisnya tetap ada di server', (select count(*) from public.baris_penjualan where penjualan_id = v.id), 2::bigint);
  perform uji.sama('tidak dihitung di Ringkasan', (public.laporan_bulanan() -> 'bulan' -> 3 ->> 'total')::bigint, v_total - 24500);
  perform uji.sama('hutang dari penjualan itu hilang',
    (select count(*) from public.penjualan where cara = 'hutang' and dibatalkan_pada is null), 0::bigint);
  select * into v from public.penjualan where id = v_batal.id;
  perform uji.sama('catatan pembatalan sebelumnya tidak berubah',
    row(v.dibatalkan_pada, v.dibatalkan_oleh)::text, row(v_batal.dibatalkan_pada, v_batal.dibatalkan_oleh)::text);

  -- HP pembantu diberi tahu, dan mengirim ulang penjualannya tidak menghidupkannya lagi.
  perform uji.jadi('a1000000-0000-4000-8000-000000000002', true);
  perform public.catat_penjualan(uji.jual('f1000000-0000-4000-8000-000000000003'));
  perform public.batalkan_penjualan('f1000000-0000-4000-8000-000000000003', now());
  select p into x from jsonb_array_elements(public.ambil_data(now() - interval '1 second') -> 'penjualan') p
  where p ->> 'id' = 'f1000000-0000-4000-8000-000000000003';
  perform uji.sama('HP lain tahu penjualannya dihapus', x ->> 'dihapus', 'true');
  -- Aplikasi versi lama belum mengenal "dihapus"; di sana tampil sebagai dibatalkan.
  perform uji.sama('dihapus juga berarti dibatalkan', x ->> 'dibatalkan' is not null, true);
  perform uji.admin();
end $$;

-- --------------------------------------------------- Kode salah, HP yang dicabut
do $$
declare v_kode text; v_salah text;
begin
  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  v_kode := public.buat_undangan() ->> 'kode';
  v_salah := lpad(((v_kode::int + 1) % 1000000)::text, 6, '0');
  perform uji.admin();

  update public.undangan set kedaluwarsa_pada = now() where dipakai_oleh is null;
  delete from privat.percobaan_kode;
  perform uji.jadi('c1000000-0000-4000-8000-000000000002', true);
  perform uji.sama('kode kedaluwarsa', public.pakai_undangan(v_kode, 'Asing') ->> 'salah', 'Kodenya salah atau sudah tidak berlaku.');
  perform uji.admin();

  update public.undangan set kedaluwarsa_pada = now() + interval '5 minutes' where dipakai_oleh is null
    and id = (select id from public.undangan where kode_hash = encode(sha256(convert_to(v_kode, 'UTF8')), 'hex') and dipakai_oleh is null limit 1);
  perform uji.jadi('c1000000-0000-4000-8000-000000000002', true);
  for i in 1..4 loop perform public.pakai_undangan(v_salah, 'Asing'); end loop;
  perform uji.sama('sesudah 5 kali salah, kode benar pun ditahan', public.pakai_undangan(v_kode, 'Asing') ->> 'salah',
    'Terlalu banyak kode salah. Coba lagi 15 menit lagi.');

  perform uji.jadi('a1000000-0000-4000-8000-000000000001');
  perform public.cabut_anggota('a1000000-0000-4000-8000-000000000002');
  perform public.cabut_anggota('a1000000-0000-4000-8000-000000000001');
  perform uji.sama('pemilik tidak bisa mencabut diri sendiri', jsonb_array_length(public.daftar_hp()), 1);
  perform uji.jadi('a1000000-0000-4000-8000-000000000002', true);
  perform uji.tolak('HP dicabut: ambil_data', 'select public.ambil_data()', 'WR001');
  perform uji.tolak('HP dicabut: hapus penjualan', $q$select public.hapus_penjualan('f1000000-0000-4000-8000-000000000001')$q$, 'WR001');
  perform uji.tolak('HP dicabut: jual', $q$select public.catat_penjualan(uji.jual(gen_random_uuid()::text))$q$, 'WR001');
  perform uji.sama('HP dicabut: tidak melihat harga', (select count(*) from public.satuan), 0::bigint);
  perform uji.sama('HP dicabut: siapa_saya kosong', public.siapa_saya(), null::jsonb);
  perform uji.sama('HP dicabut boleh kembali dengan kode baru', public.pakai_undangan(v_kode, 'HP Dewi lagi') -> 'saya' ->> 'nama', 'HP Dewi lagi');
  perform uji.admin();
end $$;

select current_setting('uji.lulus') || ' pemeriksaan lulus' as hasil;

rollback;
