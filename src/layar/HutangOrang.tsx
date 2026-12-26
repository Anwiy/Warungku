import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarBawah } from "@/bagian/LembarBawah";
import { useToko } from "@/data/Toko";
import { rupiah, tanggalPanjang } from "@/logika/format";
import { catatanHutang, saldoHutang } from "@/logika/hutang";
import type { CaraTerima } from "@/logika/tipe";
import { Daftar } from "@/ui/components/Baris";
import { Deret } from "@/ui/components/Pilihan";
import { Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { twClassNames } from "@/ui/utils";
import { CARA_TERIMA } from "./Bayar";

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
  const catatan = catatanHutang(toko, id);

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
            <div className="my-2 flex w-full flex-none flex-col items-start gap-2">
              <span className="text-isi-tebal text-teks">Dibayar pakai apa?</span>
              <Deret label="Dibayar pakai apa?" pilihan={CARA_TERIMA} nilai={cara} onPilih={setCara} />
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
      {/* Oranye hanya selama masih ada hutang. */}
      <div
        role="status"
        className={twClassNames(
          "kertas flex w-full flex-none flex-col items-start px-5 pt-5 pb-4 pendek:pt-4 pendek:pb-3",
          sisa > 0 && "kertas-hutang",
        )}
      >
        <span className="text-isi-tebal text-teks">{lebih ? "Kelebihan bayar" : "Sisa hutang"}</span>
        <Rupiah n={Math.abs(saldo)} ukuran="besar" className={sisa ? undefined : "text-utama-teks"} />
      </div>
      {catatan.length ? (
        <div className="mt-2 flex w-full flex-none flex-col items-start gap-1">
          <h2 className="text-isi-tebal text-teks">Catatan</h2>
          <Daftar>
            {catatan.map((c) => (
              <div key={c.id} className="flex min-h-20 w-full items-center gap-3 py-3">
                <div className="flex min-w-0 grow basis-0 flex-col items-start gap-0.5">
                  <span className="text-isi-tebal text-pretty text-teks">{c.teks}</span>
                  <span className="text-isi text-teks-kedua">{tanggalPanjang(c.waktu)}</span>
                </div>
                <Rupiah n={c.jumlah} className={c.jumlah < 0 ? "text-utama-teks" : "text-teks"} />
              </div>
            ))}
          </Daftar>
        </div>
      ) : null}
    </Layar>
  );
}
