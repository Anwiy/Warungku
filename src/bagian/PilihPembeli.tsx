import { useState } from "react";
import { buatId } from "@/data/simpanan";
import { useToko } from "@/data/Toko";
import { cocokCari, namaSama } from "@/logika/format";
import type { Pelanggan } from "@/logika/tipe";
import { Daftar } from "@/ui/components/Baris";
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
      <Ikon nama="orang" />
      {pembeli ? (
        <span className="line-clamp-2 min-w-0 text-left">Pembeli: {pembeli.nama}</span>
      ) : (
        <span className="flex min-w-0 flex-col items-start text-left">
          Tambah nama pembeli
          <span className="text-label font-medium text-teks-kedua">(boleh kosong)</span>
        </span>
      )}
    </Tombol>
  );
}

interface BarisPilihOrangProps {
  nama: string;
  keterangan?: string;
  dipilih: boolean;
  /** Oranye hanya kalau yang dipilih akan berhutang. */
  warna?: "biasa" | "hutang";
  onClick: () => void;
}

/** Satu nama untuk dipilih, di dalam Daftar. Yang dipilih dicentang. */
export function BarisPilihOrang({ nama, keterangan, dipilih, warna = "biasa", onClick }: BarisPilihOrangProps) {
  return (
    <div className="flex w-full flex-none py-1">
      <button
        type="button"
        aria-pressed={dipilih}
        onClick={onClick}
        className={twClassNames(
          "tekan -mx-2 flex min-h-14 grow items-center gap-3 rounded-kecil px-2 py-2 text-left text-teks active:bg-angkat",
          keterangan && "min-h-18",
          dipilih && "bg-pilih text-di-pilih active:bg-pilih",
          dipilih && warna === "hutang" && "bg-hutang-redup text-teks active:bg-hutang-redup",
        )}
      >
        <span
          className={twClassNames(
            "flex h-8 w-8 flex-none items-center justify-center rounded-full border-2 border-batas",
            dipilih && "border-di-pilih",
            dipilih && warna === "hutang" && "border-hutang bg-hutang text-di-hutang",
          )}
        >
          {dipilih ? <Ikon nama="centang" className="h-5 w-5" tebal={3} /> : null}
        </span>
        <span className="flex min-w-0 grow basis-0 flex-col">
          <span className="text-isi-tebal">{nama}</span>
          {keterangan ? <span className="text-isi text-teks-kedua">{keterangan}</span> : null}
        </span>
      </button>
    </div>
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
        // Melebar ke tepi supaya latar baris yang dipilih tidak terpotong.
        <div className="-mx-2 flex max-h-[36dvh] flex-col self-stretch overflow-y-auto px-2">
          <Daftar>
            {daftar.map((p) => (
              <BarisPilihOrang key={p.id} nama={p.nama} dipilih={p.id === pembeli?.id} onClick={() => pilih(p)} />
            ))}
          </Daftar>
          {daftar.length ? null : (
            <p role="status" className="text-isi text-teks-kedua">
              Tidak ada orang bernama “{dicari.trim()}”.
            </p>
          )}
        </div>
      ) : null}
      <Tombol tipe="kedua" onClick={() => setMenulis(true)}>
        <Ikon nama="tambah" />
        Tulis nama baru
      </Tombol>
      {pembeli ? (
        <Tombol tipe="kedua" className="text-habis-teks" onClick={() => pilih(null)}>
          <Ikon nama="hapus" />
          Hapus nama
        </Tombol>
      ) : null}
      <Tombol tipe="kedua" onClick={onTutup}>Tidak jadi</Tombol>
    </LembarBawah>
  );
}

const rapikan = (teks: string) => teks.trim().replace(/\s+/g, " ");
