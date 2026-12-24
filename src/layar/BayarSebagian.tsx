import { useState } from "react";
import { Navigate, useParams } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarKetik } from "@/bagian/LembarKetik";
import { useToko } from "@/data/Toko";
import { bacaRupiah, rupiah } from "@/logika/format";
import { pilihanBayar, sisaHutang } from "@/logika/hutang";
import type { CaraTerima } from "@/logika/tipe";
import { CaraBayar } from "@/ui/components/CaraBayar";
import { Pilihan } from "@/ui/components/Pilihan";
import { Tombol } from "@/ui/components/Tombol";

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

  return (
    <Layar
      judul={orang.nama}
      onKembali={kembali}
      classIsi="gap-3.5"
      bawah={
        <>
          <div role="status" className="flex w-full items-center justify-between rounded-besar bg-hutang-muda px-3 py-2.5">
            <span className="text-isi-tebal font-isi-tebal text-teks">Sisa nanti</span>
            <span className="text-angka-sedang font-angka-sedang text-hutang">{rupiah(sisa - (dibayar ?? 0))}</span>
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
      <div className="flex w-full flex-none items-center gap-3">
        <span className="grow basis-0 text-isi-tebal font-isi-tebal text-teks">Sisa hutang</span>
        <span className="text-angka-sedang font-angka-sedang text-hutang">{rupiah(sisa)}</span>
      </div>
      <h2 className="text-isi-tebal font-isi-tebal text-teks">Dibayar berapa?</h2>
      <div className="grid w-full flex-none grid-cols-2 gap-x-2.5 gap-y-3.5">
        {pilihan.map((n) => (
          <Pilihan key={n} label={rupiah(n)} dipilih={dibayar === n} onClick={() => setDibayar(n)} />
        ))}
        <Pilihan
          label={diketik ? rupiah(dibayar) : "Ketik sendiri"}
          dipilih={diketik}
          onClick={() => setMengetik(true)}
        />
      </div>
      <h2 className="text-isi-tebal font-isi-tebal text-teks">Dibayar pakai apa?</h2>
      <div className="flex w-full flex-none items-center gap-2.5">
        <CaraBayar label="Cash" jenis="cash" keadaan={cara === "cash" ? "dipilih" : "biasa"} onClick={() => setCara("cash")} />
        <CaraBayar label="QRIS" jenis="qris" keadaan={cara === "qris" ? "dipilih" : "biasa"} onClick={() => setCara("qris")} />
      </div>
    </Layar>
  );
}
