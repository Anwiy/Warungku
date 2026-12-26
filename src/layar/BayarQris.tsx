import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { LembarPembeli, TombolPembeli } from "@/bagian/PilihPembeli";
import { useToko } from "@/data/Toko";
import { Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { KerangkaBayar, usePembeliDibawa, useTotalBelanja } from "./Bayar";

export function BayarQris() {
  const { aksi } = useToko();
  const pindah = useNavigate();
  const jumlah = useTotalBelanja();
  const [pembeli, setPembeli] = useState(usePembeliDibawa());
  const [memilih, setMemilih] = useState(false);

  const selesai = () => {
    const id = aksi.jual({ cara: "qris", pelanggan: pembeli });
    if (id) void pindah(`/selesai/${id}`, { replace: true });
  };

  return (
    <KerangkaBayar
      cara="qris"
      jumlah={jumlah}
      pembeli={pembeli}
      bawah={<Tombol onClick={selesai}>Uang sudah masuk</Tombol>}
      lembar={
        memilih ? (
          <LembarPembeli pembeli={pembeli} onPilih={setPembeli} onTutup={() => setMemilih(false)} />
        ) : null
      }
    >
      <ol className="flex w-full flex-none flex-col divide-y divide-garis">
        <Langkah nomor={1}>Minta pembeli scan QRIS warung</Langkah>
        <Langkah nomor={2}>
          Cek uang <Rupiah n={jumlah} ukuran="harga" className="block" /> sudah masuk di HP Anda
        </Langkah>
      </ol>
      <TombolPembeli pembeli={pembeli} onBuka={() => setMemilih(true)} />
    </KerangkaBayar>
  );
}

function Langkah({ nomor, children }: { nomor: number; children: ReactNode }) {
  return (
    <li className="flex w-full items-baseline gap-3 py-4 first:pt-1">
      <span className="w-5 flex-none font-angka text-angka-kecil font-semibold text-teks-kedua">{nomor}</span>
      <span className="min-w-0 grow basis-0 text-isi-tebal text-teks">{children}</span>
    </li>
  );
}
