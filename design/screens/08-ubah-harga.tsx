"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolJumlah } from "@/ui/components/TombolJumlah";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _8UbahHarga() {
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
        <div className="flex w-full flex-col items-start gap-2 flex-none">
          <div className="flex w-full items-center gap-2">
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              Harga jual
            </span>
            <span className="text-isi font-isi text-teks-kedua">
              Diubah 20 Des
            </span>
          </div>
          <div className="flex h-[62px] w-full flex-none items-center gap-3 rounded-besar border border-solid border-garis bg-kartu px-4 cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda shrink">
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              ¼ kg
            </span>
            <span className="text-harga font-harga text-teks">Rp7.000</span>
            <svg
              className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-utama h-6 w-6 flex-none"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
            >
              <path
                d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="1"
              />
            </svg>
          </div>
          <div className="flex h-[62px] w-full flex-none items-center gap-3 rounded-besar border border-solid border-garis bg-kartu px-4 cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda shrink">
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              ½ kg
            </span>
            <span className="text-harga font-harga text-teks">Rp14.000</span>
            <svg
              className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-utama h-6 w-6 flex-none"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
            >
              <path
                d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="1"
              />
            </svg>
          </div>
          <div className="flex h-[62px] w-full flex-none items-center gap-3 rounded-besar border border-solid border-garis bg-kartu px-4 cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda shrink">
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              1 kg
            </span>
            <span className="text-harga font-harga text-teks">Rp28.000</span>
            <svg
              className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-utama h-6 w-6 flex-none"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
            >
              <path
                d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="1"
              />
            </svg>
          </div>
          <div className="flex h-[62px] w-full flex-none items-center gap-3 rounded-besar border border-solid border-garis bg-kartu px-4 cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda shrink">
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              1 butir
            </span>
            <span className="text-harga font-harga text-teks">Rp2.000</span>
            <svg
              className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-utama h-6 w-6 flex-none"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
            >
              <path
                d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="1"
              />
            </svg>
          </div>
          <Tombol
            tipe="kedua"
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
          >
            Tambah satuan lain
          </Tombol>
        </div>
        <div className="flex w-full flex-col items-start gap-3 rounded-besar bg-kartu px-4 py-4 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Sisa stok (kg)
          </span>
          <span className="text-isi font-isi text-teks-kedua">
            Boleh dikosongkan
          </span>
          <div className="flex w-full items-center gap-3">
            <TombolJumlah jenis="kurang" />
            <div className="flex h-14 grow shrink-0 basis-0 items-center justify-center rounded-sedang border border-solid border-garis">
              <span className="text-isi-tebal font-isi-tebal text-teks-kedua">
                Belum diisi
              </span>
            </div>
            <TombolJumlah jenis="tambah" />
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Simpan
        </Tombol>
      </div>
    </div>
  );
}

export default _8UbahHarga;
