import { angka } from "./format";

const SATUAN = [
  "nol", "satu", "dua", "tiga", "empat", "lima", "enam",
  "tujuh", "delapan", "sembilan", "sepuluh", "sebelas",
];

/** 24500 -> "dua puluh empat ribu lima ratus" */
export function terbilang(n: number): string {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError(`Tidak bisa dibaca: ${n}`);
  const sisa = (dasar: number) => (n % dasar ? ` ${terbilang(n % dasar)}` : "");
  const depan = (dasar: number) => terbilang(Math.floor(n / dasar));
  if (n < 12) return SATUAN[n]!;
  if (n < 20) return `${SATUAN[n - 10]} belas`;
  if (n < 100) return `${depan(10)} puluh${sisa(10)}`;
  if (n < 200) return `seratus${sisa(100)}`;
  if (n < 1000) return `${depan(100)} ratus${sisa(100)}`;
  if (n < 2000) return `seribu${sisa(1000)}`;
  if (n < 1_000_000) return `${depan(1000)} ribu${sisa(1000)}`;
  if (n < 1_000_000_000) return `${depan(1_000_000)} juta${sisa(1_000_000)}`;
  return `${depan(1_000_000_000)} miliar${sisa(1_000_000_000)}`;
}

/** 1 kg -> "satu kilo", ½ kg -> "setengah kilo" */
export function satuanLisan(s: { jumlah: number; nama: string }): string {
  const isi =
    s.jumlah === 0.25 ? "seperempat"
    : s.jumlah === 0.5 ? "setengah"
    : Number.isInteger(s.jumlah) ? terbilang(s.jumlah)
    : angka(s.jumlah);
  return `${isi} ${s.nama === "kg" ? "kilo" : s.nama}`;
}

export const kalimatTotal = (total: number) => `Totalnya ${terbilang(total)} rupiah.`;

export const kalimatKembalian = (uang: number, kembalian: number) =>
  `Uangnya ${terbilang(uang)}. Kembaliannya ${terbilang(kembalian)} rupiah.`;

export const kalimatBeriKembalian = (kembalian: number) =>
  `Beri kembalian ${terbilang(kembalian)} rupiah.`;
