import { useState } from "react";
import { Tombol } from "@/ui/components/Tombol";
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
  return (
    <LembarBawah judul={judul} keterangan={keterangan} onTutup={onTutup}>
      <form
        className="flex w-full flex-col gap-3"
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
            onFocus={(e) => e.currentTarget.select()}
            nilai={nilai[n] ?? ""}
            onUbah={(baru) => setNilai(nilai.map((lama, m) => (m === n ? baru : lama)))}
          />
        ))}
        <p role="status" className={`min-h-6 text-isi font-isi ${salah ? "text-habis" : "text-teks"}`}>
          {info}
        </p>
        <Tombol type="submit" disabled={!!salah}>{tombol}</Tombol>
        <Tombol tipe="kedua" onClick={onTutup}>Tidak jadi</Tombol>
      </form>
    </LembarBawah>
  );
}
