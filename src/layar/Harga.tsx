import { useState } from "react";
import { useNavigate } from "react-router";
import { KolomCari } from "@/bagian/KolomCari";
import { Layar } from "@/bagian/Layar";
import { MenuBawah } from "@/bagian/MenuBawah";
import { useToko } from "@/data/Toko";
import { flags } from "@/flags";
import { cocokCari, perSatuan, rupiah } from "@/logika/format";
import { satuanUtama } from "@/logika/keranjang";
import { labelStok } from "@/logika/stok";
import { BarisHarga } from "@/ui/components/BarisHarga";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKecil } from "@/ui/components/TombolKecil";

/** 07: daftar harga lengkap. */
export function Harga() {
  const { barang, server } = useToko();
  const pindah = useNavigate();
  const [dicari, setDicari] = useState("");
  const mencari = dicari.trim() !== "";
  const daftar = barang.filter((b) => !b.dihapus && cocokCari(b.nama, dicari));
  const belumDiambil = server !== null && server.diperbarui === null && !barang.length;

  return (
    <Layar
      judul="Harga"
      kanan={
        flags.asisten ? (
          <TombolKecil className="-my-2" label="Asisten" jenis="asisten" onClick={() => void pindah("/asisten")} />
        ) : null
      }
      classIsi="gap-2.5"
      kaki={
        <>
          <div className="flex w-full flex-none items-center px-5 pb-3">
            <Tombol onClick={() => void pindah("/harga/baru")}>Tambah barang baru</Tombol>
          </div>
          <MenuBawah aktif="harga" />
        </>
      }
    >
      <KolomCari petunjuk="Cari nama barang" nilai={dicari} onUbah={setDicari} />
      {daftar.map((b) => {
        const satuan = satuanUtama(b);
        const stok = flags.stok ? labelStok(b) : { teks: "", stok: "tanpa" as const };
        return (
          <BarisHarga
            key={b.id}
            nama={b.nama}
            harga={rupiah(satuan.harga)}
            satuan={perSatuan(satuan)}
            stokTeks={stok.teks}
            stok={stok.stok}
            onClick={() => void pindah(`/harga/${b.id}`)}
          />
        );
      })}
      {daftar.length || (belumDiambil && !server.daring) ? null : (
        <p role="status" className="text-isi font-isi text-teks-kedua">
          {belumDiambil ? "Mengambil daftar harga…"
          : mencari ? `Tidak ada barang bernama “${dicari.trim()}”.`
          : "Belum ada barang."}
        </p>
      )}
      {server && !mencari ? (
        <Tombol tipe="kedua" onClick={() => void pindah("/hp")}>HP yang terhubung</Tombol>
      ) : null}
    </Layar>
  );
}
