import { useState } from "react";
import { Layar } from "@/bagian/Layar";
import { PESAN_LURING } from "@/server/api";
import { supabase } from "@/server/klien";
import { Tombol } from "@/ui/components/Tombol";
import { Uang } from "@/ui/components/Uang";

/** Dari yang paling bawah di tumpukan, supaya angka semuanya terlihat. */
const LEMBAR = [5_000, 10_000, 20_000, 50_000, 100_000];

/** Pembukaan pertama: pemilik lewat Google, pembantu lewat kode. */
export function Masuk({ pesan, onKode }: { pesan?: string; onKode: () => void }) {
  const [sibuk, setSibuk] = useState(false);
  const [salah, setSalah] = useState(pesan);

  const google = async () => {
    if (!supabase) return;
    if (!navigator.onLine) return setSalah(PESAN_LURING);
    setSibuk(true);
    setSalah(undefined);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    // Kalau berhasil, halaman ini sedang berpindah ke Google.
    if (error) {
      setSibuk(false);
      setSalah("Masuk dengan Google tidak berhasil. Coba lagi.");
    }
  };

  return (
    <Layar
      classIsi="justify-end gap-6 pb-7 pendek:gap-5 pendek:pb-5"
      bawah={
        <>
          {salah ? <p role="alert" className="text-isi text-habis-teks">{salah}</p> : null}
          <Tombol disabled={sibuk} onClick={() => void google()}>Masuk dengan Google</Tombol>
          <Tombol tipe="kedua" disabled={sibuk} onClick={onKode}>Saya punya kode</Tombol>
        </>
      }
    >
      {/* Uang yang dijajarkan di atas meja. Semua ukurannya em, dan em-nya ikut tempat yang tersisa. */}
      <div
        aria-hidden="true"
        className="relative -mx-tepi min-h-0 w-[calc(100%+2*var(--spacing-tepi))] grow overflow-hidden [container-type:size]"
      >
        <div className="absolute right-[-3em] bottom-[3em] h-[22.9em] w-[23.6em] animate-naik text-[min(4.2cqw,3.4cqh)]">
          <div className="absolute inset-0 -rotate-12">
            {LEMBAR.map((nilai, i) => (
              <div key={nilai} className="absolute h-[8.5em] w-[20em]" style={{ bottom: `${i * 3.6}em`, left: `${i * 0.9}em` }}>
                <Uang nilai={nilai} className="h-full px-[0.45em] pb-[0.25em] text-[2.4em] shadow-[0_4px_12px_rgb(0_0_0/0.3)]" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <h1 className="text-[calc(56px*var(--skala-angka))] leading-none font-semibold tracking-[-0.025em] text-teks sempit:text-[calc(48px*var(--skala-angka))]">
        Aplikasi Warung
      </h1>
    </Layar>
  );
}
