import { useEffect, useId, useRef, type ReactNode } from "react";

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

  useEffect(() => {
    const sebelumnya = document.activeElement;
    if (!lembar.current?.contains(sebelumnya)) lembar.current?.focus();
    const tombol = (e: KeyboardEvent) => e.key === "Escape" && tutup.current();
    document.addEventListener("keydown", tombol);
    return () => {
      document.removeEventListener("keydown", tombol);
      // Tunggu sampai layar di belakang bisa ditekan lagi.
      if (sebelumnya instanceof HTMLElement) requestAnimationFrame(() => sebelumnya.isConnected && sebelumnya.focus());
    };
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col items-start bg-[#14211b99]">
      <div className="w-full grow cursor-pointer" onClick={onTutup} />
      <div
        ref={lembar}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className="flex max-h-full w-full flex-none flex-col items-start gap-3 overflow-y-auto rounded-t-3xl bg-kartu px-5 pt-7 pb-[max(28px,var(--aman-bawah))] outline-none"
      >
        <h2 id={id} className="text-judul font-judul text-teks">{judul}</h2>
        {keterangan ? <p className="text-isi font-isi text-teks-kedua">{keterangan}</p> : null}
        {children}
      </div>
    </div>
  );
}
