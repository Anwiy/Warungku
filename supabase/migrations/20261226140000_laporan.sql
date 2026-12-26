-- Angka untuk layar Laporan > Ringkasan. Dihitung di server, karena HP hanya
-- menyimpan penjualan cash dan QRIS dua hari terakhir.

/*
  {bulan: [{bulan: "2026-12", total}], laku: [{nama, satuan, jumlah}]}
  `bulan` = bulan ini dan tiga bulan sebelumnya, yang terlama lebih dulu.
  `laku` = tiga barang dengan jumlah terbanyak bulan ini, dipisah per satuan.
  Bulan menurut waktu Jakarta. Yang dibatalkan tidak dihitung, dan pembayaran hutang
  bukan penjualan. Aturannya sama dengan src/logika/laporan.ts.
*/
create function public.laporan_bulanan() returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare
  v uuid := privat.wajib_anggota();
  v_ini timestamp := date_trunc('month', now() at time zone 'Asia/Jakarta');
begin
  return jsonb_build_object(
    'bulan', (
      select jsonb_agg(jsonb_build_object('bulan', to_char(b.awal, 'YYYY-MM'), 'total', (
               select coalesce(sum(p.total), 0) from public.penjualan p
               where p.warung_id = v and p.dibatalkan_pada is null
                 and p.waktu >= b.awal at time zone 'Asia/Jakarta'
                 and p.waktu < (b.awal + interval '1 month') at time zone 'Asia/Jakarta')) order by b.awal)
      from generate_series(v_ini - interval '3 months', v_ini, interval '1 month') as b(awal)),
    'laku', coalesce((
      select jsonb_agg(jsonb_build_object('nama', x.nama, 'satuan', x.satuan, 'jumlah', trim_scale(x.jumlah))
                       order by x.jumlah desc, x.nama)
      from (
        select (array_agg(r.nama_barang order by p.waktu desc))[1] as nama, r.satuan, sum(r.jumlah * r.banyak) as jumlah
        from public.baris_penjualan r join public.penjualan p on p.id = r.penjualan_id
        where p.warung_id = v and p.dibatalkan_pada is null and p.waktu >= v_ini at time zone 'Asia/Jakarta'
        group by r.barang_id, r.satuan
        order by 3 desc, 1
        limit 3) x), '[]'::jsonb));
end $$;

revoke execute on function public.laporan_bulanan() from public, anon;
grant execute on function public.laporan_bulanan() to authenticated;
