import type { ButtonHTMLAttributes } from "react";
import { Ikon, type NamaIkon } from "@/bagian/Ikon";
import { twClassNames } from "../utils";

interface TombolIkonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  ikon: NamaIkon;
  "aria-label": string;
}

export function TombolIkon({ ikon, className, ...sisa }: TombolIkonProps) {
  return (
    <button
      type="button"
      className={twClassNames(
        "tekan flex h-13 w-14 flex-none items-center justify-center rounded-kecil border border-garis bg-angkat text-teks active:bg-angkat-tekan",
        className,
      )}
      {...sisa}
    >
      <Ikon nama={ikon} className="h-[26px] w-[26px]" tebal={2.75} />
    </button>
  );
}

export function TombolKembali(props: Omit<TombolIkonProps, "ikon" | "aria-label">) {
  return (
    <button
      type="button"
      aria-label="Kembali"
      className="tekan flex h-12 w-12 flex-none items-center justify-center rounded-kecil border border-garis bg-angkat text-teks active:bg-angkat-tekan"
      {...props}
    >
      <Ikon nama="kembali" className="h-7 w-7" />
    </button>
  );
}

interface AturBanyakProps {
  banyak: number;
  /** Nama barang, untuk pembaca layar. */
  nama: string;
  onKurang: () => void;
  onTambah: () => void;
  kurangMati?: boolean;
}

/** − angka + */
export function AturBanyak({ banyak, nama, onKurang, onTambah, kurangMati }: AturBanyakProps) {
  return (
    <div className="flex flex-none items-center">
      <TombolIkon ikon="kurang" aria-label={`Kurangi ${nama}`} aria-disabled={kurangMati} className="aria-disabled:opacity-40" onClick={onKurang} />
      <span aria-live="polite" className="w-14 -translate-y-0.5 text-center font-angka text-angka-baris font-semibold tabular-nums sempit:w-12">
        {banyak}
      </span>
      <TombolIkon ikon="tambah" aria-label={`Tambah ${nama}`} onClick={onTambah} />
    </div>
  );
}
