import { Ikon } from "@/bagian/Ikon";
import { rupiah } from "@/logika/format";
import { adalahKertas } from "@/logika/pecahan";
import { twClassNames } from "../utils";

/** Warna uang kertas Indonesia, supaya dikenali tanpa membaca angkanya. */
const KERTAS: Record<number, string> = {
  100_000: "bg-uang-100 text-white",
  50_000: "bg-uang-50 text-white",
  20_000: "bg-uang-20 text-white",
  10_000: "bg-uang-10 text-white",
  5_000: "bg-uang-5 text-[#1c1203] [--muda:0.6]",
  2_000: "bg-uang-2 text-[#141516] [--muda:0.65]",
  1_000: "bg-uang-1 text-[#161703] [--muda:0.65]",
};

/** 20000 -> "20.000", seperti di uangnya: tanpa Rp. */
const tulisan = (nilai: number) => rupiah(nilai).replace("Rp", "");

/** Gambar satu lembar uang kertas atau satu koin. Ukuran kotaknya lewat className. */
export function Uang({ nilai, className }: { nilai: number; className?: string }) {
  if (!adalahKertas(nilai)) {
    return (
      <span
        className={twClassNames(
          "flex h-17 w-17 flex-none items-center justify-center rounded-full bg-koin font-angka text-[28px] leading-none font-semibold text-[#161718] shadow-[inset_0_0_0_5px_#dfe0dd,inset_0_0_0_6px_#a5a8a4]",
          className,
        )}
      >
        {tulisan(nilai)}
      </span>
    );
  }
  return (
    <span
      className={twClassNames(
        "uang relative flex h-19 items-end overflow-hidden rounded-uang px-3 pb-1.5 font-angka text-[44px] leading-none font-semibold tabular-nums inset-ring inset-ring-white/20",
        KERTAS[nilai],
        className,
      )}
    >
      <span className="relative leading-none">{tulisan(nilai)}</span>
    </span>
  );
}

interface PilihanUangProps {
  nilai: number;
  dipilih: boolean;
  onClick: () => void;
}

/** Uang yang diterima dari pembeli. Yang dipilih diberi bingkai dan centang. */
export function PilihanUang({ nilai, dipilih, onClick }: PilihanUangProps) {
  return (
    <button
      type="button"
      aria-pressed={dipilih}
      aria-label={rupiah(nilai)}
      onClick={onClick}
      className="tekan relative flex flex-none rounded-uang text-left active:brightness-90"
    >
      <Uang nilai={nilai} className="grow sempit:text-[40px]" />
      {dipilih ? (
        <>
          <span className="absolute inset-0 rounded-uang inset-ring-4 inset-ring-teks" />
          <span className="absolute top-0 right-0 flex h-8 w-8 items-center justify-center rounded-tr-uang rounded-bl-[10px] bg-teks text-latar">
            <Ikon nama="centang" tebal={3} className="h-5 w-5" />
          </span>
        </>
      ) : null}
    </button>
  );
}
