import { useState } from "react";
import { KolomIsian } from "@/bagian/KolomIsian";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarKetik } from "@/bagian/LembarKetik";
import { buatId } from "@/data/simpanan";
import { useToko } from "@/data/Toko";
import { bacaRupiah, bacaSatuan, hurufBesarAwal, namaSama } from "@/logika/format";
import { Pilihan } from "@/ui/components/Pilihan";
import { Tombol } from "@/ui/components/Tombol";

const SATUAN = ["bungkus", "kg", "liter"];

/** 16: nama, satuan, dan harga barang baru. */
export function BarangBaru() {
  const { barang, aksi, server } = useToko();
  const kembali = useKembali("/harga");
  const [nama, setNama] = useState("");
  const [satuan, setSatuan] = useState("bungkus");
  const [harga, setHarga] = useState("");
  const [ketikSatuan, setKetikSatuan] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);
  const [nomor] = useState(() => ({ id: buatId(), satuanId: buatId() }));

  const namaRapi = nama.trim().replace(/\s+/g, " ");
  const nilai = bacaRupiah(harga);
  const kembar = barang.find((b) => b.id !== nomor.id && !b.dihapus && namaSama(b.nama, namaRapi));
  const satuanLain = !SATUAN.includes(satuan);
  const luring = server !== null && !server.daring;
  const siap = !!namaRapi && !!nilai && !kembar && !menyimpan && !luring;

  const simpan = async () => {
    if (!siap) return;
    setMenyimpan(true);
    setGagal(null);
    const salah = await aksi.tambahBarang({ ...nomor, nama: hurufBesarAwal(namaRapi), satuan, harga: nilai });
    if (!salah) return kembali();
    setGagal(salah);
    setMenyimpan(false);
  };
  const pesan = luring ? "Harga hanya bisa diubah saat ada internet." : gagal;

  return (
    <Layar
      judul="Barang baru"
      onKembali={kembali}
      classIsi="gap-6 pendek:gap-5"
      bawah={
        <>
          {pesan ? <p role="alert" className="text-isi text-habis-teks">{pesan}</p> : null}
          <Tombol disabled={!siap} onClick={() => void simpan()}>Simpan barang</Tombol>
        </>
      }
      lembar={
        ketikSatuan ? (
          <LembarKetik
            judul="Dijual per apa?"
            isian={[{ label: "Nama satuan", petunjuk: "Misalnya dus", awal: satuanLain ? satuan : "" }]}
            tombol="Pakai satuan ini"
            periksa={([teks = ""]) =>
              bacaSatuan(teks)?.jumlah === 1 ? null : "Tulis nama satuannya saja, misalnya dus atau botol."
            }
            onSimpan={([teks = ""]) => {
              const baru = bacaSatuan(teks);
              if (baru) setSatuan(baru.nama);
              setKetikSatuan(false);
            }}
            onTutup={() => setKetikSatuan(false)}
          />
        ) : null
      }
    >
      <div className="flex w-full flex-none flex-col gap-2">
        <KolomIsian label="Nama barang" placeholder="Ketik nama barang" nilai={nama} onUbah={setNama} />
        {kembar ? (
          <p role="status" className="text-isi text-habis-teks">{kembar.nama} sudah ada di daftar harga.</p>
        ) : null}
      </div>
      <div className="flex w-full flex-none flex-col gap-2">
        <h2 className="text-isi-tebal text-teks">Dijual per apa?</h2>
        <div className="grid w-full grid-cols-2 gap-3">
          {SATUAN.map((s) => (
            <Pilihan key={s} className="pendek:min-h-16" dipilih={satuan === s} onClick={() => setSatuan(s)}>
              {hurufBesarAwal(s)}
            </Pilihan>
          ))}
          <Pilihan
            // Nama yang panjang turun ke baris kedua, tidak menabrak centangnya.
            className={satuanLain ? "px-7 pendek:min-h-16" : "pendek:min-h-16"}
            dipilih={satuanLain}
            onClick={() => setKetikSatuan(true)}
          >
            <span className="min-w-0 break-words">{satuanLain ? hurufBesarAwal(satuan) : "Lainnya"}</span>
          </Pilihan>
        </div>
      </div>
      <div className="flex w-full flex-none flex-col gap-2">
        <KolomIsian
          label={`Harga per ${satuan}`}
          jenis="rupiah"
          placeholder="Ketik harga"
          nilai={harga}
          onUbah={setHarga}
        />
        <p className="text-isi text-teks-kedua">
          {nilai === 0 ? "Harganya harus lebih dari Rp0." : "Stok dan satuan lain bisa diisi nanti."}
        </p>
      </div>
    </Layar>
  );
}
