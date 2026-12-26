import { useState } from "react";
import { Navigate, useParams } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarKetik } from "@/bagian/LembarKetik";
import { useToko } from "@/data/Toko";
import { bacaRupiah, rupiah } from "@/logika/format";
import { pilihanBayar, sisaHutang } from "@/logika/hutang";
import type { CaraTerima } from "@/logika/tipe";
import { Deret, Pilihan } from "@/ui/components/Pilihan";
import { BarisRupiah, Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { PilihanUang } from "@/ui/components/Uang";
import { twClassNames } from "@/ui/utils";
import { BagianBayar, CARA_TERIMA } from "./Bayar";

/** 15: membayar sebagian hutang. */
export function BayarSebagian() {
  const { id = "" } = useParams();
  const toko = useToko();
  const kembali = useKembali(`/hutang/${id}`);
  // Sisa saat layar dibuka, supaya angkanya tidak berganti sesaat setelah disimpan.
  const [sisa] = useState(() => sisaHutang(toko, id));
  const [dibayar, setDibayar] = useState<number | null>(null);
  const [cara, setCara] = useState<CaraTerima>("cash");
  const [mengetik, setMengetik] = useState(false);
  const [tersimpan, setTersimpan] = useState(false);

  const orang = toko.pelanggan.find((p) => p.id === id);
  if (!orang) return <Navigate to="/hutang" replace />;
  if (!sisa) return <Navigate to={`/hutang/${id}`} replace />;

  const pilihan = pilihanBayar(sisa);
  const diketik = dibayar !== null && !pilihan.includes(dibayar);
  const sisaNanti = sisa - (dibayar ?? 0);

  return (
    <Layar
      judul={orang.nama}
      onKembali={kembali}
      classIsi="gap-5 pendek:gap-3"
      bawah={
        <>
          <div role="status" className="w-full">
            <BarisRupiah label="Sisa nanti" n={sisaNanti} className={sisaNanti ? "text-hutang-teks" : "text-utama-teks"} />
          </div>
          <Tombol
            disabled={!dibayar || tersimpan}
            onClick={() => {
              if (!dibayar) return;
              setTersimpan(true);
              toko.aksi.bayarHutang(id, dibayar, cara);
              kembali();
            }}
          >
            Simpan pembayaran
          </Tombol>
        </>
      }
      lembar={
        mengetik ? (
          <LembarKetik
            judul="Dibayar berapa?"
            isian={[
              { label: "Uang yang dibayar", jenis: "rupiah", petunjuk: "Ketik jumlah uang", awal: diketik ? rupiah(dibayar) : "" },
            ]}
            tombol="Pakai angka ini"
            periksa={([teks = ""]) => {
              const n = bacaRupiah(teks);
              if (!n) return "Jumlahnya harus lebih dari Rp0.";
              return n > sisa ? `Lebih dari sisa hutang, ${rupiah(sisa)}.` : null;
            }}
            onSimpan={([teks = ""]) => {
              setDibayar(bacaRupiah(teks));
              setMengetik(false);
            }}
            onTutup={() => setMengetik(false)}
          />
        ) : null
      }
    >
      <BarisRupiah label="Sisa hutang" n={sisa} className="text-hutang-teks" />
      <BagianBayar judul="Dibayar berapa?">
        <div className="grid w-full flex-none grid-cols-2 gap-3 pendek:gap-2">
          {pilihan.map((n) => (
            <PilihanUang key={n} nilai={n} dipilih={dibayar === n} onClick={() => setDibayar(n)} />
          ))}
          <Pilihan
            className={twClassNames(
              pilihan.length % 2 === 0 && "col-span-2",
              // Angkanya di tempat yang sama seperti di uang kertas, jauh dari centang.
              diketik && "items-end justify-start pb-1.5",
            )}
            dipilih={diketik}
            onClick={() => setMengetik(true)}
          >
            {diketik ? (
              <Rupiah
                n={dibayar}
                ukuran={dibayar < 1_000_000 ? "baris" : "kecil"}
                className={dibayar < 1_000_000 ? "sempit:text-[calc(32px*var(--skala-angka))]" : undefined}
              />
            ) : (
              "Ketik sendiri"
            )}
          </Pilihan>
        </div>
      </BagianBayar>
      <BagianBayar judul="Dibayar pakai apa?">
        <Deret label="Dibayar pakai apa?" pilihan={CARA_TERIMA} nilai={cara} onPilih={setCara} />
      </BagianBayar>
    </Layar>
  );
}
