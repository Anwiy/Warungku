import { angka } from "./format";
import { satuanUtama } from "./keranjang";
import type { Barang, BarisBelanja } from "./tipe";

export interface LabelStok {
  teks: string;
  stok: "tanpa" | "cukup" | "sedikit" | "habis";
}

export function labelStok(barang: Barang): LabelStok {
  if (barang.stok === null) return { teks: "", stok: "tanpa" };
  if (barang.stok <= 0) return { teks: "Habis", stok: "habis" };
  return {
    teks: `Sisa ${angka(barang.stok)}`,
    stok: barang.stok < barang.stokMinimum ? "sedikit" : "cukup",
  };
}

/**
 * arah -1 saat terjual, +1 saat penjualan dibatalkan.
 * Satuan lain (telur per butir, padahal stoknya kg) belum mengubah stok.
 * Stok boleh minus: barang bertanda Habis tetap bisa dijual.
 */
export function geserStok(daftar: Barang[], baris: BarisBelanja[], arah: 1 | -1): Barang[] {
  return daftar.map((barang) => {
    if (barang.stok === null) return barang;
    const satuan = satuanUtama(barang).nama;
    const banyak = baris
      .filter((b) => b.barangId === barang.id && b.satuan === satuan)
      .reduce((n, b) => n + b.jumlah * b.banyak, 0);
    if (!banyak) return barang;
    return { ...barang, stok: Math.round((barang.stok + arah * banyak) * 1000) / 1000 };
  });
}
