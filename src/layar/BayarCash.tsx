import { useState } from "react";
import { useNavigate } from "react-router";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { LembarKetik } from "@/bagian/LembarKetik";
import { LembarPembeli, TombolPembeli } from "@/bagian/PilihPembeli";
import { useBacakan } from "@/bagian/useBacakan";
import { useToko } from "@/data/Toko";
import { bacaRupiah, rupiah } from "@/logika/format";
import { hitungKembalian, saranUang } from "@/logika/pembayaran";
import { kalimatKembalian, kalimatTotal } from "@/logika/terbilang";
import { Pilihan } from "@/ui/components/Pilihan";
import { Tombol } from "@/ui/components/Tombol";
import { twClassNames } from "@/ui/utils";
import { KerangkaBayar, usePembeliDibawa, useTotalBelanja } from "./Bayar";

export function BayarCash() {
  const { aksi } = useToko();
  const pindah = useNavigate();
  const jumlah = useTotalBelanja();
  const [uang, setUang] = useState<number | null>(null);
  const [mengetik, setMengetik] = useState(false);
  const [pembeli, setPembeli] = useState(usePembeliDibawa());
  const [memilih, setMemilih] = useState(false);

  const saran = saranUang(jumlah);
  const diketik = uang !== null && uang !== jumlah && !saran.includes(uang);
  const kembalian = uang === null ? null : hitungKembalian(jumlah, uang);
  const cukup = kembalian !== null && kembalian >= 0;
  const suara = useBacakan(cukup ? kalimatKembalian(uang!, kembalian) : kalimatTotal(jumlah));

  const selesai = () => {
    if (uang === null) return;
    const id = aksi.jual({ cara: "cash", uang, pelanggan: pembeli });
    if (id) void pindah(`/selesai/${id}`, { replace: true });
  };

  return (
    <KerangkaBayar
      cara="cash"
      jumlah={jumlah}
      pembeli={pembeli}
      kanan={<TombolBacakan suara={suara} />}
      suara={<KotakSuara suara={suara} />}
      bawah={
        <>
          <div
            role="status"
            className={twClassNames(
              "flex min-h-[58px] w-full items-center justify-between gap-2 rounded-besar bg-utama-muda px-3 py-2.5",
              kembalian !== null && !cukup && "bg-habis-muda",
            )}
          >
            <span className="text-isi-tebal font-isi-tebal text-teks">
              {kembalian !== null && !cukup ? "Kurang" : "Kembalian"}
            </span>
            {kembalian === null ? (
              <span className="text-isi font-isi text-teks-kedua">Pilih uang dulu</span>
            ) : (
              <span className={`text-angka-sedang font-angka-sedang ${cukup ? "text-utama" : "text-habis"}`}>
                {rupiah(Math.abs(kembalian))}
              </span>
            )}
          </div>
          <Tombol disabled={!cukup} onClick={selesai}>Selesai</Tombol>
        </>
      }
      lembar={
        mengetik ? (
          <LembarKetik
            judul="Uang dari pembeli"
            isian={[{ label: "Jumlah uang", jenis: "rupiah", petunjuk: "Ketik uang", awal: diketik ? rupiah(uang) : "" }]}
            tombol="Pakai"
            periksa={([teks = ""]) => (bacaRupiah(teks) ? null : "Ketik jumlah uangnya.")}
            hasil={([teks = ""]) => {
              const sisa = hitungKembalian(jumlah, bacaRupiah(teks) ?? 0);
              return sisa < 0 ? `Kurang ${rupiah(-sisa)}` : `Kembalian ${rupiah(sisa)}`;
            }}
            onSimpan={([teks = ""]) => {
              setUang(bacaRupiah(teks));
              setMengetik(false);
            }}
            onTutup={() => setMengetik(false)}
          />
        ) : memilih ? (
          <LembarPembeli pembeli={pembeli} onPilih={setPembeli} onTutup={() => setMemilih(false)} />
        ) : null
      }
    >
      <h2 className="text-isi-tebal font-isi-tebal text-teks">Uang dari pembeli</h2>
      <div className="grid w-full flex-none grid-cols-2 gap-2.5">
        <Pilihan className="w-full" label="Uang pas" dipilih={uang === jumlah} onClick={() => setUang(jumlah)} />
        {saran.map((n) => (
          <Pilihan key={n} className="w-full" label={rupiah(n)} dipilih={uang === n} onClick={() => setUang(n)} />
        ))}
        <Pilihan
          className={twClassNames("w-full", saran.length === 1 && "col-span-2")}
          label={diketik ? rupiah(uang) : "Ketik sendiri"}
          dipilih={diketik}
          onClick={() => setMengetik(true)}
        />
      </div>
      <TombolPembeli pembeli={pembeli} onBuka={() => setMemilih(true)} />
    </KerangkaBayar>
  );
}
