import { useState } from "react";
import { KolomIsian } from "@/bagian/KolomIsian";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarKetik } from "@/bagian/LembarKetik";
import { useToko } from "@/data/Toko";
import { bacaRupiah, bacaSatuan, hurufBesarAwal, namaSama } from "@/logika/format";
import { Pilihan } from "@/ui/components/Pilihan";
import { Tombol } from "@/ui/components/Tombol";

const SATUAN = ["bungkus", "kg", "liter"];

/** 16: nama, satuan, dan harga barang baru. */
export function BarangBaru() {
  const { barang, aksi } = useToko();
  const kembali = useKembali("/harga");
  const [nama, setNama] = useState("");
  const [satuan, setSatuan] = useState("bungkus");
  const [harga, setHarga] = useState("");
  const [ketikSatuan, setKetikSatuan] = useState(false);
  const [tersimpan, setTersimpan] = useState(false);

  const namaRapi = nama.trim().replace(/\s+/g, " ");
  const nilai = bacaRupiah(harga);
  const kembar = tersimpan ? undefined : barang.find((b) => !b.dihapus && namaSama(b.nama, namaRapi));
  const satuanLain = !SATUAN.includes(satuan);
  const siap = !!namaRapi && !!nilai && !kembar && !tersimpan;

  const simpan = () => {
    if (!siap) return;
    setTersimpan(true);
    aksi.tambahBarang(hurufBesarAwal(namaRapi), satuan, nilai);
    kembali();
  };

  return (
    <Layar
      judul="Barang baru"
      onKembali={kembali}
      classIsi="gap-3.5"
      bawah={<Tombol disabled={!siap} onClick={simpan}>Simpan barang</Tombol>}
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
      <KolomIsian label="Nama barang" placeholder="Ketik nama barang" nilai={nama} onUbah={setNama} />
      {kembar ? (
        <p role="status" className="text-isi font-isi text-habis">{kembar.nama} sudah ada di daftar harga.</p>
      ) : null}
      <h2 className="text-isi-tebal font-isi-tebal text-teks">Dijual per apa?</h2>
      <div className="grid w-full flex-none grid-cols-2 gap-x-2.5 gap-y-3.5">
        {SATUAN.map((s) => (
          <Pilihan key={s} label={hurufBesarAwal(s)} dipilih={satuan === s} onClick={() => setSatuan(s)} />
        ))}
        <Pilihan
          className="min-w-0 overflow-hidden px-2"
          label={satuanLain ? hurufBesarAwal(satuan) : "Lainnya"}
          dipilih={satuanLain}
          onClick={() => setKetikSatuan(true)}
        />
      </div>
      <KolomIsian
        label={`Harga per ${satuan}`}
        jenis="rupiah"
        placeholder="Ketik harga"
        nilai={harga}
        onUbah={setHarga}
      />
      <p className="text-isi font-isi text-teks-kedua">
        {nilai === 0 ? "Harganya harus lebih dari Rp0." : "Stok dan satuan lain bisa diisi nanti."}
      </p>
    </Layar>
  );
}
