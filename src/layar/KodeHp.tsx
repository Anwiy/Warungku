import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { useSekarang } from "@/bagian/PitaStatus";
import { useToko } from "@/data/Toko";
import { GalatServer, PESAN_LURING, type Api } from "@/server/api";
import { Tombol } from "@/ui/components/Tombol";

export function KodeHp() {
  const { server } = useToko();
  if (!server) return <Navigate to="/harga" replace />;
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
      bawah={
        salah || habis ? (
          <Tombol onClick={() => void minta()}>{salah ? "Coba lagi" : "Buat kode baru"}</Tombol>
        ) : (
          <Tombol onClick={kembali}>Selesai</Tombol>
        )
      }
    >
      <p className="text-isi-tebal font-isi-tebal text-teks">
        Di HP baru, buka aplikasi ini, tekan “Saya punya kode”, lalu ketik:
      </p>
      <div role="status" className="flex w-full flex-none flex-col items-center gap-1 rounded-[20px] bg-utama-muda px-5 py-5 text-center">
        {kode && !habis ? (
          <>
            <span className="text-angka-besar font-angka-besar text-utama">
              {kode.angka.slice(0, 3)} {kode.angka.slice(3)}
            </span>
            <span className="text-isi font-isi text-teks">Berlaku {menit} menit</span>
          </>
        ) : (
          <span className="text-isi-tebal font-isi-tebal text-teks">
            {salah ?? (habis ? "Kode ini sudah tidak berlaku." : "Membuat kode…")}
          </span>
        )}
      </div>
      <p className="text-isi font-isi text-teks-kedua">
        Berikan hanya kepada orang yang Anda percaya. HP itu bisa melihat hutang dan mengubah harga.
      </p>
    </Layar>
  );
}
