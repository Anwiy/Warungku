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
import { Tombol } from "@/ui/components/Tombol";
import { TombolJumlah } from "@/ui/components/TombolJumlah";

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
          {pesan ? <p role="alert" className="text-isi font-isi text-habis">{pesan}</p> : null}
          <Tombol disabled={menyimpan || luring} onClick={() => void simpan()}>Simpan</Tombol>
        </>
      }
      lembar={lembar()}
    >
      <div className="flex w-full flex-none flex-col items-start gap-2">
        <div className="flex w-full items-center gap-2">
          <h2 className="grow basis-0 text-isi-tebal font-isi-tebal text-teks">Harga jual</h2>
          <span className="text-isi font-isi text-teks-kedua">Diubah {tanggalPendek(barang.hargaDiubah)}</span>
        </div>
        {satuan.map((s) => (
          <button
            key={s.id}
            type="button"
            className="flex h-[62px] w-full flex-none cursor-pointer items-center gap-3 rounded-besar border border-solid border-garis bg-kartu px-4 text-left transition-all duration-150 active:scale-95 active:bg-utama-muda"
            onClick={() => setTerbuka({ jenis: "harga", satuanId: s.id })}
          >
            <span className="min-w-0 grow basis-0 truncate text-isi-tebal font-isi-tebal text-teks">{labelSatuan(s)}</span>
            <span className="text-harga font-harga text-teks">{rupiah(s.harga)}</span>
            <Ikon nama="ubah" className="h-6 w-6 text-utama" />
            <span className="sr-only">Ubah</span>
          </button>
        ))}
        <Tombol tipe="kedua" onClick={() => setTerbuka({ jenis: "satuan" })}>
          Tambah satuan lain
        </Tombol>
      </div>
      {flags.stok ? (
        <div className="flex w-full flex-none flex-col items-start gap-3 rounded-besar bg-kartu px-4 py-4">
          <h2 className="text-isi-tebal font-isi-tebal text-teks">Sisa stok ({satuanStok})</h2>
          <p className="text-isi font-isi text-teks-kedua">Boleh dikosongkan</p>
          <div className="flex w-full items-center gap-3">
            <TombolJumlah
              jenis="kurang"
              aria-label="Kurangi stok"
              onClick={() => {
                if (stokTampil === null) return;
                setStokBaru(stokTampil === 0 ? null : Math.max(0, stokTampil - 1));
              }}
            />
            <button
              type="button"
              aria-label={stokTampil === null ? "Stok belum diisi, ketik jumlah" : `Stok ${angka(stokTampil)}, ketik jumlah`}
              className="flex h-14 min-w-0 grow basis-0 cursor-pointer items-center justify-center rounded-sedang border border-solid border-garis transition-all duration-150 active:scale-95 active:bg-utama-muda"
              onClick={() => setTerbuka({ jenis: "stok" })}
            >
              {stokTampil === null ? (
                <span className="text-isi-tebal font-isi-tebal text-teks-kedua">Belum diisi</span>
              ) : (
                <span className="text-harga font-harga text-teks">{angka(stokTampil)}</span>
              )}
            </button>
            <TombolJumlah
              jenis="tambah"
              aria-label="Tambah stok"
              onClick={() => setStokBaru((stokTampil ?? 0) + 1)}
            />
          </div>
        </div>
      ) : null}
    </Layar>
  );
}
