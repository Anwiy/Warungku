import { LembarBawah } from "@/bagian/LembarBawah";
import { kalimatBelumTerkirim } from "@/bagian/PitaStatus";
import { useToko, type StatusServer } from "@/data/Toko";
import { Tombol } from "@/ui/components/Tombol";

interface SetelanKeluarProps {
  server: StatusServer;
  onTutup: () => void;
}

/**
 * Akibatnya harus cocok dengan `keluar` di Gerbang: salinan data di HP dihapus (termasuk keranjang),
 * tapi antrean yang belum terkirim tetap disimpan sampai HP ini masuk lagi ke warung yang sama.
 */
export function SetelanKeluar({ server, onTutup }: SetelanKeluarProps) {
  const { keranjang } = useToko();
  const { sesi, daring, menunggu, keluar } = server;

  return (
    <LembarBawah
      judul={`Keluar dari ${sesi.warung.nama}?`}
      keterangan={
        sesi.saya.peran === "pemilik"
          ? "HP ini tidak bisa lagi melihat harga atau mencatat penjualan, sampai Anda masuk lagi dengan Google."
          : "HP ini tidak bisa lagi melihat harga atau mencatat penjualan. Untuk masuk lagi, Anda perlu kode baru dari pemilik."
      }
      onTutup={onTutup}
    >
      {menunggu.length ? (
        <p className="text-isi text-sedikit-teks">
          {kalimatBelumTerkirim(menunggu)}. Tetap disimpan di HP ini, dan baru terkirim setelah Anda masuk lagi.
        </p>
      ) : null}
      {keranjang.length ? <p className="text-isi text-teks">Isi keranjang akan dihapus.</p> : null}
      {daring ? null : (
        <p className="text-isi text-teks">Sekarang tidak ada internet, jadi Anda belum bisa masuk lagi.</p>
      )}
      <Tombol tipe="bahaya" className="mt-1" onClick={keluar}>Ya, keluar</Tombol>
      <Tombol tipe="kedua" onClick={onTutup}>Tidak jadi</Tombol>
    </LembarBawah>
  );
}
