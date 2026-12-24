import { useNavigate } from "react-router";
import { useToko } from "@/data/Toko";
import { rupiah } from "@/logika/format";
import { Tombol } from "@/ui/components/Tombol";
import { KerangkaBayar, useTotalBelanja } from "./Bayar";

export function BayarQris() {
  const { aksi } = useToko();
  const pindah = useNavigate();
  const jumlah = useTotalBelanja();
  const langkah = ["Minta pembeli scan QRIS warung", `Cek uang ${rupiah(jumlah)} sudah masuk di HP Anda`];

  const selesai = () => {
    const id = aksi.jual({ cara: "qris" });
    if (id) void pindah(`/selesai/${id}`, { replace: true });
  };

  return (
    <KerangkaBayar cara="qris" jumlah={jumlah} bawah={<Tombol onClick={selesai}>Uang sudah masuk</Tombol>}>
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
    </KerangkaBayar>
  );
}
