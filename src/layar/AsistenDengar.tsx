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
      classIsi="gap-6 pt-3 pendek:gap-4"
      bawah={
        <>
          <Tombol onClick={selesai}>Selesai bicara</Tombol>
          <Tombol tipe="kedua" onClick={kembali}>
            Batal
          </Tombol>
        </>
      }
    >
      <p className="flex w-full flex-none items-center gap-3 border-b border-garis pb-6 text-judul text-utama-teks pendek:pb-4">
        <Ikon nama="mikrofon" className="-ml-1.5 h-10 w-10" />
        Silakan bicara
      </p>
      <div role="status" className="flex w-full flex-none flex-col gap-2">
        <span className="text-isi text-teks-kedua">Yang saya dengar:</span>
        <span className="block text-angka-baris font-semibold tracking-[-0.01em] text-balance text-teks">
          {CONTOH_SUARA}
          {/* Garis tulis: masih mencatat, belum selesai. */}
          <span
            aria-hidden="true"
            className="ml-1.5 inline-block h-[0.85em] w-[3px] translate-y-[0.1em] animate-[muncul_600ms_steps(2,jump-none)_infinite_alternate] bg-utama-teks"
          />
        </span>
      </div>
    </Layar>
  );
}
