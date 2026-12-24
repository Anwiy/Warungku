import { ringkasBelanja } from "./format";
import type { Data, Pelanggan } from "./tipe";

export interface CatatanHutang {
  id: string;
  waktu: string;
  teks: string;
  /** Plus = mengambil barang, minus = membayar. */
  jumlah: number;
}

/** Terbaru di atas. Penjualan yang dibatalkan tidak ikut. */
export function catatanHutang(data: Data, pelangganId: string): CatatanHutang[] {
  const ambil = data.penjualan
    .filter((p) => p.cara === "hutang" && p.pelangganId === pelangganId && !p.dibatalkan)
    .map((p) => ({ id: p.id, waktu: p.waktu, teks: ringkasBelanja(p.baris), jumlah: p.total }));
  const bayar = data.bayaran
    .filter((b) => b.pelangganId === pelangganId)
    .map((b) => ({ id: b.id, waktu: b.waktu, teks: "Sudah bayar", jumlah: -b.jumlah }));
  return [...ambil, ...bayar].sort((a, b) => b.waktu.localeCompare(a.waktu));
}

/** Minus = kelebihan bayar, mis. dua HP mencatat pembayaran yang sama tanpa internet. */
export function saldoHutang(data: Data, pelangganId: string): number {
  return catatanHutang(data, pelangganId).reduce((n, c) => n + c.jumlah, 0);
}

export function sisaHutang(data: Data, pelangganId: string): number {
  return Math.max(0, saldoHutang(data, pelangganId));
}

export interface Penghutang extends Pelanggan {
  sisa: number;
  /** Kapan hutang yang sekarang dimulai (sesudah terakhir kali lunas). */
  sejak: string;
}

/** Yang masih berhutang, terbesar di atas. */
export function daftarPenghutang(data: Data): Penghutang[] {
  return data.pelanggan
    .map((p) => {
      let sisa = 0;
      let sejak = "";
      for (const c of catatanHutang(data, p.id).reverse()) {
        if (sisa <= 0) sejak = c.waktu;
        sisa += c.jumlah;
      }
      return { ...p, sisa, sejak };
    })
    .filter((p) => p.sisa > 0)
    .sort((a, b) => b.sisa - a.sisa);
}

/** Tiga pilihan uang terbesar yang masih di bawah sisa hutang. */
export function pilihanBayar(sisa: number): number[] {
  return [100_000, 50_000, 20_000, 10_000, 5_000, 2_000, 1_000]
    .filter((n) => n < sisa)
    .slice(0, 3)
    .reverse();
}
