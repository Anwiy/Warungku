import { total } from "./keranjang";
import { geserStok } from "./stok";
import type { CaraJual, Data, Pelanggan, Penjualan } from "./tipe";

/** Uang yang mungkin diberikan pembeli selain uang pas, paling banyak dua. */
export function saranUang(jumlah: number): number[] {
  const ke = (n: number) => Math.ceil(jumlah / n) * n;
  const calon =
    jumlah < 50_000 ? [5_000, 10_000, 20_000, 50_000, 100_000]
    : jumlah < 100_000 ? [ke(10_000), 100_000]
    : [ke(50_000), ke(100_000)];
  return [...new Set(calon)].filter((n) => n > jumlah).slice(0, 2);
}

/** Minus berarti uangnya kurang. */
export const hitungKembalian = (jumlah: number, uang: number) => uang - jumlah;

/** Nama pembeli wajib untuk hutang, boleh kosong untuk cash dan QRIS. Orang baru ikut disimpan. */
export type Pembayaran =
  | { cara: "cash"; uang: number; pelanggan?: Pelanggan | null }
  | { cara: "qris"; pelanggan?: Pelanggan | null }
  | { cara: "hutang"; pelanggan: Pelanggan };

/** Menyimpan isi keranjang sebagai penjualan. null = belum boleh disimpan. */
export function jual(data: Data, bayar: Pembayaran, id: string, waktu: string): Data | null {
  const jumlah = total(data.keranjang);
  if (!data.keranjang.length) return null;
  if (bayar.cara === "cash" && bayar.uang < jumlah) return null;
  const pelanggan = bayar.pelanggan ?? null;
  if (bayar.cara === "hutang" && !pelanggan) return null;

  const penjualan: Penjualan = {
    id,
    waktu,
    baris: data.keranjang.map(({ barangId, nama, jumlah, satuan, harga, banyak }) => ({
      barangId, nama, jumlah, satuan, harga, banyak,
    })),
    total: jumlah,
    cara: bayar.cara,
    uang: bayar.cara === "cash" ? bayar.uang : null,
    kembalian: bayar.cara === "cash" ? hitungKembalian(jumlah, bayar.uang) : 0,
    pelangganId: pelanggan?.id ?? null,
    dibatalkan: null,
  };
  return {
    ...data,
    penjualan: [...data.penjualan, penjualan],
    pelanggan:
      pelanggan && !data.pelanggan.some((p) => p.id === pelanggan.id)
        ? [...data.pelanggan, pelanggan]
        : data.pelanggan,
    barang: geserStok(data.barang, penjualan.baris, -1),
    keranjang: [],
  };
}

/** Catatannya tetap ada, hanya ditandai batal. */
export function batalkan(data: Data, id: string, waktu: string): Data {
  const p = data.penjualan.find((x) => x.id === id);
  if (!p || p.dibatalkan) return data;
  return {
    ...data,
    penjualan: data.penjualan.map((x) => (x.id === id ? { ...x, dibatalkan: waktu } : x)),
    barang: geserStok(data.barang, p.baris, 1),
  };
}

/** Catatannya hilang dari HP. Total dan hutang dihitung dari catatan, jadi ikut berubah. */
export function hapusPenjualan(data: Data, id: string): Data {
  const p = data.penjualan.find((x) => x.id === id);
  if (!p) return data;
  return {
    ...data,
    penjualan: data.penjualan.filter((x) => x.id !== id),
    barang: p.dibatalkan ? data.barang : geserStok(data.barang, p.baris, 1),
  };
}

export const NAMA_CARA: Record<CaraJual, string> = { cash: "Cash", qris: "QRIS", hutang: "Hutang" };
