import { useState } from "react";
import { useNavigate } from "react-router";
import { KolomCari } from "@/bagian/KolomCari";
import { Layar } from "@/bagian/Layar";
import { MenuBawah } from "@/bagian/MenuBawah";
import { useToko } from "@/data/Toko";
import { flags } from "@/flags";
import { cocokCari, perSatuan, rupiah } from "@/logika/format";
import { satuanUtama, total } from "@/logika/keranjang";
import { kaliDibeli } from "@/logika/laporan";
import type { Barang } from "@/logika/tipe";
import { BarisJual } from "@/ui/components/BarisJual";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKecil } from "@/ui/components/TombolKecil";

const BANYAK_TERSERING = 4;

export function Jual() {
  const toko = useToko();
  const pindah = useNavigate();
  const [dicari, setDicari] = useState("");

  const ada = toko.barang.filter((b) => !b.dihapus);
  const mencari = dicari.trim() !== "";
  const belumDiambil = toko.server !== null && toko.server.diperbarui === null && !toko.barang.length;
  const kali = kaliDibeli(toko);
  const daftar = mencari
    ? ada.filter((b) => cocokCari(b.nama, dicari))
    : [...ada].sort((a, b) => (kali.get(b.id) ?? 0) - (kali.get(a.id) ?? 0)).slice(0, BANYAK_TERSERING);

  const pilih = (barang: Barang) => {
    const satuan = satuanUtama(barang);
    if (barang.satuan.length > 1) void pindah(`/pilih/${barang.id}`);
    else toko.aksi.tambahKeranjang(barang, satuan.jumlah, satuan.nama);
  };

  return (
    <Layar
      judul="Jual"
      kanan={
        flags.asisten ? (
          <TombolKecil className="-my-2" label="Asisten" jenis="asisten" onClick={() => void pindah("/asisten")} />
        ) : null
      }
      kaki={
        <>
          <div aria-live="polite" className="w-full flex-none">
            {toko.keranjang.length ? (
              <div className="flex w-full items-center px-5 pb-3">
                <button
                  type="button"
                  onClick={() => void pindah("/keranjang")}
                  className="flex h-[68px] w-full cursor-pointer items-center gap-2 rounded-besar bg-utama px-5 text-left transition-all duration-150 ease-out active:scale-95 active:bg-utama-tekan"
                >
                  <span className="flex grow basis-0 flex-col items-start">
                    <span className="text-isi font-isi text-kartu">{toko.keranjang.length} barang</span>
                    <span className="text-harga font-harga text-kartu">{rupiah(total(toko.keranjang))}</span>
                  </span>
                  <span className="flex-none text-isi-tebal font-isi-tebal text-kartu">Lihat &amp; bayar</span>
                </button>
              </div>
            ) : null}
          </div>
          <MenuBawah aktif="jual" />
        </>
      }
    >
      <KolomCari petunjuk="Cari nama barang" nilai={dicari} onUbah={setDicari} />
      {mencari || !ada.length ? null : (
        <h2 className="text-isi-tebal font-isi-tebal text-teks">Paling sering dibeli</h2>
      )}
      {daftar.map((b) => {
        const satuan = satuanUtama(b);
        return (
          <BarisJual
            key={b.id}
            className="flex-none"
            nama={b.nama}
            harga={rupiah(satuan.harga)}
            satuan={perSatuan(satuan)}
            onClick={() => pilih(b)}
          />
        );
      })}
      {daftar.length || (belumDiambil && !toko.server?.daring) ? null : (
        <p role="status" className="text-isi font-isi text-teks-kedua">
          {belumDiambil ? "Mengambil daftar harga…"
          : mencari ? `Tidak ada barang bernama “${dicari.trim()}”.`
          : "Belum ada barang."}
        </p>
      )}
      {ada.length || belumDiambil ? null : (
        <Tombol onClick={() => void pindah("/harga/baru")}>Tambah barang baru</Tombol>
      )}
    </Layar>
  );
}
