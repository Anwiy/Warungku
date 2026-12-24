"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKecil } from "@/ui/components/TombolKecil";

function SuaraSelesai() {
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
        <TombolKecil label="Berhenti" jenis="berhenti" />
      </div>
      <div className="flex w-full items-center gap-3 bg-teks px-5 py-4 flex-none">
        <svg
          className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-kartu h-7 w-7 flex-none"
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M11 5 6 9H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3l5 4zm4.5 3.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="1"
          />
        </svg>
        <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-kartu">
          Beri kembalian dua puluh lima ribu lima ratus rupiah.
        </span>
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
    </div>
  );
}

export default SuaraSelesai;
