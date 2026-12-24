"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolJumlah } from "@/ui/components/TombolJumlah";
import { TombolKecil } from "@/ui/components/TombolKecil";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _17TanyaHapus() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Keranjang</span>
        <div className="flex grow shrink-0 basis-0 items-start" />
        <TombolKecil label="Bacakan" jenis="suara" />
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3 px-5 pb-4 overflow-y-auto">
        <div className="flex w-full flex-col items-start gap-3 rounded-besar bg-kartu px-4 pt-3.5 pb-4 flex-none">
          <div className="flex w-full items-center gap-3">
            <div className="flex grow shrink-0 basis-0 flex-col items-start">
              <span className="text-isi-tebal font-isi-tebal text-teks">
                Mi instan goreng
              </span>
              <span className="text-isi font-isi text-teks-kedua">
                3 × Rp3.500
              </span>
            </div>
            <div className="flex h-12 items-center justify-center gap-1.5 rounded-kecil px-1 flex-none cursor-pointer transition-all duration-150 active:scale-90 active:bg-habis-muda">
              <svg
                className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-habis h-7 w-7"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
              >
                <path
                  d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2m-6 5v6m4-6v6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="1"
                />
              </svg>
              <span className="text-label font-label text-habis">Hapus</span>
            </div>
          </div>
          <div className="flex w-full items-center gap-3">
            <span className="grow shrink-0 basis-0 text-harga font-harga text-teks">
              Rp10.500
            </span>
            <div className="flex items-center gap-2">
              <TombolJumlah jenis="kurang" />
              <div className="flex w-16 flex-none items-center justify-center">
                <span className="text-harga font-harga text-teks">3</span>
              </div>
              <TombolJumlah jenis="tambah" />
            </div>
          </div>
        </div>
        <div className="flex w-full flex-col items-start gap-3 rounded-besar bg-kartu px-4 pt-3.5 pb-4 flex-none">
          <div className="flex w-full items-center gap-3">
            <div className="flex grow shrink-0 basis-0 flex-col items-start">
              <span className="text-isi-tebal font-isi-tebal text-teks">
                Telur ayam ½ kg
              </span>
              <span className="text-isi font-isi text-teks-kedua">
                1 × Rp14.000
              </span>
            </div>
            <div className="flex h-12 items-center justify-center gap-1.5 rounded-kecil px-1 flex-none cursor-pointer transition-all duration-150 active:scale-90 active:bg-habis-muda">
              <svg
                className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-habis h-7 w-7"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
              >
                <path
                  d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2m-6 5v6m4-6v6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="1"
                />
              </svg>
              <span className="text-label font-label text-habis">Hapus</span>
            </div>
          </div>
          <div className="flex w-full items-center gap-3">
            <span className="grow shrink-0 basis-0 text-harga font-harga text-teks">
              Rp14.000
            </span>
            <div className="flex items-center gap-2">
              <TombolJumlah jenis="kurang" />
              <div className="flex w-16 flex-none items-center justify-center">
                <span className="text-harga font-harga text-teks">1</span>
              </div>
              <TombolJumlah jenis="tambah" />
            </div>
          </div>
        </div>
        <div className="flex w-full items-start flex-none">
          <Tombol
            tipe="kedua"
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
          >
            Tambah barang lagi
          </Tombol>
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <div className="flex w-full items-center gap-3">
          <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
            Total
          </span>
          <span className="text-angka-besar font-angka-besar text-teks">
            Rp24.500
          </span>
        </div>
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Bayar
        </Tombol>
      </div>
      <div className="flex w-full flex-col items-start bg-[#14211b99] absolute left-0 top-0 h-full">
        <div className="flex w-full grow shrink-0 basis-0 items-start cursor-pointer" />
        <div className="flex w-full flex-col items-start gap-3 rounded-t-3xl bg-kartu px-5 py-7 flex-none">
          <span className="text-judul font-judul text-teks">
            Hapus mi instan goreng?
          </span>
          <span className="text-isi font-isi text-teks-kedua">
            3 bungkus, Rp10.500, dikeluarkan dari keranjang.
          </span>
          <Tombol
            tipe="bahaya"
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
          >
            Ya, hapus
          </Tombol>
          <Tombol
            tipe="kedua"
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
          >
            Tidak jadi
          </Tombol>
        </div>
      </div>
    </div>
  );
}

export default _17TanyaHapus;
