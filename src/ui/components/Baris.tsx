import type { ReactNode } from "react";
import { Ikon, type NamaIkon } from "@/bagian/Ikon";
import type { LabelStok } from "@/logika/stok";
import { twClassNames } from "../utils";
import { Rupiah } from "./Rupiah";

/** Daftar dengan garis tipis di antara barisnya, langsung di atas latar. */
export function Daftar({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={twClassNames("flex w-full flex-none flex-col divide-y divide-garis", className)}>{children}</div>;
}

/** Saat ditekan, alasnya menyala sedikit lebih lebar dari tulisannya. Barisnya sendiri tidak mengecil. */
export const BARIS =
  "relative isolate flex w-full flex-none items-center gap-3 text-left before:absolute before:-inset-x-2 before:inset-y-1 before:-z-10 before:rounded-kecil before:transition-colors before:duration-150 active:before:bg-kartu";
const Panah = () => <Ikon nama="kanan" className="-mr-1 text-teks-kedua" />;

interface BarisJualProps {
  nama: string;
  harga: number;
  satuan: string;
  /** Sudah berapa di keranjang. 0 = tidak ada tandanya. */
  diKeranjang: number;
  onClick: () => void;
}

/** Layar Jual: seluruh barisnya tombol tambah. */
export function BarisJual({ nama, harga, satuan, diKeranjang, onClick }: BarisJualProps) {
  return (
    <button type="button" onClick={onClick} className={twClassNames(BARIS, "group min-h-24 py-2")}>
      <span className="flex min-w-0 grow basis-0 flex-col gap-0.5">
        <span className="text-isi-tebal text-teks">{nama}</span>
        <span className="flex flex-wrap items-baseline gap-x-2">
          <Rupiah n={harga} ukuran="baris" className="text-teks" />
          <span className="text-isi text-teks-kedua">{satuan}</span>
        </span>
      </span>
      <span className="relative flex h-14 w-14 flex-none items-center justify-center rounded-sedang border border-garis bg-angkat text-utama-teks transition-[scale,background-color] duration-150 ease-halus group-active:scale-95 group-active:bg-angkat-tekan">
        <Ikon nama="tambah" className="h-7 w-7" tebal={2.5} />
        {diKeranjang ? (
          <span
            key={diKeranjang}
            className="absolute -top-2.5 -left-2.5 flex h-8 min-w-8 animate-muncul items-center justify-center rounded-full border-3 border-latar bg-utama px-1.5 font-angka text-[20px] leading-none font-semibold text-di-utama tabular-nums"
          >
            {diKeranjang}
            <span className="sr-only"> di keranjang</span>
          </span>
        ) : null}
      </span>
    </button>
  );
}

const WARNA_STOK: Record<LabelStok["stok"], string> = {
  tanpa: "",
  cukup: "text-utama-teks",
  // Terisi, supaya beda dari "cukup" tanpa mengandalkan warna.
  sedikit: "rounded-md bg-sedikit-teks px-2 text-latar",
  habis: "text-habis-teks",
};

interface BarisHargaProps {
  nama: string;
  harga: number;
  satuan: string;
  stok: LabelStok;
  onClick: () => void;
}

/** Kalau kata terpanjang di namanya tidak muat di samping harga, harganya turun ke bawah nama. */
const NAMA = "flex min-w-min grow basis-0 flex-col";
const KANAN = "ml-auto flex flex-none items-center gap-3";

/** Layar Harga: semua harga rata di kanan supaya cepat dicari dengan mata. */
export function BarisHarga({ nama, harga, satuan, stok, onClick }: BarisHargaProps) {
  return (
    <button type="button" onClick={onClick} className={twClassNames(BARIS, "min-h-22 flex-wrap gap-y-0 py-2")}>
      <span className={NAMA}>
        <span className="text-isi-tebal text-teks">{nama}</span>
        <span className="text-isi text-teks-kedua">{satuan}</span>
      </span>
      <span className={KANAN}>
        <span className="flex flex-col items-end">
          <Rupiah n={harga} ukuran="harga" className="text-teks" />
          {stok.teks ? <span className={twClassNames("text-label", WARNA_STOK[stok.stok])}>{stok.teks}</span> : null}
        </span>
        <Panah />
      </span>
    </button>
  );
}

interface BarisOrangProps {
  nama: string;
  /** Sisa hutang; 0 = tidak ditulis. */
  jumlah: number;
  keterangan: string;
  onClick: () => void;
}

/** Layar Hutang. */
export function BarisOrang({ nama, jumlah, keterangan, onClick }: BarisOrangProps) {
  return (
    <button type="button" onClick={onClick} className={twClassNames(BARIS, "min-h-22 flex-wrap gap-y-0 py-2")}>
      <span className={NAMA}>
        <span className="text-isi-tebal text-teks">{nama}</span>
        <span className="text-isi text-teks-kedua">{keterangan}</span>
      </span>
      <span className={KANAN}>
        {jumlah ? <Rupiah n={jumlah} ukuran="baris" className="text-hutang-teks" /> : null}
        <Panah />
      </span>
    </button>
  );
}

interface BarisMenuProps {
  ikon: NamaIkon;
  label: string;
  /** Tulisan kecil di kanan, mis. "3 HP". */
  keterangan?: string;
  /** Tanpa panah, untuk tindakan yang tidak membuka layar, mis. Keluar. */
  tanpaPanah?: boolean;
  onClick: () => void;
}

/** Baris yang membuka layar lain, dipakai di Setelan. */
export function BarisMenu({ ikon, label, keterangan, tanpaPanah, onClick }: BarisMenuProps) {
  return (
    <button type="button" onClick={onClick} className={twClassNames(BARIS, "min-h-18 py-2")}>
      <Ikon nama={ikon} className="text-teks-kedua" />
      <span className="min-w-0 grow basis-0 text-isi-tebal text-teks">{label}</span>
      {keterangan ? <span className="flex-none text-isi text-teks-kedua">{keterangan}</span> : null}
      {tanpaPanah ? null : <Panah />}
    </button>
  );
}
