import type { BarisBelanja } from "./tipe";

const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** 24500 -> "Rp24.500" */
export function rupiah(n: number): string {
  const teks = Math.abs(n).toString().replace(/\B(?=(\d{3})+$)/g, ".");
  return `${n < 0 ? "−" : ""}Rp${teks}`;
}

/** 18450000 -> "18,5 jt" */
export function juta(n: number): string {
  return `${(Math.round(n / 100_000) / 10).toString().replace(".", ",")} jt`;
}

/** "Rp2.000" -> 2000. Tanpa angka -> null. */
export function bacaRupiah(teks: string): number | null {
  const digit = teks.replace(/\D/g, "").slice(0, 9);
  return digit ? Number(digit) : null;
}

/** "0,3" atau "0.3" -> 0.3. Paling banyak 3 angka di belakang koma. */
export function bacaJumlah(teks: string): number | null {
  const bersih = teks.trim().replace(",", ".");
  if (!/^(\d+\.?\d{0,3}|\.\d{1,3})$/.test(bersih)) return null;
  return Number(bersih);
}

/** 0.5 -> "½", 1.5 -> "1½", 0.3 -> "0,3" */
export function angka(n: number): string {
  const bulat = Math.trunc(n);
  const sisa = Math.round((n - bulat) * 1000) / 1000;
  const pecahan = { 0.25: "¼", 0.5: "½", 0.75: "¾" }[sisa];
  if (pecahan) return bulat ? `${bulat}${pecahan}` : pecahan;
  return (Math.round(n * 1000) / 1000).toString().replace(".", ",");
}

export function labelSatuan(s: { jumlah: number; nama: string }): string {
  return `${angka(s.jumlah)} ${s.nama}`;
}

/** "per kg", atau "per ½ kg" kalau isinya bukan satu. */
export function perSatuan(s: { jumlah: number; nama: string }): string {
  return s.jumlah === 1 ? `per ${s.nama}` : `per ${labelSatuan(s)}`;
}

/** "3 bungkus", "½ kg", "2 × ½ kg" */
export function teksBanyak(b: { banyak: number; jumlah: number; satuan: string }): string {
  if (b.jumlah === 1) return `${angka(b.banyak)} ${b.satuan}`;
  const isi = `${angka(b.jumlah)} ${b.satuan}`;
  return b.banyak === 1 ? isi : `${b.banyak} × ${isi}`;
}

/** "Mi instan 3, telur ½ kg" */
export function ringkasBelanja(baris: BarisBelanja[]): string {
  return baris
    .map((b, i) => {
      const nama = i === 0 ? b.nama : hurufKecilAwal(b.nama);
      const banyak = b.satuan === "bungkus" && b.jumlah === 1 ? angka(b.banyak) : teksBanyak(b);
      return `${nama} ${banyak}`;
    })
    .join(", ");
}

export function hurufKecilAwal(teks: string): string {
  return teks.charAt(0).toLowerCase() + teks.slice(1);
}

export function hurufBesarAwal(teks: string): string {
  return teks.charAt(0).toUpperCase() + teks.slice(1);
}

/** Waktu di Jakarta (UTC+7, tidak pernah berganti jam). */
function jakarta(iso: string) {
  const d = new Date(new Date(iso).getTime() + 7 * 3600_000);
  return {
    tahun: d.getUTCFullYear(),
    bulan: d.getUTCMonth(),
    tanggal: d.getUTCDate(),
    jam: d.getUTCHours(),
    menit: d.getUTCMinutes(),
  };
}

const dua = (n: number) => n.toString().padStart(2, "0");

export function namaBulan(kunci: string): string {
  return BULAN[Number(kunci.slice(5, 7)) - 1] ?? "";
}
export function bulanPendek(kunci: string): string {
  return namaBulan(kunci).slice(0, 3);
}
/** "20 Des" */
export function tanggalPendek(iso: string): string {
  const w = jakarta(iso);
  return `${w.tanggal} ${(BULAN[w.bulan] ?? "").slice(0, 3)}`;
}
/** "20 Desember" */
export function tanggalPanjang(iso: string): string {
  const w = jakarta(iso);
  return `${w.tanggal} ${BULAN[w.bulan]}`;
}
/** "14.32" */
export function jam(iso: string): string {
  const w = jakarta(iso);
  return `${dua(w.jam)}.${dua(w.menit)}`;
}
/** "2026-12-24" */
export function kunciHari(iso: string): string {
  const w = jakarta(iso);
  return `${w.tahun}-${dua(w.bulan + 1)}-${dua(w.tanggal)}`;
}
/** "2026-12" */
export function kunciBulan(iso: string): string {
  return kunciHari(iso).slice(0, 7);
}

/** "5 menit lalu" */
export function waktuLalu(iso: string, sekarang: number): string {
  const menit = Math.floor((sekarang - Date.parse(iso)) / 60_000);
  if (menit < 1) return "baru saja";
  if (menit < 60) return `${menit} menit lalu`;
  if (menit < 24 * 60) return `${Math.floor(menit / 60)} jam lalu`;
  return `${Math.floor(menit / (24 * 60))} hari lalu`;
}

const PECAHAN: Record<string, number> = {
  "¼": 0.25, "½": 0.5, "¾": 0.75,
  "1/4": 0.25, "1/2": 0.5, "3/4": 0.75,
  seperempat: 0.25, setengah: 0.5,
};

/** "½ kg", "1/2 kg", "0,5 kg", "dus" -> isi dan nama satuan */
export function bacaSatuan(teks: string): { jumlah: number; nama: string } | null {
  const bersih = teks.trim().toLowerCase().replace(/\s+/g, " ");
  const cocok = /^(\d\/\d|[¼½¾]|[\d.,]+|seperempat|setengah)?\s*(\p{L}[\p{L} ]*)$/u.exec(bersih);
  if (!cocok?.[2]) return null;
  const awal = cocok[1];
  const jumlah = awal === undefined ? 1 : (PECAHAN[awal] ?? bacaJumlah(awal));
  if (!jumlah) return null;
  return { jumlah, nama: cocok[2] };
}

const rapikan = (teks: string) => teks.toLowerCase().trim().replace(/\s+/g, " ");

export function namaSama(a: string, b: string): boolean {
  return rapikan(a) === rapikan(b);
}

/** Setiap kata yang diketik harus menjadi awal salah satu kata di nama. */
export function cocokCari(nama: string, dicari: string): boolean {
  const kataNama = rapikan(nama).split(" ");
  return rapikan(dicari)
    .split(" ")
    .every((k) => kataNama.some((n) => n.startsWith(k)));
}
