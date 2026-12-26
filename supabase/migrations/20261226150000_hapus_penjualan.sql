-- Pemilik bisa menghapus penjualan dari Laporan > Riwayat. Pembantu tidak bisa.
--
-- Barisnya tidak benar-benar dibuang: hanya ditandai, dengan siapa dan kapan. Yang dihapus
-- sekaligus ditandai batal, jadi total, hutang, dan barang paling laku tidak menghitungnya,
-- juga di HP yang aplikasinya belum diperbarui.

alter table public.penjualan
  add column dihapus_pada timestamptz,
  add column dihapus_oleh uuid,
  add constraint penjualan_dihapus_batal check (dihapus_pada is null or dibatalkan_pada is not null);

/* Aman dikirim dua kali. */
create function public.hapus_penjualan(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := privat.wajib_anggota();
begin
  if not exists (select 1 from public.anggota
                 where user_id = (select auth.uid()) and peran = 'pemilik' and dicabut_pada is null) then
    raise exception 'Hanya pemilik yang bisa menghapus penjualan.' using errcode = 'WR003';
  end if;
  update public.penjualan
  set dihapus_pada = now(), dihapus_oleh = (select auth.uid()), diubah_pada = now(),
      dibatalkan_pada = coalesce(dibatalkan_pada, now()),
      dibatalkan_oleh = case when dibatalkan_pada is null then (select auth.uid()) else dibatalkan_oleh end
  where id = p_id and warung_id = v and dihapus_pada is null;
  if not found and not exists (select 1 from public.penjualan where id = p_id and warung_id = v) then
    -- Biasanya baru dijual di HP ini dan masih menunggu dikirim.
    raise exception 'Penjualan ini belum sampai di server. Coba lagi sebentar.' using errcode = 'WR002';
  end if;
end $$;

revoke execute on function public.hapus_penjualan(uuid) from public, anon;
grant execute on function public.hapus_penjualan(uuid) to authenticated;

-- Sama dengan yang di 20261224000000_awal.sql, ditambah `dihapus` di penjualan.
/*
  Semua yang dibutuhkan HP, atau hanya yang berubah sejak p_sejak. Bentuknya sama
  dengan src/logika/tipe.ts. `sampai` dipakai sebagai p_sejak berikutnya; mundur
  dua menit supaya perubahan yang sedang disimpan tidak terlewat.
  Penjualan yang dihapus tetap dikirim dengan `dihapus`, supaya hilang juga dari HP lain.
  Penjualan cash dan QRIS hanya dua hari terakhir; hutang dikirim semua.
*/
create or replace function public.ambil_data(p_sejak timestamptz default null) returns jsonb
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
        'dihapus', p.dihapus_pada is not null,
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
