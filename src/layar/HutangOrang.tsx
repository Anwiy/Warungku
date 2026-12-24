import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarBawah } from "@/bagian/LembarBawah";
import { useToko } from "@/data/Toko";
import { rupiah, tanggalPanjang } from "@/logika/format";
import { catatanHutang, saldoHutang } from "@/logika/hutang";
import type { CaraTerima } from "@/logika/tipe";
import { CaraBayar } from "@/ui/components/CaraBayar";
import { Tombol } from "@/ui/components/Tombol";

/** 10 dan 19: catatan hutang satu orang, dan menandai lunas. */
export function HutangOrang() {
  const { id = "" } = useParams();
  const toko = useToko();
  const pindah = useNavigate();
  const kembali = useKembali("/hutang");
  const [tanyaLunas, setTanyaLunas] = useState(false);
  const [cara, setCara] = useState<CaraTerima>("cash");

  const orang = toko.pelanggan.find((p) => p.id === id);
  if (!orang) return <Navigate to="/hutang" replace />;
  const saldo = saldoHutang(toko, id);
  const sisa = Math.max(0, saldo);
  const lebih = saldo < 0;

  return (
    <Layar
      judul={orang.nama}
      onKembali={kembali}
      bawah={
        <>
          <Tombol
            disabled={!sisa}
            onClick={() => {
              setCara("cash");
              setTanyaLunas(true);
            }}
          >
            Lunas semua
          </Tombol>
          <Tombol tipe="kedua" disabled={!sisa} onClick={() => void pindah(`/hutang/${id}/bayar`)}>
            Bayar sebagian
          </Tombol>
        </>
      }
      lembar={
        tanyaLunas ? (
          <LembarBawah
            judul={`${orang.nama} sudah bayar ${rupiah(sisa)}?`}
            keterangan={`Hutang ${orang.nama} akan menjadi Rp0.`}
            onTutup={() => setTanyaLunas(false)}
          >
            <span className="text-isi-tebal font-isi-tebal text-teks">Dibayar pakai apa?</span>
            <div className="flex w-full flex-none items-center gap-2.5">
              <CaraBayar label="Cash" jenis="cash" keadaan={cara === "cash" ? "dipilih" : "biasa"} onClick={() => setCara("cash")} />
              <CaraBayar label="QRIS" jenis="qris" keadaan={cara === "qris" ? "dipilih" : "biasa"} onClick={() => setCara("qris")} />
            </div>
            <Tombol
              onClick={() => {
                toko.aksi.bayarHutang(id, sisa, cara);
                setTanyaLunas(false);
              }}
            >
              Ya, sudah lunas
            </Tombol>
            <Tombol tipe="kedua" onClick={() => setTanyaLunas(false)}>Belum</Tombol>
          </LembarBawah>
        ) : null
      }
    >
      <div
        role="status"
        className={`flex w-full flex-none flex-col items-start rounded-besar px-[18px] py-3.5 ${lebih ? "bg-utama-muda" : "bg-hutang-muda"}`}
      >
        <span className="text-isi-tebal font-isi-tebal text-teks">{lebih ? "Kelebihan bayar" : "Sisa hutang"}</span>
        <span className={`text-angka-besar font-angka-besar ${lebih ? "text-utama" : "text-hutang"}`}>
          {rupiah(Math.abs(saldo))}
        </span>
      </div>
      <h2 className="text-isi-tebal font-isi-tebal text-teks">Catatan</h2>
      {catatanHutang(toko, id).map((c) => (
        <div key={c.id} className="flex w-full flex-none items-center gap-3 rounded-besar bg-kartu px-4 py-3.5">
          <div className="flex min-w-0 grow basis-0 flex-col items-start">
            <span className="text-isi font-isi text-teks-kedua">{tanggalPanjang(c.waktu)}</span>
            <span className="text-isi-tebal font-isi-tebal text-teks">{c.teks}</span>
          </div>
          <span className={`text-harga font-harga ${c.jumlah < 0 ? "text-utama" : "text-teks"}`}>{rupiah(c.jumlah)}</span>
        </div>
      ))}
    </Layar>
  );
}
