import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { Layar, useKembali } from "@/bagian/Layar";
import { useBacakan } from "@/bagian/useBacakan";
import { useToko } from "@/data/Toko";
import { kalimatSudah, type Usulan } from "@/logika/asisten";
import { labelSatuan } from "@/logika/format";
import { Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKecil } from "@/ui/components/TombolKecil";

export interface StatusSudah {
  usulan: Usulan;
  barangId: string;
}

/** Layar 25, 26, dan 27. */
export function AsistenSudah() {
  const status = useLocation().state as StatusSudah | null;
  if (!status?.usulan) return <Navigate to="/asisten" replace />;
  return <Sudah {...status} />;
}

const JUDUL = { tambah: "Barang ditambahkan", ubah: "Harga sudah diubah", hapus: "Barang sudah dihapus" };

function Sudah({ usulan, barangId }: StatusSudah) {
  const { barang: daftar, aksi } = useToko();
  const pindah = useNavigate();
  const mintaLagi = useKembali("/asisten");
  const barang = daftar.find((b) => b.id === barangId);
  const satuan = usulan.jenis === "ubah" ? barang?.satuan.find((s) => s.id === usulan.satuanId) : undefined;
  const suara = useBacakan(kalimatSudah(usulan, barang));

  const [gagal, setGagal] = useState<string | null>(null);
  const urungkan = async () => {
    let galat: string | null = null;
    if (usulan.jenis === "tambah") galat = await aksi.hapusBarang(barangId);
    else if (usulan.jenis === "hapus") galat = await aksi.pulihkanBarang(barangId);
    // Kalau harganya sudah diganti lagi (atau sudah diurungkan), jangan ditimpa.
    else if (satuan?.harga === usulan.baru) galat = await aksi.ubahHarga(barangId, usulan.satuanId, usulan.lama);
    if (galat) setGagal(galat);
    else void pindah("/harga", { replace: true });
  };

  return (
    <Layar
      classIsi="gap-5 pt-5 pendek:gap-3"
      suara={<KotakSuara suara={suara} />}
      bawah={
        <>
          <Tombol onClick={() => void pindah("/harga")}>Lihat daftar harga</Tombol>
          <Tombol tipe="kedua" onClick={mintaLagi}>
            Minta yang lain
          </Tombol>
        </>
      }
    >
      <div className="flex w-full flex-none items-center gap-3">
        <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-utama text-di-utama">
          <Ikon nama="centang" tebal={3} className="h-5 w-5" />
        </span>
        <h1 className="min-w-0 grow basis-0 text-judul text-teks">{JUDUL[usulan.jenis]}</h1>
      </div>
      <div className="flex w-full flex-none flex-col gap-1 border-y border-garis py-5 pendek:py-4">
        {usulan.jenis === "hapus" ? (
          <>
            <span className="text-judul text-teks">{barang?.nama}</span>
            <span className="text-isi text-teks-kedua">Tidak ada lagi di daftar harga</span>
          </>
        ) : (
          <>
            <span className="text-isi-tebal text-teks">
              {usulan.jenis === "tambah"
                ? `${usulan.nama}, per ${usulan.satuan}`
                : `${barang?.nama ?? usulan.sebutan}${satuan ? `, ${labelSatuan(satuan)}` : ""}`}
            </span>
            <Rupiah n={usulan.jenis === "tambah" ? usulan.harga : usulan.baru} ukuran="raksasa" className="text-utama-teks" />
          </>
        )}
      </div>
      <div className="grid w-full flex-none grid-cols-2 gap-3 *:min-h-14 *:rounded-sedang *:px-2">
        <TombolKecil label="Urungkan" ikon="urungkan" onClick={() => void urungkan()} />
        <TombolBacakan suara={suara} label="Dengar lagi" />
      </div>
      {gagal ? <p role="alert" className="text-isi text-habis-teks">{gagal}</p> : null}
    </Layar>
  );
}
