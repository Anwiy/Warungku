import type { ReactNode } from "react";
import { Ikon, type NamaIkon } from "@/bagian/Ikon";
import { twClassNames } from "../utils";

interface PilihanProps {
  dipilih: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}

/** Satu kotak pilihan yang berdiri sendiri. Yang dipilih menyala dan diberi centang. */
export function Pilihan({ dipilih, onClick, children, className }: PilihanProps) {
  return (
    <button
      type="button"
      aria-pressed={dipilih}
      onClick={onClick}
      className={twClassNames(
        "tekan relative flex min-h-19 flex-none items-center justify-center gap-2 rounded-sedang border border-garis bg-angkat px-3 py-2 text-center text-isi-tebal text-teks active:bg-angkat-tekan",
        dipilih && "border-pilih bg-pilih text-di-pilih active:bg-pilih",
        className,
      )}
    >
      {children}
      {dipilih ? <Ikon nama="centang" tebal={3} className="absolute top-2 right-2 h-5 w-5 sempit:in-data-[teks=besar]:top-1 sempit:in-data-[teks=besar]:right-1" /> : null}
    </button>
  );
}

export interface PilihanDeret<T extends string> {
  nilai: T;
  label: string;
  ikon?: NamaIkon;
  /** Mis. "text-angka-kecil", untuk memperlihatkan ukuran tulisan. */
  classLabel?: string;
}

interface DeretProps<T extends string> {
  /** Untuk pembaca layar; kalau sudah ada judul di atasnya, samakan. */
  label: string;
  pilihan: readonly PilihanDeret<T>[];
  nilai: T;
  onPilih: (nilai: T) => void;
  /** Warna yang dipilih. Oranye hanya untuk hutang. */
  warna?: "biasa" | "hutang";
}

/** Dua atau tiga pilihan berdampingan dalam satu alas; tepat satu yang menyala. */
export function Deret<T extends string>({ label, pilihan, nilai, onPilih, warna = "biasa" }: DeretProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex w-full flex-none gap-1 rounded-besar bg-menu p-1 inset-ring inset-ring-garis">
      {pilihan.map((p) => {
        const dipilih = p.nilai === nilai;
        return (
          <button
            key={p.nilai}
            type="button"
            aria-pressed={dipilih}
            onClick={() => dipilih || onPilih(p.nilai)}
            className={twClassNames(
              "tekan flex min-h-13 min-w-0 grow basis-0 flex-col items-center justify-center gap-1 rounded-kecil px-1 py-1 text-isi font-semibold text-teks active:bg-angkat",
              p.ikon && "min-h-19 pendek:min-h-17",
              dipilih && "bg-pilih text-di-pilih active:bg-pilih",
              dipilih && warna === "hutang" && "bg-hutang text-di-hutang active:bg-hutang in-data-[tema=terang]:inset-ring-2 in-data-[tema=terang]:inset-ring-di-hutang",
            )}
          >
            {p.ikon ? <Ikon nama={p.ikon} className="h-7 w-7" /> : null}
            <span className={p.classLabel}>{p.label}</span>
          </button>
        );
      })}
    </div>
  );
}
