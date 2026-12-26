import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarBawah } from "@/bagian/LembarBawah";
import { useToko, type StatusServer } from "@/data/Toko";
import { tanggalPendek } from "@/logika/format";
import { GalatServer, PESAN_LURING, type HpTersambung as Hp } from "@/server/api";
import { Daftar } from "@/ui/components/Baris";
import { Tombol } from "@/ui/components/Tombol";

export function HpTersambung() {
  const { server } = useToko();
  return server ? <Isi server={server} /> : <Navigate to="/setelan" replace />;
}

const pesanDari = (galat: unknown) => (galat instanceof GalatServer ? galat.message : PESAN_LURING);

function Isi({ server: { api, sesi } }: { server: StatusServer }) {
  const pindah = useNavigate();
  const kembali = useKembali("/setelan");
  const pemilik = sesi.saya.peran === "pemilik";
  const [daftar, setDaftar] = useState<Hp[] | null>(null);
  const [salah, setSalah] = useState<string | null>(null);
  const [ditanya, setDitanya] = useState<Hp | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [gagalHapus, setGagalHapus] = useState<string | null>(null);

  const ambil = useCallback(async () => {
    setSalah(null);
    try {
      setDaftar(await api.daftarHp());
    } catch (galat) {
      setSalah(pesanDari(galat));
    }
  }, [api]);
  useEffect(() => void ambil(), [ambil]);

  const hapus = async (hp: Hp) => {
    setSibuk(true);
    setGagalHapus(null);
    try {
      await api.cabutHp(hp.id);
      setDaftar((lama) => lama?.filter((x) => x.id !== hp.id) ?? null);
      setDitanya(null);
    } catch (galat) {
      setGagalHapus(pesanDari(galat));
    }
    setSibuk(false);
  };

  return (
    <Layar
      judul="HP yang terhubung"
      onKembali={kembali}
      bawah={pemilik ? <Tombol onClick={() => void pindah("/hp/kode")}>Tambah HP</Tombol> : null}
      lembar={
        ditanya ? (
          <LembarBawah
            judul={`Hapus HP ${ditanya.nama}?`}
            keterangan="HP itu tidak bisa lagi melihat harga atau mencatat penjualan. Penjualan yang belum terkirim dari HP itu tidak akan masuk."
            onTutup={() => setDitanya(null)}
          >
            {gagalHapus ? <p role="alert" className="text-isi text-habis-teks">{gagalHapus}</p> : null}
            <Tombol tipe="bahaya" disabled={sibuk} onClick={() => void hapus(ditanya)}>Ya, hapus</Tombol>
            <Tombol tipe="kedua" onClick={() => setDitanya(null)}>Tidak jadi</Tombol>
          </LembarBawah>
        ) : null
      }
    >
      {salah ? (
        <>
          <p role="alert" className="text-isi text-habis-teks">{salah}</p>
          <Tombol tipe="kedua" onClick={() => void ambil()}>Coba lagi</Tombol>
        </>
      ) : daftar ? null : (
        <p role="status" className="text-isi text-teks-kedua">Mengambil daftar HP…</p>
      )}
      {daftar ? (
        <Daftar className="-mt-2">
          {daftar.map((hp) => (
            <div key={hp.id} className="flex min-h-22 w-full flex-none items-center gap-3 py-3">
              <div className="flex min-w-0 grow basis-0 flex-col items-start">
                <span className="w-full break-words text-isi-tebal text-teks">
                  {hp.nama}
                  {hp.id === sesi.saya.id ? " (HP ini)" : ""}
                </span>
                <span className="text-isi text-teks-kedua">Sejak {tanggalPendek(hp.sejak)}</span>
              </div>
              {pemilik && hp.peran !== "pemilik" ? (
                <button
                  type="button"
                  aria-label={`Hapus HP ${hp.nama}`}
                  onClick={() => {
                    setGagalHapus(null);
                    setDitanya(hp);
                  }}
                  className="tekan -mr-2 flex min-h-12 flex-none items-center justify-center gap-2 rounded-kecil px-2 text-isi font-semibold text-habis-teks active:bg-habis-redup"
                >
                  <Ikon nama="hapus" />
                  Hapus
                </button>
              ) : null}
            </div>
          ))}
        </Daftar>
      ) : null}
    </Layar>
  );
}
