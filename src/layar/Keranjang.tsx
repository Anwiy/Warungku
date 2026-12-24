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
import { Tombol } from "@/ui/components/Tombol";
import { TombolJumlah } from "@/ui/components/TombolJumlah";

const namaBaris = (b: BarisKeranjang) =>
  b.tampilSatuan ? `${b.nama} ${labelSatuan({ jumlah: b.jumlah, nama: b.satuan })}` : b.nama;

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
      kanan={keranjang.length ? <TombolBacakan suara={suara} /> : null}
      suara={<KotakSuara suara={suara} />}
      bawah={
        keranjang.length ? (
          <>
            <div className="flex w-full items-center gap-3">
              <span className="grow basis-0 text-isi-tebal font-isi-tebal text-teks">Total</span>
              <span className="text-angka-besar font-angka-besar text-teks">{rupiah(jumlahUang)}</span>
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
          className="flex w-full flex-none flex-col items-start gap-2 rounded-besar bg-sedikit-muda px-4 py-3.5"
        >
          <h2 className="text-isi-tebal font-isi-tebal text-teks">Harga sudah berubah</h2>
          {berubah.map(({ baris, baru }) => (
            <p key={baris.id} className="text-isi font-isi text-teks">
              {namaBaris(baris)}: dari {rupiah(baris.harga)} menjadi <b>{rupiah(baru)}</b>
            </p>
          ))}
          <Tombol tipe="kedua" onClick={aksi.pakaiHargaBaru}>
            Pakai harga baru
          </Tombol>
        </section>
      ) : null}
      {keranjang.map((b) => {
        const nama = namaBaris(b);
        return (
          <section
            key={b.id}
            aria-label={nama}
            className="flex w-full flex-none flex-col items-start gap-3 rounded-besar bg-kartu px-4 pt-3.5 pb-4 pendek:gap-2 pendek:pt-2.5 pendek:pb-3"
          >
            <div className="flex w-full items-center gap-3">
              <div className="flex min-w-0 grow basis-0 flex-col items-start">
                <span className="text-isi-tebal font-isi-tebal text-teks">{nama}</span>
                <span className="text-isi font-isi text-teks-kedua">
                  {b.banyak} × {rupiah(b.harga)}
                </span>
              </div>
              <button
                type="button"
                aria-label={`Hapus ${nama}`}
                onClick={() => setIdDitanya(b.id)}
                className="flex h-12 flex-none cursor-pointer items-center justify-center gap-1.5 rounded-kecil px-1 transition-all duration-150 active:scale-90 active:bg-habis-muda"
              >
                <Ikon nama="hapus" className="h-7 w-7 text-habis" />
                <span className="text-label font-label text-habis">Hapus</span>
              </button>
            </div>
            <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 sempit:gap-x-2">
              <span className="grow text-harga font-harga text-teks">{rupiah(subtotal(b))}</span>
              <div className="ml-auto flex flex-none items-center gap-2 sempit:gap-1">
                <TombolJumlah
                  jenis="kurang"
                  aria-label={`Kurangi ${nama}`}
                  onClick={() => (b.banyak > 1 ? aksi.ubahBanyak(b.id, b.banyak - 1) : setIdDitanya(b.id))}
                />
                <span
                  aria-live="polite"
                  className="w-16 flex-none text-center text-harga font-harga text-teks sempit:w-11"
                >
                  {b.banyak}
                </span>
                <TombolJumlah
                  jenis="tambah"
                  aria-label={`Tambah ${nama}`}
                  onClick={() => aksi.ubahBanyak(b.id, b.banyak + 1)}
                />
              </div>
            </div>
          </section>
        );
      })}
      {keranjang.length ? (
        <Tombol tipe="kedua" onClick={() => void pindah("/")}>
          Tambah barang lagi
        </Tombol>
      ) : (
        <p className="text-isi font-isi text-teks-kedua">Keranjang masih kosong.</p>
      )}
    </Layar>
  );
}
