import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { TombolKembali } from "@/ui/components/TombolKembali";
import { twClassNames } from "@/ui/utils";
import { PitaStatus } from "./PitaStatus";

/** Kembali ke layar sebelumnya; kalau aplikasi baru dibuka di sini, ke `cadangan`. */
export function useKembali(cadangan: string) {
  const pindah = useNavigate();
  const { key } = useLocation();
  return () => void (key === "default" ? pindah(cadangan, { replace: true }) : pindah(-1));
}

interface LayarProps {
  judul?: string;
  /** Ada = tampilkan tombol kembali. */
  onKembali?: () => void;
  /** Tombol kecil di kanan judul. */
  kanan?: ReactNode;
  children: ReactNode;
  classIsi?: string;
  /** Kotak kalimat yang sedang dibacakan, di atas bagian bawah. */
  suara?: ReactNode;
  /** Tombol utama, di atas latar putih. */
  bawah?: ReactNode;
  /** Bagian bawah lain (bar hijau, menu) tanpa latar putih. */
  kaki?: ReactNode;
  /** Lembar yang sedang terbuka. Layar di belakangnya tidak bisa ditekan. */
  lembar?: ReactNode;
}

export function Layar({ judul, onKembali, kanan, children, classIsi, suara, bawah, kaki, lembar }: LayarProps) {
  return (
    <div className="relative mx-auto h-dvh w-full max-w-[480px] overflow-hidden bg-latar">
      <div inert={!!lembar} className="flex h-full w-full flex-col items-start pt-[max(8px,var(--aman-atas))]">
        {judul ? (
          <header
            className={twClassNames(
              "flex w-full flex-none items-center px-5 pt-2 pb-3",
              onKembali && "gap-3.5 sempit:gap-2",
            )}
          >
            {onKembali ? <TombolKembali onClick={onKembali} /> : null}
            <h1 className="min-w-0 text-judul font-judul text-teks sempit:text-[24px]">{judul}</h1>
            <div className="flex grow items-start" />
            {kanan}
          </header>
        ) : null}
        <PitaStatus lengkap={!!judul && !onKembali} />
        <main
          className={twClassNames(
            "flex min-h-0 w-full grow basis-0 flex-col items-start gap-3 overflow-y-auto px-5 pb-4",
            classIsi,
          )}
        >
          {children}
        </main>
        {suara}
        {bawah ? (
          <div className="flex w-full flex-none flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-[max(28px,var(--aman-bawah))] pendek:gap-2 pendek:pt-3 pendek:pb-[max(12px,var(--aman-bawah))]">
            {bawah}
          </div>
        ) : null}
        {kaki}
      </div>
      {lembar}
    </div>
  );
}
