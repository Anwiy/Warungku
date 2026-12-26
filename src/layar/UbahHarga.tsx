import { useState } from "react";
import { Navigate, useParams } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarKetik } from "@/bagian/LembarKetik";
import { buatId } from "@/data/simpanan";
import { useToko } from "@/data/Toko";
import { flags } from "@/flags";
import { angka, bacaJumlah, bacaRupiah, bacaSatuan, labelSatuan, rupiah, tanggalPendek } from "@/logika/format";
import { satuanUtama } from "@/logika/keranjang";
import type { Barang, Satuan } from "@/logika/tipe";
import { BARIS, Daftar } from "@/ui/components/Baris";
import { Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { TombolIkon } from "@/ui/components/TombolIkon";
import { twClassNames } from "@/ui/utils";

/** 08: harga tiap satuan, dan stok kalau mau diisi. */
export function UbahHarga() {
  const { id } = useParams();
  const { barang } = useToko();
  const dipilih = barang.find((b) => b.id === id && !b.dihapus);
  return dipilih ? <Isi key={dipilih.id} barang={dipilih} /> : <Navigate to="/harga" replace />;
}

type Terbuka = { jenis: "harga"; satuanId: string } | { jenis: "satuan" } | { jenis: "stok" };

function Isi({ barang }: { barang: Barang }) {
  const { aksi, server } = useToko();
  const kembali = useKembali("/harga");
  /**
   * Hanya yang diganti di layar ini. Kalau HP lain mengubah satuan lain sementara itu,
   * harga barunya tampil dan tidak tertimpa saat disimpan.
   */
  const [hargaBaru, setHargaBaru] = useState<Record<string, number>>({});
  const [satuanBaru, setSatuanBaru] = useState<Satuan[]>([]);
  const [menyimpan, setMenyimpan] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);
  const satuan = [...barang.satuan, ...satuanBaru.filter((s) => !barang.satuan.some((x) => x.id === s.id))].map(
    (s) => ({ ...s, harga: hargaBaru[s.id] ?? s.harga }),
  );
  const luring = server !== null && !server.daring;
  /** undefined = stok tidak disentuh, jadi yang tersimpan dibiarkan. */
  const [stokBaru, setStokBaru] = useState<number | null>();
  const [terbuka, setTerbuka] = useState<Terbuka | null>(null);

  const stok = stokBaru === undefined ? barang.stok : stokBaru;
  const stokTampil = stok === null ? null : Math.max(0, stok);
  const satuanStok = satuanUtama(barang).nama;
  const tutup = () => setTerbuka(null);

  const simpan = async () => {
    setMenyimpan(true);
    setGagal(null);
    const salah = await aksi.simpanBarang(barang.id, satuan, stok);
    if (!salah) return kembali();
    setGagal(salah);
    setMenyimpan(false);
  };
  const pesan = luring ? "Harga hanya bisa diubah saat ada internet." : gagal;

  function lembar() {
    if (!terbuka) return null;
    if (terbuka.jenis === "harga") {
      const s = satuan.find((x) => x.id === terbuka.satuanId);
      if (!s) return null;
      return (
        <LembarKetik
          judul={`${barang.nama}, ${labelSatuan(s)}`}
          isian={[{ label: "Harga jual", jenis: "rupiah", petunjuk: "Ketik harga", awal: rupiah(s.harga) }]}
          tombol="Pakai harga ini"
          periksa={([harga = ""]) => (bacaRupiah(harga) ? null : "Harganya harus lebih dari Rp0.")}
          onSimpan={([harga = ""]) => {
            const baru = bacaRupiah(harga);
            if (baru) setHargaBaru({ ...hargaBaru, [s.id]: baru });
            tutup();
          }}
          onTutup={tutup}
        />
      );
    }
    if (terbuka.jenis === "satuan") {
      return (
        <LembarKetik
          judul="Tambah satuan lain"
          isian={[
            { label: "Dijual per apa?", petunjuk: "Misalnya ½ kg atau dus" },
            { label: "Harganya", jenis: "rupiah", petunjuk: "Ketik harga" },
          ]}
          tombol="Tambah satuan"
          periksa={([teks = "", harga = ""]) => {
            const s = bacaSatuan(teks);
            if (!s) return "Tulis satuannya, misalnya ½ kg atau dus.";
            if (satuan.some((x) => x.jumlah === s.jumlah && x.nama === s.nama)) {
              return `Harga ${labelSatuan(s)} sudah ada. Ubah saja di daftarnya.`;
            }
            return bacaRupiah(harga) ? null : "Harganya harus lebih dari Rp0.";
          }}
          onSimpan={([teks = "", harga = ""]) => {
            const s = bacaSatuan(teks);
            const n = bacaRupiah(harga);
            if (s && n) setSatuanBaru([...satuanBaru, { id: buatId(), ...s, harga: n }]);
            tutup();
          }}
          onTutup={tutup}
        />
      );
    }
    return (
      <LembarKetik
        judul="Sisa stok"
        isian={[
          {
            label: "Sisa sekarang", jenis: "jumlah", petunjuk: "Ketik jumlah", akhiran: satuanStok,
            // Angka biasa, bukan "2½", supaya bisa diketik ulang.
            awal: stokTampil === null ? "" : stokTampil.toString().replace(".", ","),
          },
        ]}
        tombol="Pakai angka ini"
        periksa={([n = ""]) => (bacaJumlah(n) === null ? "Tulis angkanya saja, misalnya 24 atau 2,5." : null)}
        onSimpan={([n = ""]) => {
          setStokBaru(bacaJumlah(n));
          tutup();
        }}
        onTutup={tutup}
      />
    );
  }

  return (
    <Layar
      judul={barang.nama}
      onKembali={kembali}
      bawah={
        <>
          {pesan ? <p role="alert" className="text-isi text-habis-teks">{pesan}</p> : null}
          <Tombol disabled={menyimpan || luring} onClick={() => void simpan()}>Simpan</Tombol>
        </>
      }
      lembar={lembar()}
      classIsi="gap-7 pendek:gap-6"
    >
      <section className="flex w-full flex-none flex-col">
        <div className="flex w-full flex-wrap items-baseline justify-between gap-x-3">
          <h2 className="text-isi-tebal text-teks">Harga jual</h2>
          <span className="text-isi text-teks-kedua">Diubah {tanggalPendek(barang.hargaDiubah)}</span>
        </div>
        <Daftar>
          {satuan.map((s) => (
            <button
              key={s.id}
              type="button"
              className={twClassNames(BARIS, "min-h-21 flex-wrap gap-x-3 gap-y-0 py-2")}
              onClick={() => setTerbuka({ jenis: "harga", satuanId: s.id })}
            >
              <span className="text-isi-tebal text-teks">{labelSatuan(s)}</span>
              {/* Kalau tidak muat di samping satuannya, harga dan Ubah turun bersama. */}
              <span className="ml-auto flex flex-none items-center gap-3">
                <span className="flex flex-col items-end">
                  <Rupiah n={s.harga} ukuran="harga" className="text-teks sempit:text-angka-baris" />
                  {barang.satuan.find((x) => x.id === s.id)?.harga === s.harga ? null : (
                    <span className="text-label text-sedikit-teks">Belum disimpan</span>
                  )}
                </span>
                <span className="flex min-h-12 items-center gap-1.5 rounded-kecil border border-garis bg-angkat px-3 text-label text-teks sempit:px-2.5">
                  <Ikon nama="ubah" className="h-5 w-5" />
                  Ubah
                </span>
              </span>
            </button>
          ))}
        </Daftar>
        <Tombol tipe="kedua" className="mt-2" onClick={() => setTerbuka({ jenis: "satuan" })}>
          <Ikon nama="tambah" />
          Tambah satuan lain
        </Tombol>
      </section>
      {flags.stok ? (
        <section className="flex w-full flex-none flex-col gap-3">
          <div className="flex w-full flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="text-isi-tebal text-teks">Sisa stok ({satuanStok})</h2>
            <p className="text-isi text-teks-kedua">Boleh dikosongkan</p>
          </div>
          <div className="flex w-full items-center gap-3">
            <TombolIkon
              ikon="kurang"
              aria-label="Kurangi stok"
              className="h-16 w-16 rounded-sedang"
              onClick={() => {
                if (stokTampil === null) return;
                setStokBaru(stokTampil === 0 ? null : Math.max(0, stokTampil - 1));
              }}
            />
            <button
              type="button"
              aria-label={stokTampil === null ? "Stok belum diisi, ketik jumlah" : `Stok ${angka(stokTampil)}, ketik jumlah`}
              className="tekan flex min-h-16 min-w-0 grow basis-0 items-center justify-center rounded-sedang border-2 border-batas bg-menu px-2 text-center active:bg-kartu"
              onClick={() => setTerbuka({ jenis: "stok" })}
            >
              {stokTampil === null ? (
                <span className="text-isi text-teks-kedua">Belum diisi</span>
              ) : (
                <span className="font-angka text-angka-baris font-semibold text-teks tabular-nums">{angka(stokTampil)}</span>
              )}
            </button>
            <TombolIkon
              ikon="tambah"
              aria-label="Tambah stok"
              className="h-16 w-16 rounded-sedang"
              onClick={() => setStokBaru((stokTampil ?? 0) + 1)}
            />
          </div>
        </section>
      ) : null}
    </Layar>
  );
}
