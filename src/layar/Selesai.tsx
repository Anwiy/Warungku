import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { Layar } from "@/bagian/Layar";
import { LembarBawah } from "@/bagian/LembarBawah";
import { useBacakan } from "@/bagian/useBacakan";
import { useToko } from "@/data/Toko";
import { flags } from "@/flags";
import { rupiah } from "@/logika/format";
import { kalimatBeriKembalian } from "@/logika/terbilang";
import { Tombol } from "@/ui/components/Tombol";

export function Selesai() {
  const { id } = useParams();
  const { aksi, penjualan, pelanggan } = useToko();
  const pindah = useNavigate();
  const [tanyaBatal, setTanyaBatal] = useState(false);
  const p = penjualan.find((x) => x.id === id);
  const kembalian = p?.kembalian ?? 0;
  const suara = useBacakan(kalimatBeriKembalian(kembalian));

  if (!p || p.dibatalkan) return <Navigate to="/" replace />;

  const nama = pelanggan.find((x) => x.id === p.pelangganId)?.nama;
  const cara =
    p.cara === "hutang"
      ? `hutang ${nama ?? ""}`
      : `dibayar ${p.cara === "cash" ? "cash" : "QRIS"}${nama ? `, ${nama}` : ""}`;

  return (
    <Layar
      classIsi="items-center justify-center-safe gap-4 pb-0 pendek:gap-2.5"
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
      <div className="flex h-28 w-28 flex-none items-center justify-center rounded-full bg-utama pendek:h-18 pendek:w-18">
        <Ikon nama="centang" className="h-16 w-16 text-kartu pendek:h-11 pendek:w-11" />
      </div>
      <h1 className="text-judul font-judul text-teks">Penjualan tersimpan</h1>
      <p className="text-center text-isi font-isi text-teks-kedua">
        Total {rupiah(p.total)}, {cara}
      </p>
      {kembalian > 0 ? (
        <>
          <div className="flex w-full flex-none flex-col items-center gap-1 rounded-[20px] bg-utama-muda px-5 py-5 pendek:py-3">
            <span className="text-isi-tebal font-isi-tebal text-teks">Beri kembalian</span>
            <span className="text-angka-besar font-angka-besar text-utama">{rupiah(kembalian)}</span>
          </div>
          <TombolBacakan suara={suara} />
        </>
      ) : null}
    </Layar>
  );
}
