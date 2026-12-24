import { useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { Layar, useKembali } from "@/bagian/Layar";
import { useToko } from "@/data/Toko";
import { CONTOH_SUARA } from "@/logika/asisten";
import { Tombol } from "@/ui/components/Tombol";
import { ajukan, type StatusAsisten } from "./Asisten";
import type { StatusIzin } from "./AsistenIzin";

/** Layar 21. Milestone 1: hanya meniru mendengarkan, kalimatnya selalu contoh telur. */
export function AsistenDengar() {
  const toko = useToko();
  const pindah = useNavigate();
  const kembali = useKembali("/asisten");

  const selesai = () => {
    const hasil = ajukan(CONTOH_SUARA, toko.barang);
    if ("pesan" in hasil) {
      void pindah("/asisten", { replace: true, state: { pesan: hasil.pesan } satisfies StatusAsisten });
    } else {
      void pindah("/asisten/izin", {
        replace: true,
        state: { kalimat: CONTOH_SUARA, usulan: hasil.usulan } satisfies StatusIzin,
      });
    }
  };

  return (
    <Layar
      judul="Asisten"
      onKembali={kembali}
      classIsi="items-center justify-center-safe gap-6 pb-0 pendek:gap-4"
      bawah={
        <>
          <Tombol onClick={selesai}>Selesai bicara</Tombol>
          <Tombol tipe="kedua" onClick={kembali}>
            Batal
          </Tombol>
        </>
      }
    >
      <div className="flex h-44 w-44 flex-none items-center justify-center rounded-full bg-utama-muda pendek:h-28 pendek:w-28">
        <div className="flex h-28 w-28 flex-none items-center justify-center rounded-full bg-utama pendek:h-20 pendek:w-20">
          <Ikon nama="mikrofon" className="h-14 w-14 text-kartu pendek:h-10 pendek:w-10" />
        </div>
      </div>
      <p className="text-judul font-judul text-teks">Silakan bicara</p>
      <div role="status" className="flex w-full flex-none flex-col items-start gap-1 rounded-besar bg-kartu px-4 py-4">
        <span className="text-isi font-isi text-teks-kedua">Yang saya dengar:</span>
        <span className="text-isi-tebal font-isi-tebal text-teks">{CONTOH_SUARA}</span>
      </div>
    </Layar>
  );
}
