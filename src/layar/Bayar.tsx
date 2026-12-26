import { useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { useToko } from "@/data/Toko";
import { total } from "@/logika/keranjang";
import { NAMA_CARA } from "@/logika/pembayaran";
import type { CaraJual, Pelanggan } from "@/logika/tipe";
import { Deret, type PilihanDeret } from "@/ui/components/Pilihan";
import { BarisRupiah } from "@/ui/components/Rupiah";

const CARA = [
  { nilai: "cash", label: NAMA_CARA.cash, ikon: "cash" },
  { nilai: "qris", label: NAMA_CARA.qris, ikon: "qris" },
  { nilai: "hutang", label: NAMA_CARA.hutang, ikon: "hutang" },
] as const satisfies PilihanDeret<CaraJual>[];

/** Membayar hutang tidak bisa dengan hutang. */
export const CARA_TERIMA = [CARA[0], CARA[1]] as const;

const ALAMAT: Record<CaraJual, string> = { cash: "/bayar", qris: "/bayar/qris", hutang: "/bayar/hutang" };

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
    <p role="alert" className="w-full text-isi text-habis-teks">
      Belum tersimpan, memori HP penuh. Hapus beberapa foto atau aplikasi, lalu coba lagi.
    </p>
  ) : null;
}

/** Nama panjang dipotong supaya tombolnya tetap muat. */
export function TeksCatatHutang({ nama }: { nama: string }) {
  return <span className="min-w-0 truncate">{`Catat hutang ${nama}`.trim()}</span>;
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
      classIsi="gap-5 pendek:gap-3"
      suara={suara}
      bawah={
        <>
          <PesanPenuh />
          {bawah}
        </>
      }
      lembar={lembar}
    >
      <BarisRupiah label="Total belanja" n={jumlah} />
      <BagianBayar judul="Bayar pakai apa?">
        <Deret
          label="Bayar pakai apa?"
          pilihan={CARA}
          nilai={cara}
          warna={cara === "hutang" ? "hutang" : "biasa"}
          onPilih={(c) => void pindah(ALAMAT[c], { replace: true, state: { pembeli } satisfies StatusBayar })}
        />
      </BagianBayar>
      {children}
    </Layar>
  );
}

/** Satu pertanyaan dan jawabannya. */
export function BagianBayar({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="flex w-full flex-none flex-col gap-2">
      <h2 className="text-isi-tebal text-teks">{judul}</h2>
      {children}
    </section>
  );
}

export function BelumAdaBelanja({ judul, onKembali }: { judul: string; onKembali: () => void }) {
  return (
    <Layar judul={judul} onKembali={onKembali}>
      <KertasKosong />
    </Layar>
  );
}

/** Struk yang belum ada isinya. */
export function KertasKosong() {
  return (
    <div className="kertas flex w-full flex-none flex-col divide-y-2 divide-dashed divide-garis px-4 py-2">
      <p className="py-5 text-isi-tebal text-teks">Keranjang masih kosong.</p>
      <div className="h-16" />
      <div className="h-16" />
    </div>
  );
}
