import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { Layar, useKembali } from "@/bagian/Layar";
import { useBacakan } from "@/bagian/useBacakan";
import { useToko } from "@/data/Toko";
import { kalimatSudah, type Usulan } from "@/logika/asisten";
import { labelSatuan, rupiah } from "@/logika/format";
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
      classIsi="items-center justify-center-safe gap-4 pb-0 pendek:gap-3"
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
      <div className="flex h-28 w-28 flex-none items-center justify-center rounded-full bg-utama pendek:h-20 pendek:w-20">
        <Ikon nama="centang" className="h-16 w-16 text-kartu pendek:h-12 pendek:w-12" />
      </div>
      <h1 className="text-center text-judul font-judul text-teks">{JUDUL[usulan.jenis]}</h1>
      {usulan.jenis === "hapus" ? (
        <div className="flex w-full flex-none flex-col items-center gap-1 rounded-[20px] bg-kartu px-5 py-5 text-center">
          <span className="text-harga font-harga text-teks">{barang?.nama}</span>
          <span className="text-isi font-isi text-teks-kedua">Tidak ada lagi di daftar harga</span>
        </div>
      ) : (
        <div className="flex w-full flex-none flex-col items-center gap-1 rounded-[20px] bg-utama-muda px-5 py-5 text-center">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            {usulan.jenis === "tambah"
              ? `${usulan.nama}, per ${usulan.satuan}`
              : `${barang?.nama ?? usulan.sebutan}${satuan ? `, ${labelSatuan(satuan)}` : ""}`}
          </span>
          <span className="text-angka-besar font-angka-besar text-utama">
            {rupiah(usulan.jenis === "tambah" ? usulan.harga : usulan.baru)}
          </span>
        </div>
      )}
      <div className="flex flex-none items-center gap-3">
        <TombolBacakan suara={suara} label="Dengar lagi" />
        <TombolKecil label="Urungkan" jenis="urungkan" onClick={() => void urungkan()} />
      </div>
      {gagal ? <p role="alert" className="text-center text-isi font-isi text-habis">{gagal}</p> : null}
    </Layar>
  );
}
