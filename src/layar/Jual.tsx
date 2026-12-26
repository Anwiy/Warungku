import { useState } from "react";
import { useNavigate } from "react-router";
import { KolomCari } from "@/bagian/KolomCari";
import { Layar } from "@/bagian/Layar";
import { MenuBawah } from "@/bagian/MenuBawah";
import { useToko } from "@/data/Toko";
import { flags } from "@/flags";
import { cocokCari, perSatuan } from "@/logika/format";
import { satuanUtama, total } from "@/logika/keranjang";
import { kaliDibeli } from "@/logika/laporan";
import type { Barang } from "@/logika/tipe";
import { BarisJual, Daftar } from "@/ui/components/Baris";
import { Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKecil } from "@/ui/components/TombolKecil";

const BANYAK_TERSERING = 6;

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

  const banyakDiKeranjang = (id: string) =>
    toko.keranjang.reduce((n, b) => (b.barangId === id ? n + b.banyak : n), 0);

  return (
    <Layar
      judul="Jual"
      kanan={
        flags.asisten ? (
          <TombolKecil label="Asisten" ikon="mikrofon" onClick={() => void pindah("/asisten")} />
        ) : null
      }
      kaki={
        <>
          {/* Struk belanja yang menunggu, keluar dari menu di bawahnya. Seluruhnya satu tombol. */}
          <div aria-live="polite" className="w-full flex-none">
            {toko.keranjang.length ? (
              <div className="px-tepi pt-2">
                <button
                  type="button"
                  onClick={() => void pindah("/keranjang")}
                  className="kertas kertas-keluar group flex w-full animate-naik flex-wrap items-center gap-x-3 gap-y-2 px-4 sempit:gap-x-2 pt-5 pb-3.5 text-left sempit:px-3 pendek:pt-4 pendek:pb-3"
                >
                  <span className="flex grow-[999] flex-col">
                    <span className="text-isi">{toko.keranjang.length} barang</span>
                    <Rupiah n={total(toko.keranjang)} ukuran="harga" className="sempit:text-angka-baris" />
                  </span>
                  <span className="tekan flex min-h-14 grow items-center justify-center rounded-kecil bg-utama px-5 text-isi-tebal text-di-utama sempit:text-isi sempit:font-semibold group-active:scale-[0.98] group-active:bg-utama-tekan sempit:px-3">
                    Lihat &amp; bayar
                  </span>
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
        <h2 className="pt-1 text-isi-tebal text-teks">Paling sering dibeli</h2>
      )}
      {daftar.length ? (
        <Daftar className={mencari || !ada.length ? undefined : "-mt-2"}>
          {daftar.map((b) => {
            const satuan = satuanUtama(b);
            return (
              <BarisJual
                key={b.id}
                nama={b.nama}
                harga={satuan.harga}
                satuan={perSatuan(satuan)}
                diKeranjang={banyakDiKeranjang(b.id)}
                onClick={() => pilih(b)}
              />
            );
          })}
        </Daftar>
      ) : null}
      {daftar.length || (belumDiambil && !toko.server?.daring) ? null : (
        <p role="status" className="text-isi text-teks-kedua">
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
