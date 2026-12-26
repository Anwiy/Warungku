import { useState } from "react";
import { useNavigate } from "react-router";
import { KolomCari } from "@/bagian/KolomCari";
import { Layar } from "@/bagian/Layar";
import { MenuBawah } from "@/bagian/MenuBawah";
import { useToko } from "@/data/Toko";
import { flags } from "@/flags";
import { cocokCari, perSatuan } from "@/logika/format";
import { satuanUtama } from "@/logika/keranjang";
import { labelStok } from "@/logika/stok";
import { BarisHarga, Daftar } from "@/ui/components/Baris";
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
          <TombolKecil label="Asisten" ikon="mikrofon" onClick={() => void pindah("/asisten")} />
        ) : null
      }
      kaki={
        <>
          <div className="w-full flex-none border-t border-garis bg-latar px-tepi py-3">
            <Tombol onClick={() => void pindah("/harga/baru")}>Tambah barang baru</Tombol>
          </div>
          <MenuBawah aktif="harga" />
        </>
      }
    >
      <KolomCari petunjuk="Cari nama barang" nilai={dicari} onUbah={setDicari} />
      {daftar.length ? (
        <Daftar className="-mt-1">
          {daftar.map((b) => {
            const satuan = satuanUtama(b);
            return (
              <BarisHarga
                key={b.id}
                nama={b.nama}
                harga={satuan.harga}
                satuan={perSatuan(satuan)}
                stok={flags.stok ? labelStok(b) : { teks: "", stok: "tanpa" }}
                onClick={() => void pindah(`/harga/${b.id}`)}
              />
            );
          })}
        </Daftar>
      ) : null}
      {daftar.length || (belumDiambil && !server.daring) ? null : (
        <p role="status" className="text-isi text-teks-kedua">
          {belumDiambil ? "Mengambil daftar harga…"
          : mencari ? `Tidak ada barang bernama “${dicari.trim()}”.`
          : "Belum ada barang."}
        </p>
      )}
    </Layar>
  );
}
