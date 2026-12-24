"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolJumlah } from "@/ui/components/TombolJumlah";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _2PilihJumlah() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Telur ayam</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3 px-5 pb-4 overflow-y-auto">
        <span className="text-isi-tebal font-isi-tebal text-teks">
          Beli berapa?
        </span>
        <div className="flex w-full items-center gap-3 flex-none">
          <div className="flex h-[92px] grow shrink-0 basis-0 flex-col items-center justify-center gap-0.5 rounded-besar border border-solid border-garis bg-kartu cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda">
            <span className="text-harga font-harga text-teks">¼ kg</span>
            <span className="text-isi font-isi text-teks-kedua">Rp7.000</span>
          </div>
          <div className="flex h-[92px] grow shrink-0 basis-0 flex-col items-center justify-center gap-0.5 rounded-besar border-[3px] border-solid border-utama bg-utama-muda cursor-pointer transition-all duration-150 active:scale-95">
            <span className="text-harga font-harga text-teks">½ kg</span>
            <span className="text-isi font-isi text-teks">Rp14.000</span>
          </div>
        </div>
        <div className="flex w-full items-center gap-3 flex-none">
          <div className="flex h-[92px] grow shrink-0 basis-0 flex-col items-center justify-center gap-0.5 rounded-besar border border-solid border-garis bg-kartu cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda">
            <span className="text-harga font-harga text-teks">1 kg</span>
            <span className="text-isi font-isi text-teks-kedua">Rp28.000</span>
          </div>
          <div className="flex h-[92px] grow shrink-0 basis-0 flex-col items-center justify-center gap-0.5 rounded-besar border border-solid border-garis bg-kartu cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda">
            <span className="text-harga font-harga text-teks">1 butir</span>
            <span className="text-isi font-isi text-teks-kedua">Rp2.000</span>
          </div>
        </div>
        <div className="flex w-full items-start flex-none">
          <Tombol
            tipe="kedua"
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
          >
            Ketik berat sendiri
          </Tombol>
        </div>
        <div className="flex w-full items-center gap-3 rounded-besar bg-kartu px-4 py-4 flex-none">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Jumlah
            </span>
            <span className="text-isi font-isi text-teks-kedua">1 × ½ kg</span>
          </div>
          <div className="flex items-center gap-2">
            <TombolJumlah jenis="kurang" />
            <div className="flex w-16 flex-none items-center justify-center">
              <span className="text-harga font-harga text-teks">1</span>
            </div>
            <TombolJumlah jenis="tambah" />
          </div>
        </div>
        <div className="flex w-full flex-col items-start pt-2 flex-none">
          <span className="text-isi font-isi text-teks-kedua">Harganya</span>
          <span className="text-angka-besar font-angka-besar text-teks">
            Rp14.000
          </span>
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Masukkan keranjang
        </Tombol>
      </div>
    </div>
  );
}

export default _2PilihJumlah;
