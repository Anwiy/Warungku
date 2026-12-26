import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { fokusKeJudul } from "./fokus";

interface LembarBawahProps {
  judul: string;
  keterangan?: string;
  onTutup: () => void;
  /** Tombol dan isian. */
  children: ReactNode;
}

/** Lembar pertanyaan dari bawah layar. Pasang lewat `lembar` di Layar. */
export function LembarBawah({ judul, keterangan, onTutup, children }: LembarBawahProps) {
  const id = useId();
  const lembar = useRef<HTMLDivElement>(null);
  const tutup = useRef(onTutup);
  tutup.current = onTutup;
  // Dicatat saat render, sebelum autoFocus di dalam lembar berjalan.
  const [sebelumnya] = useState(() => document.activeElement);

  useEffect(() => {
    if (!lembar.current?.contains(document.activeElement)) lembar.current?.focus();
    const tombol = (e: KeyboardEvent) => e.key === "Escape" && tutup.current();
    document.addEventListener("keydown", tombol);
    return () => {
      document.removeEventListener("keydown", tombol);
      // Tunggu sampai layar di belakang bisa ditekan lagi.
      requestAnimationFrame(() => {
        if (sebelumnya instanceof HTMLElement) sebelumnya.focus();
        fokusKeJudul(); // Tombol pembukanya bisa sudah hilang, mis. barangnya baru saja dihapus.
      });
    };
  }, [sebelumnya]);

  return (
    <div className="absolute inset-0 z-20 flex animate-muncul flex-col items-start bg-tirai">
      <div className="w-full grow" onClick={onTutup} />
      <div
        ref={lembar}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        aria-describedby={keterangan ? `${id}-ket` : undefined}
        tabIndex={-1}
        className="flex max-h-full w-full flex-none animate-lembar flex-col items-start gap-3 overflow-y-auto rounded-t-3xl border-t border-garis bg-lembar px-tepi pt-6 pb-[max(20px,var(--aman-bawah))] outline-none"
      >
        <h2 id={id} className="text-judul text-teks">{judul}</h2>
        {keterangan ? (
          <p id={`${id}-ket`} className="-mt-1 mb-2 text-isi text-teks-kedua">
            {keterangan}
          </p>
        ) : null}
        {children}
      </div>
    </div>
  );
}
