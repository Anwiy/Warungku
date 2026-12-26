import type { ButtonHTMLAttributes } from "react";
import { twClassNames } from "../utils";

const TIPE = {
  utama: "bg-utama text-di-utama active:bg-utama-tekan",
  hutang: "bg-hutang text-di-hutang active:bg-hutang-tekan",
  bahaya: "bg-habis text-di-habis active:bg-habis-tekan",
  kedua: "min-h-14 rounded-sedang border border-garis bg-angkat text-isi font-semibold text-teks active:bg-angkat-tekan",
};

interface TombolProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Satu layar, satu tombol "utama" (atau "hutang", "bahaya"). Sisanya "kedua". */
  tipe?: keyof typeof TIPE;
}

export function Tombol({ tipe = "utama", className, type = "button", ...sisa }: TombolProps) {
  return (
    <button
      type={type}
      className={twClassNames(
        "tekan flex min-h-16 w-full flex-none items-center justify-center gap-2 rounded-besar px-4 py-2 text-center text-isi-tebal",
        TIPE[tipe],
        "disabled:border disabled:border-garis disabled:bg-transparent disabled:text-teks-kedua",
        className,
      )}
      {...sisa}
    />
  );
}
