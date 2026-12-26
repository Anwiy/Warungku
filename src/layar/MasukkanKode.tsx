import { useState } from "react";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { KolomIsian } from "@/bagian/KolomIsian";
import { Layar } from "@/bagian/Layar";
import { GalatServer, PESAN_LURING, type Api, type Sesi } from "@/server/api";
import { supabase } from "@/server/klien";
import { Tombol } from "@/ui/components/Tombol";
import { twClassNames } from "@/ui/utils";

interface MasukkanKodeProps {
  api: Api;
  onKembali: () => void;
  onMasuk: (sesi: Sesi) => void;
}

/** HP pembantu: 6 angka dari HP pemilik, tanpa akun. */
export function MasukkanKode({ api, onKembali, onMasuk }: MasukkanKodeProps) {
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [salah, setSalah] = useState<string | null>(null);
  const rapi = nama.trim().replace(/\s+/g, " ");
  const siap = kode.length === 6 && rapi !== "" && !sibuk;

  const sambungkan = async (): Promise<string | null> => {
    const { data } = await supabase!.auth.getSession();
    if (!data.session) {
      const { error } = await supabase!.auth.signInAnonymously();
      if (error) {
        console.error("Tidak bisa menyambungkan HP", error);
        return isAuthRetryableFetchError(error) ? PESAN_LURING : "Belum bisa menyambungkan. Coba lagi sebentar.";
      }
    }
    const hasil = await api.pakaiUndangan(kode, rapi);
    if ("salah" in hasil) return hasil.salah;
    onMasuk(hasil);
    return null;
  };

  const tekan = async () => {
    if (!siap) return;
    setSibuk(true);
    setSalah(null);
    try {
      setSalah(await sambungkan());
    } catch (galat) {
      setSalah(galat instanceof GalatServer ? galat.message : PESAN_LURING);
    }
    setSibuk(false);
  };

  return (
    <Layar
      judul="Masukkan kode"
      onKembali={onKembali}
      classIsi="gap-6 pendek:gap-5"
      bawah={
        <>
          {salah ? <p role="alert" className="text-isi text-habis-teks">{salah}</p> : null}
          <Tombol disabled={!siap} onClick={() => void tekan()}>Sambungkan</Tombol>
        </>
      }
    >
      <div
        className={twClassNames(
          "w-full flex-none",
          kode && "[&_input]:font-angka [&_input]:text-angka-baris [&_input]:tracking-[0.14em]",
        )}
      >
        <KolomIsian
          label="Kode dari HP pemilik"
          placeholder="6 angka"
          inputMode="numeric"
          autoFocus
          nilai={kode}
          onUbah={(teks) => setKode(teks.replace(/\D/g, "").slice(0, 6))}
        />
      </div>
      <KolomIsian
        label="Nama Anda"
        placeholder="Ketik nama"
        autoCapitalize="words"
        maxLength={40}
        nilai={nama}
        onUbah={setNama}
      />
    </Layar>
  );
}
