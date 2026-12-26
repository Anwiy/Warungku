import type { Data } from "@/logika/tipe";
import type { Perubahan } from "./api";

/** Data warung yang belum punya apa-apa. */
export function dataKosong(): Data {
  return {
    versi: 1, barang: [], keranjang: [], penjualan: [], pelanggan: [], bayaran: [], riwayatHarga: [],
    awal: { bulan: {}, laku: [], kaliDibeli: {} },
  };
}

const DUA_HARI = 2 * 24 * 3600_000;

/**
 * Memasukkan perubahan dari server ke data di HP. Yang dari server menang, tapi catatan
 * yang belum terkirim tetap ada karena server belum mengenal nomornya.
 */
export function gabung(data: Data, baru: Perubahan, sekarang: number): Data {
  const lama = new Map(data.penjualan.map((p) => [p.id, p]));
  const dihapus = new Set(baru.penjualan.filter((p) => p.dihapus).map((p) => p.id));
  const penjualan = satukan(
    data.penjualan,
    // Pembatalan yang belum terkirim jangan sampai hidup lagi.
    baru.penjualan.map((p) => ({ ...p, dibatalkan: p.dibatalkan ?? lama.get(p.id)?.dibatalkan ?? null })),
  ).filter((p) => !dihapus.has(p.id) && (p.cara === "hutang" || sekarang - Date.parse(p.waktu) < DUA_HARI));

  return {
    ...data,
    barang: satukan(data.barang, baru.barang, true),
    pelanggan: satukan(data.pelanggan, baru.pelanggan),
    penjualan,
    bayaran: satukan(data.bayaran, baru.bayaran),
    awal: { ...data.awal, kaliDibeli: baru.kaliDibeli },
  };
}

/** Yang nomornya sama diganti di tempatnya; yang belum ada ditaruh di awal atau akhir. */
function satukan<T extends { id: string }>(lama: T[], baru: T[], diAwal = false): T[] {
  if (!baru.length) return lama;
  const pengganti = new Map(baru.map((x) => [x.id, x]));
  const ada = new Set(lama.map((x) => x.id));
  const diganti = lama.map((x) => pengganti.get(x.id) ?? x);
  const tambahan = baru.filter((x) => !ada.has(x.id));
  return diAwal ? [...tambahan, ...diganti] : [...diganti, ...tambahan];
}
