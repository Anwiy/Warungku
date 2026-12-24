"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKecil } from "@/ui/components/TombolKecil";

function _18TanyaBatal() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-center justify-center gap-4 px-5">
        <div className="flex h-28 w-28 flex-none items-center justify-center rounded-[9999px] bg-utama">
          <svg
            className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-kartu h-16 w-16"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
          >
            <path
              d="M20 6 9 17l-5-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="1"
            />
          </svg>
        </div>
        <span className="text-judul font-judul text-teks">
          Penjualan tersimpan
        </span>
        <span className="text-isi font-isi text-teks-kedua">
          Total Rp24.500, dibayar cash
        </span>
        <div className="flex w-full flex-col items-center gap-1 rounded-[20px] bg-utama-muda px-5 py-5">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Beri kembalian
          </span>
          <span className="text-angka-besar font-angka-besar text-utama">
            Rp25.500
          </span>
        </div>
        <TombolKecil label="Bacakan" jenis="suara" />
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Layani pembeli berikutnya
        </Tombol>
        <Tombol
          tipe="kedua"
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
        >
          Batalkan penjualan ini
        </Tombol>
      </div>
      <div className="flex w-full flex-col items-start bg-[#14211b99] absolute left-0 top-0 h-full">
        <div className="flex w-full grow shrink-0 basis-0 items-start cursor-pointer" />
        <div className="flex w-full flex-col items-start gap-3 rounded-t-3xl bg-kartu px-5 py-7 flex-none">
          <span className="text-judul font-judul text-teks">
            Batalkan penjualan ini?
          </span>
          <span className="text-isi font-isi text-teks-kedua">
            Total Rp24.500 tidak dihitung di laporan. Catatannya tetap ada di
            Riwayat.
          </span>
          <Tombol
            tipe="bahaya"
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
          >
            Ya, batalkan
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

export default _18TanyaBatal;
