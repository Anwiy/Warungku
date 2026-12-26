import { useEffect, useState } from "react";
import { Tombol } from "@/ui/components/Tombol";
import { twClassNames } from "@/ui/utils";
import { KolomIsian } from "./KolomIsian";
import { LembarBawah } from "./LembarBawah";

export interface Isian {
  label: string;
  jenis?: "teks" | "rupiah" | "jumlah";
  petunjuk: string;
  awal?: string;
  akhiran?: string;
}

interface LembarKetikProps {
  judul: string;
  keterangan?: string;
  isian: Isian[];
  tombol: string;
  /** Kosong = boleh disimpan. Isi = alasan belum boleh, ditulis di bawah isian. */
  periksa: (nilai: string[]) => string | null;
  /** Keterangan yang ikut berubah selagi mengetik, mis. "Harganya Rp8.400". */
  hasil?: (nilai: string[]) => string | null;
  onSimpan: (nilai: string[]) => void;
  onTutup: () => void;
}

/** Satu lembar untuk semua yang diketik sendiri: uang, berat, satuan, harga. */
export function LembarKetik({ judul, keterangan, isian, tombol, periksa, hasil, onSimpan, onTutup }: LembarKetikProps) {
  const [nilai, setNilai] = useState(() => isian.map((i) => i.awal ?? ""));
  const terisi = nilai.every((n) => n.trim());
  const salah = periksa(nilai);
  const info = salah ? (terisi ? salah : null) : (hasil?.(nilai) ?? null);
  // Pembaca layar menunggu ketikan berhenti; "Kurang Rp…" di setiap angka hanya membingungkan.
  const [dibacakan, setDibacakan] = useState(info);
  useEffect(() => {
    const tunggu = setTimeout(() => setDibacakan(info), 600);
    return () => clearTimeout(tunggu);
  }, [info]);

  return (
    <LembarBawah judul={judul} keterangan={keterangan} onTutup={onTutup}>
      <form
        className="flex w-full flex-none flex-col gap-3 [&_label]:scroll-mb-40"
        onSubmit={(e) => {
          e.preventDefault();
          if (!salah) onSimpan(nilai);
        }}
      >
        {isian.map((i, n) => (
          <KolomIsian
            key={i.label}
            label={i.label}
            jenis={i.jenis}
            placeholder={i.petunjuk}
            akhiran={i.akhiran}
            autoFocus={n === 0}
            onFocus={(e) => {
              e.currentTarget.select();
              // Isian pertama sudah di atas; yang berikutnya jangan tertutup tombol.
              if (n > 0) e.currentTarget.closest("label")?.scrollIntoView({ block: "nearest" });
            }}
            nilai={nilai[n] ?? ""}
            onUbah={(baru) => setNilai(nilai.map((lama, m) => (m === n ? baru : lama)))}
          />
        ))}
        {/*
          Papan ketik menutup separuh layar, jadi alasan dan tombol simpan selalu menempel di bawah.
          Tempat kalimatnya sudah disediakan, supaya isian tidak bergeser selagi diketik.
        */}
        <div className="sticky -bottom-5 -my-3 flex w-full flex-col gap-3 bg-lembar py-3">
          <p role="status" className="sr-only">{dibacakan}</p>
          <p
            aria-hidden="true"
            className={twClassNames(
              "-mt-1 text-isi text-teks",
              hasil ? "min-h-[1lh]" : "min-h-[2lh]",
              salah ? "text-habis-teks" : hasil && "text-isi-tebal",
            )}
          >
            {info}
          </p>
          <Tombol type="submit" disabled={!!salah}>{tombol}</Tombol>
        </div>
        <Tombol tipe="kedua" onClick={onTutup}>Tidak jadi</Tombol>
      </form>
    </LembarBawah>
  );
}
