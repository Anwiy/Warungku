"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _21AsistenMendengarkan() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Asisten</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-center justify-center gap-6 px-5">
        <div className="flex h-44 w-44 flex-none items-center justify-center rounded-[9999px] bg-utama-muda">
          <div className="flex h-28 w-28 flex-none items-center justify-center rounded-[9999px] bg-utama">
            <svg
              className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-kartu h-14 w-14"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3m7 8v2a7 7 0 0 1-14 0v-2m7 9v3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="1"
              />
            </svg>
          </div>
        </div>
        <span className="text-judul font-judul text-teks">Silakan bicara</span>
        <div className="flex w-full flex-col items-start gap-1 rounded-besar bg-kartu px-4 py-4 flex-none">
          <span className="text-isi font-isi text-teks-kedua">
            Yang saya dengar:
          </span>
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Telur satu kilo jadi dua puluh sembilan ribu
          </span>
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Selesai bicara
        </Tombol>
        <Tombol
          tipe="kedua"
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
        >
          Batal
        </Tombol>
      </div>
    </div>
  );
}

export default _21AsistenMendengarkan;
