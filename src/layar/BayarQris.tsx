import { useState } from "react";
import { useNavigate } from "react-router";
import { LembarPembeli, TombolPembeli } from "@/bagian/PilihPembeli";
import { useToko } from "@/data/Toko";
import { rupiah } from "@/logika/format";
import { Tombol } from "@/ui/components/Tombol";
import { KerangkaBayar, usePembeliDibawa, useTotalBelanja } from "./Bayar";

export function BayarQris() {
  const { aksi } = useToko();
  const pindah = useNavigate();
  const jumlah = useTotalBelanja();
  const [pembeli, setPembeli] = useState(usePembeliDibawa());
  const [memilih, setMemilih] = useState(false);
  const langkah = ["Minta pembeli scan QRIS warung", `Cek uang ${rupiah(jumlah)} sudah masuk di HP Anda`];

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
      <ol className="flex w-full flex-none flex-col items-start gap-4 rounded-besar bg-kartu px-4 py-[18px]">
        {langkah.map((teks, i) => (
          <li key={teks} className="flex w-full items-center gap-3.5">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-utama text-isi-tebal font-isi-tebal text-kartu">
              {i + 1}
            </span>
            <span className="grow basis-0 text-isi-tebal font-isi-tebal text-teks">{teks}</span>
          </li>
        ))}
      </ol>
      <TombolPembeli pembeli={pembeli} onBuka={() => setMemilih(true)} />
    </KerangkaBayar>
  );
}
