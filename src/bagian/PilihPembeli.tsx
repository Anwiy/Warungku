import { useState } from "react";
import { buatId } from "@/data/simpanan";
import { useToko } from "@/data/Toko";
import { cocokCari, namaSama } from "@/logika/format";
import type { Pelanggan } from "@/logika/tipe";
import { Tombol } from "@/ui/components/Tombol";
import { twClassNames } from "@/ui/utils";
import { Ikon } from "./Ikon";
import { KolomCari } from "./KolomCari";
import { LembarBawah } from "./LembarBawah";
import { LembarKetik } from "./LembarKetik";

/** Lebih dari ini, daftarnya diberi kolom cari. */
const PERLU_CARI = 6;

interface PilihPembeliProps {
  pembeli: Pelanggan | null;
  onBuka: () => void;
}

/** Nama pembeli untuk cash dan QRIS. Boleh diabaikan, tidak pernah menahan pembayaran. */
export function TombolPembeli({ pembeli, onBuka }: PilihPembeliProps) {
  return (
    <Tombol tipe="kedua" onClick={onBuka}>
      {pembeli ? (
        <span className="block max-w-[min(310px,calc(100vw-80px))] truncate">Pembeli: {pembeli.nama}</span>
      ) : (
        <span className="flex flex-col items-center">
          Tambah nama pembeli
          <span className="text-label font-label">(boleh kosong)</span>
        </span>
      )}
    </Tombol>
  );
}

interface LembarPembeliProps {
  pembeli: Pelanggan | null;
  /** Orang baru belum disimpan di sini; ia ikut tersimpan bersama penjualannya. */
  onPilih: (pembeli: Pelanggan | null) => void;
  onTutup: () => void;
}

export function LembarPembeli({ pembeli, onPilih, onTutup }: LembarPembeliProps) {
  const { pelanggan } = useToko();
  // Belum ada siapa-siapa: langsung ke isian nama.
  const [menulis, setMenulis] = useState(!pelanggan.length && !pembeli);
  const [dicari, setDicari] = useState("");

  const pilih = (p: Pelanggan | null) => {
    onPilih(p);
    onTutup();
  };

  if (menulis) {
    return (
      <LembarKetik
        judul="Nama pembeli"
        isian={[{ label: "Nama", petunjuk: "Ketik nama" }]}
        tombol="Pakai nama ini"
        periksa={([teks = ""]) => {
          if (!rapikan(teks)) return "Ketik namanya dulu.";
          const kembar = pelanggan.find((p) => namaSama(p.nama, teks));
          return kembar
            ? `${kembar.nama} sudah ada di daftar. Kalau orangnya lain, tambahkan keterangan, misalnya ${kembar.nama} RT 2.`
            : null;
        }}
        onSimpan={([teks = ""]) => pilih({ id: buatId(), nama: rapikan(teks).slice(0, 40), wa: "" })}
        onTutup={onTutup}
      />
    );
  }

  const semua = [...pelanggan].sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  const daftar = semua.filter((p) => cocokCari(p.nama, dicari));
  return (
    <LembarBawah judul="Siapa pembelinya?" onTutup={onTutup}>
      {semua.length > PERLU_CARI ? <KolomCari petunjuk="Cari nama orang" nilai={dicari} onUbah={setDicari} /> : null}
      {semua.length ? (
        <div className="flex max-h-[36dvh] w-full flex-col gap-2 overflow-y-auto pendek:max-h-[26dvh]">
          {daftar.map((p) => {
            const dipilih = p.id === pembeli?.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={dipilih}
                onClick={() => pilih(p)}
                className={twClassNames(
                  "flex min-h-14 w-full flex-none cursor-pointer items-center gap-3 rounded-besar border border-solid border-garis bg-kartu px-4 py-2 text-left transition-all duration-150 active:bg-utama-muda",
                  dipilih && "border-[3px] border-utama bg-utama-muda",
                )}
              >
                <Ikon nama="orang" className={`h-7 w-7 ${dipilih ? "text-utama" : "text-teks-kedua"}`} />
                <span className="min-w-0 grow basis-0 text-isi-tebal font-isi-tebal text-teks">{p.nama}</span>
                {dipilih ? <Ikon nama="centang" className="h-7 w-7 text-utama" /> : null}
              </button>
            );
          })}
          {daftar.length ? null : (
            <p role="status" className="text-isi font-isi text-teks-kedua">
              Tidak ada orang bernama “{dicari.trim()}”.
            </p>
          )}
        </div>
      ) : null}
      <Tombol tipe="kedua" onClick={() => setMenulis(true)}>Tulis nama baru</Tombol>
      {pembeli ? <Tombol tipe="bahaya" onClick={() => pilih(null)}>Hapus nama</Tombol> : null}
      <Tombol tipe="kedua" onClick={onTutup}>Tidak jadi</Tombol>
    </LembarBawah>
  );
}

const rapikan = (teks: string) => teks.trim().replace(/\s+/g, " ");
