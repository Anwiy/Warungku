import { useState } from "react";
import { useNavigate } from "react-router";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { LembarKetik } from "@/bagian/LembarKetik";
import { LembarPembeli, TombolPembeli } from "@/bagian/PilihPembeli";
import { useBacakan } from "@/bagian/useBacakan";
import { useToko } from "@/data/Toko";
import { bacaRupiah, rupiah } from "@/logika/format";
import { adalahKertas } from "@/logika/pecahan";
import { hitungKembalian, saranUang } from "@/logika/pembayaran";
import { kalimatKembalian, kalimatTotal } from "@/logika/terbilang";
import { Pilihan } from "@/ui/components/Pilihan";
import { BarisRupiah, Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { PilihanUang } from "@/ui/components/Uang";
import { twClassNames } from "@/ui/utils";
import { BagianBayar, KerangkaBayar, usePembeliDibawa, useTotalBelanja } from "./Bayar";

/** Angkanya di kiri bawah seperti di uang kertas, jadi pojok kanan atas bebas untuk centang. */
const KOTAK_JUMLAH = "items-end justify-start pb-1.5";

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
          {/* Setinggi angkanya sejak awal, supaya tombol dan pilihan di atasnya tidak bergeser. */}
          <div role="status" className="flex min-h-[calc(56px*var(--skala-angka))] w-full flex-none items-center gap-3">
            {kembalian === null ? (
              <>
                <span className="text-isi-tebal text-teks">Kembalian</span>
                <span className="ml-auto text-isi text-teks-kedua">Pilih uang dulu</span>
              </>
            ) : (
              <BarisRupiah
                label={cukup ? "Kembalian" : "Kurang"}
                n={Math.abs(kembalian)}
                ukuran={Math.abs(kembalian) < 1_000_000 ? "total" : "harga"}
                className={twClassNames(
                  Math.abs(kembalian) < 1_000_000 && "text-[length:min(var(--text-angka-total),15vw)] leading-none",
                  cukup ? "text-utama-teks" : "text-habis-teks",
                )}
              />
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
      <BagianBayar judul="Uang dari pembeli">
        <div className="grid w-full flex-none grid-cols-2 gap-3 pendek:gap-2">
          <Pilihan dipilih={uang === jumlah} onClick={() => setUang(jumlah)}>Uang pas</Pilihan>
          {saran.map((n) =>
            adalahKertas(n) ? (
              <PilihanUang key={n} nilai={n} dipilih={uang === n} onClick={() => setUang(n)} />
            ) : (
              <Pilihan key={n} className={KOTAK_JUMLAH} dipilih={uang === n} onClick={() => setUang(n)}>
                <JumlahUang n={n} />
              </Pilihan>
            ),
          )}
          <Pilihan
            className={twClassNames(saran.length === 1 && "col-span-2", diketik && KOTAK_JUMLAH)}
            dipilih={diketik}
            onClick={() => setMengetik(true)}
          >
            {diketik ? <JumlahUang n={uang} /> : "Ketik sendiri"}
          </Pilihan>
        </div>
      </BagianBayar>
      <TombolPembeli pembeli={pembeli} onBuka={() => setMemilih(true)} />
    </KerangkaBayar>
  );
}

/** Jumlah yang bukan selembar uang, di dalam kotak pilihan. Sejuta ke atas dikecilkan supaya muat. */
function JumlahUang({ n }: { n: number }) {
  return <Rupiah n={n} ukuran={n < 1_000_000 ? "baris" : "kecil"} />;
}
