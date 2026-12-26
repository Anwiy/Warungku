import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { TombolKembali } from "@/ui/components/TombolIkon";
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
  /** Tombol utama, selalu di tempat yang sama di bawah layar. */
  bawah?: ReactNode;
  /** Bagian bawah lain (kertas keranjang, menu) tanpa alas. */
  kaki?: ReactNode;
  /** Lembar yang sedang terbuka. Layar di belakangnya tidak bisa ditekan. */
  lembar?: ReactNode;
}

export function Layar({ judul, onKembali, kanan, children, classIsi, suara, bawah, kaki, lembar }: LayarProps) {
  return (
    <div className="relative mx-auto h-dvh w-full max-w-[480px] overflow-hidden bg-latar">
      <div inert={!!lembar} className="flex h-full w-full flex-col pt-[max(8px,var(--aman-atas))] pendek:pt-(--aman-atas)">
        {judul ? (
          <header className="flex min-h-18 w-full flex-none items-center gap-3 px-tepi py-2 pendek:min-h-16 sempit:gap-2">
            {onKembali ? <TombolKembali onClick={onKembali} /> : null}
            <h1 className="min-w-0 grow basis-0 text-judul tracking-[-0.01em] text-teks sempit:text-[26px]">
              {judul}
            </h1>
            {kanan}
          </header>
        ) : null}
        <PitaStatus lengkap={!!judul && !onKembali} />
        <main
          className={twClassNames(
            "flex min-h-0 w-full grow basis-0 flex-col items-start gap-3 overflow-y-auto px-tepi pt-1 pb-5",
            classIsi,
          )}
        >
          {children}
        </main>
        {suara}
        {bawah ? (
          <div className="flex w-full flex-none flex-col items-start gap-3 border-t border-garis bg-menu px-tepi pt-3 pb-[max(20px,var(--aman-bawah))] pendek:gap-2 pendek:pb-[max(12px,var(--aman-bawah))]">
            {bawah}
          </div>
        ) : null}
        {kaki}
      </div>
      {lembar}
    </div>
  );
}
