import { useState } from "react";
import { KolomIsian } from "@/bagian/KolomIsian";
import { Layar } from "@/bagian/Layar";
import { GalatServer, PESAN_LURING, type Api, type Sesi } from "@/server/api";
import { Tombol } from "@/ui/components/Tombol";

interface NamaWarungProps {
  api: Api;
  /** Keluar dari akun Google ini, mis. kalau salah pilih akun. */
  onKembali: () => void;
  onMasuk: (sesi: Sesi) => void;
}

/** Pemilik baru, hanya sekali. */
export function NamaWarung({ api, onKembali, onMasuk }: NamaWarungProps) {
  const [nama, setNama] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [salah, setSalah] = useState<string | null>(null);
  const rapi = nama.trim().replace(/\s+/g, " ");

  const simpan = async () => {
    setSibuk(true);
    setSalah(null);
    try {
      onMasuk(await api.buatWarung(rapi));
    } catch (galat) {
      setSalah(galat instanceof GalatServer ? galat.message : PESAN_LURING);
      setSibuk(false);
    }
  };

  return (
    <Layar
      judul="Nama warung"
      onKembali={onKembali}
      bawah={
        <>
          {salah ? <p role="alert" className="text-isi font-isi text-habis">{salah}</p> : null}
          <Tombol disabled={!rapi || sibuk} onClick={() => void simpan()}>Simpan</Tombol>
        </>
      }
    >
      <KolomIsian
        label="Nama warung Anda"
        placeholder="Misalnya Warung Bu Tini"
        autoCapitalize="words"
        maxLength={60}
        autoFocus
        nilai={nama}
        onUbah={setNama}
      />
    </Layar>
  );
}
