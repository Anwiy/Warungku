"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _19TanyaLunas() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Bu Sari</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3 px-5 pb-4 overflow-y-auto">
        <div className="flex w-full flex-col items-start rounded-besar bg-hutang-muda px-[18px] py-3.5 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Sisa hutang
          </span>
          <span className="text-angka-besar font-angka-besar text-hutang">
            Rp120.000
          </span>
        </div>
        <span className="text-isi-tebal font-isi-tebal text-teks">Catatan</span>
        <div className="flex w-full items-center gap-3 rounded-besar bg-kartu px-4 py-3.5 flex-none">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi font-isi text-teks-kedua">
              20 Desember
            </span>
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Beras 5 kg
            </span>
          </div>
          <span className="text-harga font-harga text-teks">Rp70.000</span>
        </div>
        <div className="flex w-full items-center gap-3 rounded-besar bg-kartu px-4 py-3.5 flex-none">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi font-isi text-teks-kedua">
              17 Desember
            </span>
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Sudah bayar
            </span>
          </div>
          <span className="text-harga font-harga text-utama">−Rp50.000</span>
        </div>
        <div className="flex w-full items-center gap-3 rounded-besar bg-kartu px-4 py-3.5 flex-none">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi font-isi text-teks-kedua">
              15 Desember
            </span>
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Minyak 2 liter, telur ½ kg
            </span>
          </div>
          <span className="text-harga font-harga text-teks">Rp50.000</span>
        </div>
        <div className="flex w-full items-center gap-3 rounded-besar bg-kartu px-4 py-3.5 flex-none">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi font-isi text-teks-kedua">
              10 Desember
            </span>
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Gula 2 kg, telur ½ kg
            </span>
          </div>
          <span className="text-harga font-harga text-teks">Rp50.000</span>
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Lunas semua
        </Tombol>
        <Tombol
          tipe="kedua"
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
        >
          Bayar sebagian
        </Tombol>
      </div>
      <div className="flex w-full flex-col items-start bg-[#14211b99] absolute left-0 top-0 h-full">
        <div className="flex w-full grow shrink-0 basis-0 items-start cursor-pointer" />
        <div className="flex w-full flex-col items-start gap-3 rounded-t-3xl bg-kartu px-5 py-7 flex-none">
          <span className="text-judul font-judul text-teks">
            Bu Sari sudah bayar Rp120.000?
          </span>
          <span className="text-isi font-isi text-teks-kedua">
            Hutang Bu Sari akan menjadi Rp0.
          </span>
          <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
            Ya, sudah lunas
          </Tombol>
          <Tombol
            tipe="kedua"
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
          >
            Belum
          </Tombol>
        </div>
      </div>
    </div>
  );
}

export default _19TanyaLunas;
