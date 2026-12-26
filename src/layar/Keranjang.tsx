import { useState } from "react";
import { useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarBawah } from "@/bagian/LembarBawah";
import { useBacakan } from "@/bagian/useBacakan";
import { useToko } from "@/data/Toko";
import { hurufKecilAwal, labelSatuan, rupiah, teksBanyak } from "@/logika/format";
import { hargaBerubah, subtotal, total } from "@/logika/keranjang";
import { kalimatTotal } from "@/logika/terbilang";
import type { BarisKeranjang } from "@/logika/tipe";
import { BarisRupiah, Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { AturBanyak } from "@/ui/components/TombolIkon";
import { KertasKosong } from "./Bayar";

/** "Telur ayam ½ kg"; "½ kg" tidak pernah terpisah baris. */
const namaBaris = (b: BarisKeranjang) =>
  b.tampilSatuan ? `${b.nama} ${labelSatuan({ jumlah: b.jumlah, nama: b.satuan }).replace(" ", "\u00a0")}` : b.nama;

export function Keranjang() {
  const { keranjang, barang, aksi } = useToko();
  const pindah = useNavigate();
  const kembali = useKembali("/");
  const jumlahUang = total(keranjang);
  const suara = useBacakan(kalimatTotal(jumlahUang));
  const [idDitanya, setIdDitanya] = useState<string | null>(null);
  const ditanya = keranjang.find((b) => b.id === idDitanya);
  const berubah = hargaBerubah(keranjang, barang);

  return (
    <Layar
      judul="Keranjang"
      onKembali={kembali}
      classIsi="gap-5 pendek:gap-4"
      kanan={keranjang.length ? <TombolBacakan suara={suara} /> : null}
      suara={<KotakSuara suara={suara} />}
      bawah={
        keranjang.length ? (
          <>
            <div role="status" className="w-full">
              <BarisRupiah label="Total" n={jumlahUang} />
            </div>
            <Tombol onClick={() => void pindah("/bayar")}>Bayar</Tombol>
          </>
        ) : (
          <Tombol onClick={() => void pindah("/")}>Tambah barang</Tombol>
        )
      }
      lembar={
        ditanya ? (
          <LembarBawah
            judul={`Hapus ${hurufKecilAwal(ditanya.nama)}?`}
            keterangan={`${teksBanyak(ditanya)}, ${rupiah(subtotal(ditanya))}, dikeluarkan dari keranjang.`}
            onTutup={() => setIdDitanya(null)}
          >
            <Tombol
              tipe="bahaya"
              onClick={() => {
                aksi.hapusBaris(ditanya.id);
                setIdDitanya(null);
              }}
            >
              Ya, hapus
            </Tombol>
            <Tombol tipe="kedua" onClick={() => setIdDitanya(null)}>
              Tidak jadi
            </Tombol>
          </LembarBawah>
        ) : null
      }
    >
      {berubah.length ? (
        <section
          role="status"
          className="flex w-full flex-none flex-col items-start gap-2 rounded-besar bg-sedikit-redup p-4"
        >
          <h2 className="text-isi-tebal text-sedikit-teks">Harga sudah berubah</h2>
          {berubah.map(({ baris, baru }) => (
            <p key={baris.id} className="text-isi text-teks">
              {namaBaris(baris)}: dari {rupiah(baris.harga)} menjadi <b className="font-semibold">{rupiah(baru)}</b>
            </p>
          ))}
          <Tombol
            tipe="kedua"
            className="mt-1 border-sedikit-teks bg-transparent text-sedikit-teks"
            onClick={aksi.pakaiHargaBaru}
          >
            Pakai harga baru
          </Tombol>
        </section>
      ) : null}
      {keranjang.length ? (
        <>
          <div className="kertas flex w-full flex-none flex-col divide-y-2 divide-dashed divide-garis px-4 py-2">
            {keranjang.map((b) => {
              const nama = namaBaris(b);
              return (
                <section key={b.id} aria-label={nama} className="flex w-full flex-none flex-col gap-2 pt-2 pb-3.5 pendek:pt-1.5 pendek:pb-3">
                  <div className="flex w-full flex-col">
                    <div className="flex w-full items-baseline gap-3">
                      <span className="min-w-0 grow basis-0 text-isi-tebal text-teks">{nama}</span>
                      <Rupiah n={subtotal(b)} ukuran="baris" className="flex-none" />
                    </div>
                    <span className="text-isi text-teks-kedua">
                      {b.banyak} × {rupiah(b.harga)}
                    </span>
                  </div>
                  <div className="flex w-full items-center justify-between">
                    <button
                      type="button"
                      aria-label={`Hapus ${nama}`}
                      onClick={() => setIdDitanya(b.id)}
                      className="tekan -ml-2 flex min-h-13 flex-none items-center gap-2 rounded-kecil px-2 text-isi font-semibold text-habis-teks active:bg-angkat"
                    >
                      <Ikon nama="hapus" />
                      Hapus
                    </button>
                    <AturBanyak
                      nama={nama}
                      banyak={b.banyak}
                      onKurang={() => (b.banyak > 1 ? aksi.ubahBanyak(b.id, b.banyak - 1) : setIdDitanya(b.id))}
                      onTambah={() => aksi.ubahBanyak(b.id, b.banyak + 1)}
                    />
                  </div>
                </section>
              );
            })}
          </div>
          <Tombol tipe="kedua" onClick={() => void pindah("/")}>
            <Ikon nama="tambah" />
            Tambah barang lagi
          </Tombol>
        </>
      ) : (
        <KertasKosong />
      )}
    </Layar>
  );
}
