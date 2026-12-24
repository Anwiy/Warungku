"use client";

import React from "react";
import { Pilihan } from "@/ui/components/Pilihan";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _16TambahBarang() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Barang baru</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3.5 px-5 pb-4 overflow-y-auto">
        <div className="flex w-full flex-col items-start gap-2 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Nama barang
          </span>
          <div className="flex h-16 w-full flex-none items-center rounded-besar border-2 border-solid border-teks-kedua bg-kartu px-4 focus-within:border-utama shrink">
            <input
              className="grow shrink-0 basis-0 self-stretch text-isi-tebal font-isi-tebal text-teks outline-none placeholder:text-teks-kedua"
              placeholder="Ketik nama barang"
              value="Kopi sachet"
              type="text"
            />
          </div>
        </div>
        <span className="text-isi-tebal font-isi-tebal text-teks">
          Dijual per apa?
        </span>
        <div className="flex w-full items-center gap-2.5 flex-none">
          <Pilihan label="Bungkus" dipilih={true} />
          <Pilihan label="Kg" />
        </div>
        <div className="flex w-full items-center gap-2.5 flex-none">
          <Pilihan label="Liter" />
          <Pilihan label="Lainnya" />
        </div>
        <div className="flex w-full flex-col items-start gap-2 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Harga per bungkus
          </span>
          <div className="flex h-16 w-full flex-none items-center rounded-besar border-2 border-solid border-teks-kedua bg-kartu px-4 focus-within:border-utama shrink">
            <input
              className="grow shrink-0 basis-0 self-stretch text-isi-tebal font-isi-tebal text-teks outline-none placeholder:text-teks-kedua"
              placeholder="Ketik harga"
              value="Rp2.000"
              type="text"
            />
          </div>
        </div>
        <span className="text-isi font-isi text-teks-kedua">
          Stok dan satuan lain bisa diisi nanti.
        </span>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Simpan barang
        </Tombol>
      </div>
    </div>
  );
}

export default _16TambahBarang;
