import { rupiah } from "@/logika/format";
import { twClassNames } from "../utils";

const UKURAN = {
  /** 88px, hanya kembalian di layar Selesai. */
  raksasa: "text-angka-raksasa",
  /** 64px, satu angka terpenting di layar. */
  besar: "text-angka-besar",
  /** 56px, Total dan Kembalian. */
  total: "text-angka-total",
  /** 40px, daftar Harga. */
  harga: "text-angka-harga",
  /** 36px, baris belanja dan hutang. */
  baris: "text-angka-baris",
  /** 24px, rincian struk. */
  kecil: "text-angka-kecil",
};

interface RupiahProps {
  n: number;
  ukuran?: keyof typeof UKURAN;
  /** Warna dan jarak. Tanpa ini warnanya ikut sekitarnya. */
  className?: string;
}

/** Jumlah uang yang berdiri sendiri: angkanya besar, "Rp" kecil. Di tengah kalimat, pakai rupiah(). */
export function Rupiah({ n, ukuran = "baris", className }: RupiahProps) {
  // Jumlah yang panjang dikecilkan satu ukuran supaya tetap muat di HP kecil.
  const juta = Math.abs(n) / 1_000_000;
  const muat = ukuran === "raksasa" && juta >= 1 ? "besar" : ukuran === "besar" && juta >= 100 ? "total" : ukuran;
  const teks = rupiah(n);
  const rp = teks.indexOf("Rp");
  return (
    <span
      className={twClassNames(
        "font-angka font-semibold whitespace-nowrap tabular-nums",
        UKURAN[muat],
        muat === "besar" && juta >= 1 && "sempit:text-angka-total",
        muat === "besar" && juta >= 10 && "in-data-[teks=besar]:text-angka-total",
        muat === "total" && juta >= 100 && "in-data-[teks=besar]:text-angka-harga",
        className,
      )}
    >
      {teks.slice(0, rp)}
      <span className="rp">Rp</span>
      {teks.slice(rp + 2)}
    </span>
  );
}

/** Label di kiri, jumlah uang di kanan. Kalau tidak muat, jumlahnya turun ke baris berikutnya. */
export function BarisRupiah({ label, n, ukuran = "total", className }: RupiahProps & { label: string }) {
  return (
    <div className="flex w-full flex-none flex-wrap items-center justify-between gap-x-3">
      <span className="text-isi-tebal text-teks">{label}</span>
      <Rupiah n={n} ukuran={ukuran} className={twClassNames("ml-auto", className)} />
    </div>
  );
}
