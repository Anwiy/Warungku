import type { InputHTMLAttributes } from "react";
import { bacaRupiah, rupiah } from "@/logika/format";
import { twClassNames } from "@/ui/utils";

interface KolomIsianProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  label: string;
  nilai: string;
  onUbah: (nilai: string) => void;
  /** rupiah: tertulis "Rp2.000" selagi diketik. jumlah: angka, boleh koma. */
  jenis?: "teks" | "rupiah" | "jumlah" | "telepon";
  /** Tulisan di belakang isian, mis. "kg". */
  akhiran?: string;
}

export function KolomIsian({ label, nilai, onUbah, jenis = "teks", akhiran, ...sisa }: KolomIsianProps) {
  return (
    <label className="flex w-full flex-none flex-col items-start gap-2">
      <span className="text-isi-tebal text-teks">{label}</span>
      <span className="flex min-h-16 w-full flex-none items-center gap-2 rounded-sedang border-2 border-batas bg-menu px-4 transition-colors duration-150 focus-within:border-teks">
        <input
          className={twClassNames(
            "min-h-15 grow basis-0 text-isi-tebal text-teks outline-none placeholder:font-sans placeholder:text-isi placeholder:text-teks-kedua placeholder:opacity-100",
            // Petunjuknya tetap huruf biasa, supaya tingginya pas di tengah.
            jenis !== "teks" && nilai && "font-angka text-[calc(32px*var(--skala-angka))] leading-none tabular-nums",
          )}
          type={jenis === "telepon" ? "tel" : "text"}
          inputMode={jenis === "rupiah" ? "numeric" : jenis === "jumlah" ? "decimal" : undefined}
          autoComplete="off"
          value={nilai}
          onChange={(e) => {
            if (jenis !== "rupiah") return onUbah(e.target.value);
            const n = bacaRupiah(e.target.value);
            onUbah(n === null ? "" : rupiah(n));
          }}
          {...sisa}
        />
        {akhiran ? <span className="flex-none text-isi-tebal text-teks-kedua">{akhiran}</span> : null}
      </span>
    </label>
  );
}
