import { useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { useToko } from "@/data/Toko";
import { rupiah } from "@/logika/format";
import { total } from "@/logika/keranjang";
import { NAMA_CARA } from "@/logika/pembayaran";
import type { CaraJual, Pelanggan } from "@/logika/tipe";
import { CaraBayar } from "@/ui/components/CaraBayar";

const CARA: { jenis: CaraJual; ke: string }[] = [
  { jenis: "cash", ke: "/bayar" },
  { jenis: "qris", ke: "/bayar/qris" },
  { jenis: "hutang", ke: "/bayar/hutang" },
];

/** Total saat layar dibuka, supaya tidak berkedip jadi Rp0 sesudah penjualan disimpan. */
export function useTotalBelanja(): number {
  const { keranjang } = useToko();
  return useState(() => total(keranjang))[0];
}

/** Ikut dibawa saat berganti cara bayar, supaya nama yang sudah dipilih tidak hilang. */
export interface StatusBayar {
  pembeli: Pelanggan | null;
}

export function usePembeliDibawa(): Pelanggan | null {
  return (useLocation().state as StatusBayar | null)?.pembeli ?? null;
}

/** Penjualan terakhir gagal disimpan karena memori HP penuh. */
export function PesanPenuh() {
  const { server } = useToko();
  return server?.penuh ? (
    <p role="alert" className="w-full text-isi font-isi text-habis">
      Belum tersimpan, memori HP penuh. Hapus beberapa foto atau aplikasi, lalu coba lagi.
    </p>
  ) : null;
}

/** Nama panjang dipotong supaya tombolnya tetap muat. */
export function TeksCatatHutang({ nama }: { nama: string }) {
  return <span className="block max-w-[min(310px,calc(100vw-80px))] truncate">{`Catat hutang ${nama}`.trim()}</span>;
}

interface KerangkaBayarProps {
  cara: CaraJual;
  jumlah: number;
  pembeli: Pelanggan | null;
  children: ReactNode;
  bawah: ReactNode;
  kanan?: ReactNode;
  suara?: ReactNode;
  lembar?: ReactNode;
}

/** Bagian yang sama di layar 04, 05, dan 13. */
export function KerangkaBayar({ cara, jumlah, pembeli, children, bawah, kanan, suara, lembar }: KerangkaBayarProps) {
  const pindah = useNavigate();
  const kembali = useKembali("/keranjang");
  if (!jumlah) return <BelumAdaBelanja judul="Bayar" onKembali={kembali} />;
  return (
    <Layar
      judul="Bayar"
      onKembali={kembali}
      kanan={kanan}
      classIsi="gap-3.5 pendek:gap-2.5"
      suara={suara}
      bawah={
        <>
          <PesanPenuh />
          {bawah}
        </>
      }
      lembar={lembar}
    >
      <div className="flex w-full flex-none items-center gap-3">
        <span className="grow basis-0 text-isi-tebal font-isi-tebal text-teks">Total belanja</span>
        <span className="text-angka-besar font-angka-besar text-teks">{rupiah(jumlah)}</span>
      </div>
      <h2 className="text-isi-tebal font-isi-tebal text-teks">Bayar pakai apa?</h2>
      <div className="flex w-full flex-none items-center gap-2.5">
        {CARA.map((c) => (
          <CaraBayar
            key={c.jenis}
            label={NAMA_CARA[c.jenis]}
            jenis={c.jenis}
            keadaan={c.jenis !== cara ? "biasa" : cara === "hutang" ? "dipilih-hutang" : "dipilih"}
            onClick={() => c.jenis !== cara && void pindah(c.ke, { replace: true, state: { pembeli } satisfies StatusBayar })}
          />
        ))}
      </div>
      {children}
    </Layar>
  );
}

export function BelumAdaBelanja({ judul, onKembali }: { judul: string; onKembali: () => void }) {
  return (
    <Layar judul={judul} onKembali={onKembali}>
      <p className="text-isi-tebal font-isi-tebal text-teks">Keranjang masih kosong.</p>
    </Layar>
  );
}
