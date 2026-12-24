"use client";

import React from "react";
import { CaraBayar } from "@/ui/components/CaraBayar";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _5BayarHutang() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Bayar</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3.5 px-5 pb-4 overflow-y-auto">
        <div className="flex w-full items-center gap-3 flex-none">
          <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
            Total belanja
          </span>
          <span className="text-angka-besar font-angka-besar text-teks">
            Rp24.500
          </span>
        </div>
        <span className="text-isi-tebal font-isi-tebal text-teks">
          Bayar pakai apa?
        </span>
        <div className="flex w-full items-center gap-2.5 flex-none">
          <CaraBayar label="Cash" jenis="cash" />
          <CaraBayar label="QRIS" jenis="qris" />
          <CaraBayar label="Hutang" jenis="hutang" keadaan="dipilih-hutang" />
        </div>
        <span className="text-isi-tebal font-isi-tebal text-teks">
          Siapa yang berhutang?
        </span>
        <div className="flex h-[76px] w-full flex-none items-center gap-3.5 rounded-besar border-[3px] border-solid border-hutang bg-hutang-muda px-4 cursor-pointer transition-all duration-150 active:scale-95">
          <svg
            className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-hutang h-7 w-7 flex-none"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
          >
            <path
              d="M12 3a5 5 0 1 0 0 10 5 5 0 1 0 0-10m8 18a8 8 0 0 0-16 0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="1"
            />
          </svg>
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Bu Sari
            </span>
            <span className="text-isi font-isi text-teks-kedua">
              Hutang Rp120.000
            </span>
          </div>
          <svg
            className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-hutang h-8 w-8 flex-none"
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
        <div className="flex h-[76px] w-full flex-none items-center gap-3.5 rounded-besar border border-solid border-garis bg-kartu px-4 cursor-pointer transition-all duration-150 active:scale-95 active:bg-hutang-muda">
          <svg
            className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks-kedua h-7 w-7 flex-none"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
          >
            <path
              d="M12 3a5 5 0 1 0 0 10 5 5 0 1 0 0-10m8 18a8 8 0 0 0-16 0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="1"
            />
          </svg>
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Pak Joko
            </span>
            <span className="text-isi font-isi text-teks-kedua">
              Hutang Rp95.000
            </span>
          </div>
        </div>
        <div className="flex w-full items-start flex-none">
          <Tombol
            tipe="kedua"
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
          >
            Tulis nama baru
          </Tombol>
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol
          tipe="hutang"
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
        >
          Catat hutang Bu Sari
        </Tombol>
      </div>
    </div>
  );
}

export default _5BayarHutang;
