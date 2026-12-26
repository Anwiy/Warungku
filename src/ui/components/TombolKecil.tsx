import type { ButtonHTMLAttributes } from "react";
import { Ikon, type NamaIkon } from "@/bagian/Ikon";
import { twClassNames } from "../utils";

interface TombolKecilProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  ikon: NamaIkon;
  label: string;
  /** Sedang menyala, mis. Berhenti selagi dibacakan. */
  nyala?: boolean;
}

/** Tombol 48px di kanan judul: Asisten, Bacakan, Urungkan. */
export function TombolKecil({ ikon, label, nyala, className, ...sisa }: TombolKecilProps) {
  return (
    <button
      type="button"
      className={twClassNames(
        "tekan flex min-h-12 flex-none items-center justify-center gap-2 rounded-kecil border border-garis bg-angkat px-4 text-isi font-semibold whitespace-nowrap text-teks active:bg-angkat-tekan sempit:px-3",
        nyala && "border-pilih bg-pilih text-di-pilih active:bg-pilih",
        className,
      )}
      {...sisa}
    >
      <Ikon nama={ikon} />
      {label}
    </button>
  );
}
