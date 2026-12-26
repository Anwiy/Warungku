import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { useSekarang } from "@/bagian/PitaStatus";
import { useToko } from "@/data/Toko";
import { GalatServer, PESAN_LURING, type Api } from "@/server/api";
import { Tombol } from "@/ui/components/Tombol";

export function KodeHp() {
  const { server } = useToko();
  if (!server) return <Navigate to="/setelan" replace />;
  if (server.sesi.saya.peran !== "pemilik") return <Navigate to="/hp" replace />;
  return <Kode api={server.api} />;
}

const BERLAKU = 15 * 60_000;

function Kode({ api }: { api: Api }) {
  const kembali = useKembali("/hp");
  const sekarang = useSekarang(5_000);
  /** `sampai` memakai jam HP ini, karena jam HP sering tidak sama dengan jam server. */
  const [kode, setKode] = useState<{ angka: string; sampai: number } | null>(null);
  const [salah, setSalah] = useState<string | null>(null);
  const sudahMinta = useRef(false);

  const minta = useCallback(async () => {
    setKode(null);
    setSalah(null);
    try {
      const mulai = Date.now();
      setKode({ angka: (await api.buatUndangan()).kode, sampai: mulai + BERLAKU });
    } catch (galat) {
      setSalah(galat instanceof GalatServer ? galat.message : PESAN_LURING);
    }
  }, [api]);

  useEffect(() => {
    // Kode baru mematikan kode lama, jadi mintanya cukup sekali.
    if (sudahMinta.current) return;
    sudahMinta.current = true;
    void minta();
  }, [minta]);

  const menit = kode ? Math.min(15, Math.ceil((kode.sampai - sekarang) / 60_000)) : 0;
  const habis = kode !== null && menit <= 0;

  return (
    <Layar
      judul="Kode untuk HP baru"
      onKembali={kembali}
      classIsi="gap-5"
      bawah={
        salah || habis ? (
          <Tombol onClick={() => void minta()}>{salah ? "Coba lagi" : "Buat kode baru"}</Tombol>
        ) : (
          <Tombol onClick={kembali}>Selesai</Tombol>
        )
      }
    >
      <p className="text-isi-tebal text-teks">
        Di HP baru, buka aplikasi ini, tekan “Saya punya kode”, lalu ketik:
      </p>
      <div
        className="kertas flex min-h-44 w-full flex-none animate-naik flex-col items-center justify-center gap-2 px-tepi py-6 text-center"
      >
        {kode && !habis ? (
          <>
            <span role="status" className="sr-only">
              Kode: {[...kode.angka].join(" ")}
            </span>
            <span
              aria-hidden="true"
              className="font-angka text-angka-raksasa font-semibold whitespace-nowrap tabular-nums [word-spacing:0.06em]"
            >
              {kode.angka.slice(0, 3)} {kode.angka.slice(3)}
            </span>
            <span className="text-isi text-teks-kedua">Berlaku {menit} menit</span>
          </>
        ) : (
          <span role="status" className="text-isi-tebal text-teks">
            {salah ?? (habis ? "Kode ini sudah tidak berlaku." : "Membuat kode…")}
          </span>
        )}
      </div>
      <p className="text-isi text-teks-kedua">
        Berikan hanya kepada orang yang Anda percaya. HP itu bisa melihat hutang dan mengubah harga.
      </p>
    </Layar>
  );
}
