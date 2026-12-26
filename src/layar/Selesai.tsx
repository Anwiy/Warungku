import { useState, type CSSProperties, type ReactNode } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { Layar } from "@/bagian/Layar";
import { LembarBawah } from "@/bagian/LembarBawah";
import { useBacakan } from "@/bagian/useBacakan";
import { useToko } from "@/data/Toko";
import { flags } from "@/flags";
import { labelSatuan, rupiah } from "@/logika/format";
import { subtotal } from "@/logika/keranjang";
import { kalimatBeriKembalian } from "@/logika/terbilang";
import type { BarisBelanja } from "@/logika/tipe";
import { Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { UangKembalian } from "@/ui/components/UangKembalian";
import { twClassNames } from "@/ui/utils";

/** Lebih dari ini, sisanya diringkas supaya kembaliannya tetap terlihat. */
const BANYAK_BARIS = 3;

const Putus = () => <div className="my-3 w-full border-t-2 border-dashed border-garis pendek:my-2" />;

/** Satu baris rincian di struk. */
function Rincian({ children, n, className }: { children: ReactNode; n?: number; className?: string }) {
  return (
    <div className={twClassNames("flex w-full items-baseline justify-between gap-3 text-isi", className)}>
      <span className="min-w-0 py-0.5">{children}</span>
      {n === undefined ? null : <Rupiah n={n} ukuran="kecil" className="flex-none" />}
    </div>
  );
}

export function Selesai() {
  const { id } = useParams();
  const { aksi, barang, penjualan, pelanggan } = useToko();
  const pindah = useNavigate();
  const [tanyaBatal, setTanyaBatal] = useState(false);
  const p = penjualan.find((x) => x.id === id);
  const kembalian = p?.kembalian ?? 0;
  const suara = useBacakan(kalimatBeriKembalian(kembalian));

  if (!p || p.dibatalkan) return <Navigate to="/" replace />;

  const nama = pelanggan.find((x) => x.id === p.pelangganId)?.nama;
  const cara = p.cara === "hutang" ? `Hutang ${nama ?? ""}` : `Dibayar ${p.cara === "cash" ? "cash" : "QRIS"}`;

  // Satu baris ringkasan tidak lebih pendek dari barangnya sendiri.
  const tampil = p.baris.length > BANYAK_BARIS + 1 ? p.baris.slice(0, BANYAK_BARIS) : p.baris;
  const sisanya = p.baris.length - tampil.length;
  /** Satuannya ditulis dengan aturan yang sama seperti di keranjang. */
  const namaBaris = (b: BarisBelanja) => {
    const satuSatuan = barang.find((x) => x.id === b.barangId)?.satuan.length === 1;
    return b.jumlah === 1 && satuSatuan ? b.nama : `${b.nama} ${labelSatuan({ jumlah: b.jumlah, nama: b.satuan })}`;
  };

  return (
    <Layar
      classIsi="pt-5 pendek:pt-3"
      suara={<KotakSuara suara={suara} />}
      bawah={
        <>
          <Tombol onClick={() => void pindah("/", { replace: true })}>Layani pembeli berikutnya</Tombol>
          <Tombol
            tipe="kedua"
            onClick={() => {
              suara.berhenti();
              setTanyaBatal(true);
            }}
          >
            Batalkan penjualan ini
          </Tombol>
        </>
      }
      lembar={
        tanyaBatal ? (
          <LembarBawah
            judul="Batalkan penjualan ini?"
            keterangan={
              flags.laporan
                ? `Total ${rupiah(p.total)} tidak dihitung di laporan. Catatannya tetap ada di Riwayat.`
                : `Total ${rupiah(p.total)} tidak dihitung. Catatannya tetap ada.`
            }
            onTutup={() => setTanyaBatal(false)}
          >
            <Tombol tipe="bahaya" onClick={() => aksi.batalkanPenjualan(p.id)}>Ya, batalkan</Tombol>
            <Tombol tipe="kedua" onClick={() => setTanyaBatal(false)}>Tidak jadi</Tombol>
          </LembarBawah>
        ) : null
      }
    >
      <div
        className={twClassNames(
          "kertas flex w-full flex-none animate-naik flex-col items-start px-5 pt-6 pb-7 sempit:px-4 pendek:pt-4 pendek:pb-6",
          kembalian > 0 && "mb-10",
        )}
      >
        <div className="flex w-full items-center gap-3">
          <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-utama text-di-utama">
            <Ikon nama="centang" tebal={3} className="h-5 w-5" />
          </span>
          <h1 className="min-w-0 text-[calc(24px*var(--skala-angka))] leading-[1.3] font-semibold">Penjualan tersimpan</h1>
        </div>
        <Putus />
        <div className={twClassNames("w-full", kembalian > 0 && "pendek:hidden")}>
          {tampil.map((b, i) => (
            <Rincian key={i} n={subtotal(b)}>
              {b.banyak} × {namaBaris(b)}
            </Rincian>
          ))}
          {sisanya ? <Rincian className="text-teks-kedua">dan {sisanya} barang lain</Rincian> : null}
          <Putus />
        </div>
        <Rincian n={p.total} className="font-semibold">Total</Rincian>
        {kembalian > 0 ? <Rincian n={p.uang ?? p.total + kembalian}>{cara}</Rincian> : null}
        {nama && p.cara !== "hutang" ? <Rincian>Pembeli: {nama}</Rincian> : null}
        <Putus />
        {kembalian > 0 ? (
          <>
            <div className="flex w-full items-center gap-3">
              <span className="min-w-0 grow basis-0 text-isi-tebal">Beri kembalian</span>
              <TombolBacakan suara={suara} />
            </div>
            {/* Sebesar mungkin, tapi selalu muat selebar kertas: satu huruf kira-kira 0,41 dari tingginya. */}
            <div
              className="@container w-full pt-1 [--tinggi:88px] pendek:[--tinggi:76px]"
              style={{ "--huruf": rupiah(kembalian).length } as CSSProperties}
            >
              <Rupiah
                n={kembalian}
                ukuran="raksasa"
                className="block text-[length:min(var(--tinggi)*var(--skala-angka),100cqw/(var(--huruf)*0.41))] leading-[0.96] text-utama-teks"
              />
            </div>
            <UangKembalian
              jumlah={kembalian}
              className="-mx-3 mt-4 -mb-16 w-[calc(100%+24px)] animate-naik self-start [animation-delay:100ms] pendek:mt-3"
            />
          </>
        ) : (
          <div className={twClassNames("flex w-full flex-col gap-1 pt-1", p.cara === "hutang" && "text-hutang-teks")}>
            <span className="text-isi-tebal">{cara}</span>
            <Rupiah n={p.total} ukuran="total" />
          </div>
        )}
      </div>
    </Layar>
  );
}
