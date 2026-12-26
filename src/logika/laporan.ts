import { kunciBulan, kunciHari } from "./format";
import type { Data, Penjualan } from "./tipe";

export function penjualanHari(data: Data, sekarang: string): Penjualan[] {
  const hari = kunciHari(sekarang);
  return data.penjualan
    .filter((p) => kunciHari(p.waktu) === hari)
    .sort((a, b) => b.waktu.localeCompare(a.waktu));
}

/** Yang dibatalkan tidak dihitung. Pembayaran hutang juga bukan penjualan. */
export function totalPenjualan(daftar: Penjualan[]): number {
  return daftar.reduce((n, p) => (p.dibatalkan ? n : n + p.total), 0);
}

export interface TotalBulan {
  bulan: string;
  total: number;
}

/** Bulan ini dan tiga bulan sebelumnya, yang terlama lebih dulu. */
export function empatBulan(data: Data, sekarang: string): TotalBulan[] {
  const [tahun, bulan] = kunciBulan(sekarang).split("-").map(Number) as [number, number];
  return [3, 2, 1, 0].map((mundur) => {
    const kunci = new Date(Date.UTC(tahun, bulan - 1 - mundur, 1)).toISOString().slice(0, 7);
    const daftar = data.penjualan.filter((p) => kunciBulan(p.waktu) === kunci);
    return { bulan: kunci, total: (data.awal.bulan[kunci] ?? 0) + totalPenjualan(daftar) };
  });
}

export interface Laku {
  nama: string;
  satuan: string;
  jumlah: number;
}

/** Isi Ringkasan. Di HP dihitung dari data contoh; aslinya dari laporan_bulanan di supabase/migrations. */
export interface LaporanBulanan {
  bulan: TotalBulan[];
  laku: Laku[];
}

export function palingLaku(data: Data, sekarang: string, banyak = 3): Laku[] {
  const bulan = kunciBulan(sekarang);
  const hasil = new Map<string, Laku>();
  const catat = (barangId: string, nama: string, satuan: string, jumlah: number) => {
    const kunci = `${barangId}|${satuan}`;
    const ada = hasil.get(kunci);
    hasil.set(kunci, { nama: ada?.nama ?? nama, satuan, jumlah: (ada?.jumlah ?? 0) + jumlah });
  };
  for (const a of data.awal.laku) if (a.bulan === bulan) catat(a.barangId, a.nama, a.satuan, a.jumlah);
  for (const p of data.penjualan) {
    if (p.dibatalkan || kunciBulan(p.waktu) !== bulan) continue;
    for (const b of p.baris) catat(b.barangId, b.nama, b.satuan, b.jumlah * b.banyak);
  }
  return [...hasil.values()].sort((a, b) => b.jumlah - a.jumlah).slice(0, banyak);
}

/** Berapa kali barang dibeli, untuk "Paling sering dibeli". */
export function kaliDibeli(data: Data): Map<string, number> {
  const hasil = new Map(Object.entries(data.awal.kaliDibeli));
  for (const p of data.penjualan) {
    if (p.dibatalkan) continue;
    for (const id of new Set(p.baris.map((b) => b.barangId))) hasil.set(id, (hasil.get(id) ?? 0) + 1);
  }
  return hasil;
}
