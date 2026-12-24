"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKecil } from "@/ui/components/TombolKecil";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _22IzinTambahBarang() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Asisten</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3 px-5 pb-4 overflow-y-auto">
        <div className="flex w-full flex-col items-end flex-none">
          <div className="flex max-w-[300px] flex-col items-start rounded-besar bg-utama-muda px-4 py-3">
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Tambah kopi sachet Rp2.000
            </span>
          </div>
        </div>
        <div className="flex w-full flex-col items-start gap-3 rounded-besar bg-kartu px-4 py-4 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Saya mau menambah barang ini. Boleh?
          </span>
          <TombolKecil label="Dengar lagi" jenis="suara" />
        </div>
        <div className="flex w-full flex-col items-start gap-3 rounded-besar border-[3px] border-solid border-utama bg-kartu px-4 py-4 flex-none">
          <span className="text-label font-label text-utama">Barang baru</span>
          <span className="text-harga font-harga text-teks">Kopi sachet</span>
          <div className="flex w-full items-center gap-3">
            <span className="grow shrink-0 basis-0 text-isi font-isi text-teks-kedua">
              Harga per bungkus
            </span>
            <span className="text-angka-sedang font-angka-sedang text-teks">
              Rp2.000
            </span>
          </div>
          <div className="flex w-full items-center gap-3">
            <span className="grow shrink-0 basis-0 text-isi font-isi text-teks-kedua">
              Stok
            </span>
            <span className="text-isi-tebal font-isi-tebal text-teks-kedua">
              Belum diisi
            </span>
          </div>
        </div>
        <Tombol
          tipe="kedua"
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
        >
          Perbaiki dulu
        </Tombol>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Ya, tambahkan
        </Tombol>
        <Tombol
          tipe="kedua"
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
        >
          Tidak jadi
        </Tombol>
      </div>
    </div>
  );
}

export default _22IzinTambahBarang;
