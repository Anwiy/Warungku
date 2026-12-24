import { useState } from "react";
import { Layar } from "@/bagian/Layar";
import { PESAN_LURING } from "@/server/api";
import { supabase } from "@/server/klien";
import { Tombol } from "@/ui/components/Tombol";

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
      classIsi="items-center justify-center-safe gap-4"
      bawah={
        <>
          {salah ? <p role="alert" className="w-full text-center text-isi font-isi text-habis">{salah}</p> : null}
          <Tombol disabled={sibuk} onClick={() => void google()}>Masuk dengan Google</Tombol>
          <Tombol tipe="kedua" disabled={sibuk} onClick={onKode}>Saya punya kode</Tombol>
        </>
      }
    >
      <img src="/ikon-192.png" alt="" className="h-28 w-28 rounded-[24px]" />
      <h1 className="text-center text-judul font-judul text-teks">Aplikasi Warung</h1>
    </Layar>
  );
}
