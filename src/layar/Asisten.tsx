import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { Layar, useKembali } from "@/bagian/Layar";
import { useBacakan } from "@/bagian/useBacakan";
import { useToko } from "@/data/Toko";
import { CONTOH, pahami, periksa, type Hasil } from "@/logika/asisten";
import type { Barang } from "@/logika/tipe";
import { BARIS, Daftar } from "@/ui/components/Baris";
import { Tombol } from "@/ui/components/Tombol";
import { twClassNames } from "@/ui/utils";
import type { StatusIzin } from "./AsistenIzin";

/** Dari kalimat pemilik menjadi satu usulan, atau penjelasan kenapa tidak bisa. */
export function ajukan(kalimat: string, barang: Barang[]): Hasil {
  const minta = pahami(kalimat);
  if (!minta) return { pesan: "Maaf, saya belum mengerti. Coba tekan salah satu contoh." };
  return periksa(minta, barang);
}

/** Dikirim oleh layar Mendengarkan kalau permintaannya tidak bisa diajukan. */
export interface StatusAsisten {
  pesan: string;
}

/** Layar 20. */
export function Asisten() {
  const toko = useToko();
  const pindah = useNavigate();
  const kembali = useKembali("/");
  const kiriman = useLocation().state as StatusAsisten | null;
  const [pesan, setPesan] = useState(kiriman?.pesan ?? null);
  const [ketikan, setKetikan] = useState("");
  const kartu = useRef<HTMLDivElement>(null);
  const sapaan = pesan ?? "Mau tambah, ubah, atau hapus barang apa?";
  const suara = useBacakan(sapaan);

  useEffect(() => {
    if (pesan) kartu.current?.scrollIntoView({ block: "nearest" });
  }, [pesan]);

  const kirim = (kalimat: string) => {
    const hasil = ajukan(kalimat, toko.barang);
    if ("pesan" in hasil) return setPesan(hasil.pesan);
    void pindah("/asisten/izin", { state: { kalimat, usulan: hasil.usulan } satisfies StatusIzin });
  };

  const adaKetikan = ketikan.trim() !== "";

  return (
    <Layar
      judul="Asisten"
      onKembali={kembali}
      kanan={<TombolBacakan suara={suara} label="Dengar lagi" />}
      suara={<KotakSuara suara={suara} />}
      bawah={
        <form
          className="flex w-full flex-col gap-3 pendek:gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (adaKetikan) kirim(ketikan.trim());
          }}
        >
          {adaKetikan ? (
            <Tombol key="kirim" type="submit">Kirim</Tombol>
          ) : (
            <Tombol key="bicara" onClick={() => void pindah("/asisten/dengar")}>
              <Ikon nama="mikrofon" className="h-7 w-7" />
              Tekan lalu bicara
            </Tombol>
          )}
          <input
            className="min-h-16 w-full flex-none rounded-sedang border-2 border-batas px-4 text-isi-tebal text-teks transition-colors duration-150 outline-none placeholder:text-isi placeholder:text-teks-kedua placeholder:opacity-100 focus:border-teks"
            type="text"
            autoComplete="off"
            enterKeyHint="send"
            aria-label="Atau ketik di sini"
            placeholder="Atau ketik di sini"
            value={ketikan}
            onChange={(e) => setKetikan(e.target.value)}
          />
        </form>
      }
    >
      <div ref={kartu} className="flex w-full flex-none flex-col gap-3 pendek:gap-2">
        <p role="status" className="text-judul text-balance text-teks">
          {sapaan}
        </p>
        <p className="text-isi text-teks-kedua">Tekan salah satu contoh, atau bicara:</p>
      </div>
      <Daftar className="-mt-1">
        {CONTOH.map((contoh) => (
          <button
            key={contoh}
            type="button"
            className={twClassNames(BARIS, "min-h-19 py-3 text-isi-tebal text-teks pendek:min-h-16")}
            onClick={() => kirim(contoh)}
          >
            <span className="min-w-0 grow basis-0">{contoh}</span>
            <Ikon nama="kanan" className="-mr-1 text-teks-kedua" />
          </button>
        ))}
      </Daftar>
      <p className="text-isi text-teks-kedua">Tidak ada yang berubah sebelum Anda menekan Ya.</p>
    </Layar>
  );
}
