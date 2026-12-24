import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { Layar, useKembali } from "@/bagian/Layar";
import { useBacakan } from "@/bagian/useBacakan";
import { useToko } from "@/data/Toko";
import { CONTOH, pahami, periksa, type Hasil } from "@/logika/asisten";
import type { Barang } from "@/logika/tipe";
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
  const tombolBesar =
    "flex h-20 w-full flex-none cursor-pointer items-center justify-center gap-3 rounded-besar bg-utama text-harga font-harga text-kartu transition-all duration-150 active:scale-95 active:bg-utama-tekan pendek:h-16";

  return (
    <Layar
      judul="Asisten"
      onKembali={kembali}
      suara={<KotakSuara suara={suara} />}
      bawah={
        <form
          className="flex w-full flex-col items-start gap-3 pendek:gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (adaKetikan) kirim(ketikan.trim());
          }}
        >
          {adaKetikan ? (
            <button key="kirim" type="submit" className={tombolBesar}>
              Kirim
            </button>
          ) : (
            <button key="bicara" type="button" className={tombolBesar} onClick={() => void pindah("/asisten/dengar")}>
              <Ikon nama="mikrofon" className="h-9 w-9 text-kartu" />
              Tekan lalu bicara
            </button>
          )}
          <div className="flex h-16 w-full flex-none items-center rounded-besar border-2 border-solid border-teks-kedua bg-kartu px-4 focus-within:border-utama">
            <input
              className="grow basis-0 self-stretch text-isi-tebal font-isi-tebal text-teks outline-none placeholder:text-teks-kedua placeholder:opacity-100"
              type="text"
              autoComplete="off"
              enterKeyHint="send"
              aria-label="Atau ketik di sini"
              placeholder="Atau ketik di sini"
              value={ketikan}
              onChange={(e) => setKetikan(e.target.value)}
            />
          </div>
        </form>
      }
    >
      <div
        ref={kartu}
        className="flex w-full flex-none flex-col items-start gap-3 rounded-besar bg-kartu px-4 py-4 pendek:py-3"
      >
        <p role="status" className="text-isi-tebal font-isi-tebal text-teks">
          {sapaan}
        </p>
        <TombolBacakan suara={suara} label="Dengar lagi" />
      </div>
      <p className="text-isi font-isi text-teks-kedua">Tekan salah satu contoh, atau bicara:</p>
      {CONTOH.map((contoh) => (
        <button
          key={contoh}
          type="button"
          className="flex w-full flex-none cursor-pointer items-center rounded-besar border border-solid border-garis bg-kartu px-4 py-4 text-left text-isi-tebal font-isi-tebal text-teks transition-all duration-150 active:scale-95 active:bg-utama-muda"
          onClick={() => kirim(contoh)}
        >
          {contoh}
        </button>
      ))}
      <p className="text-isi font-isi text-teks-kedua">Tidak ada yang berubah sebelum Anda menekan Ya.</p>
    </Layar>
  );
}
