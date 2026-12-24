"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _14TulisNamaBaru() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Nama baru</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-4 px-5 pb-4 overflow-y-auto">
        <div className="flex w-full flex-col items-start gap-2 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">Nama</span>
          <div className="flex h-16 w-full flex-none items-center rounded-besar border-2 border-solid border-teks-kedua bg-kartu px-4 focus-within:border-utama shrink">
            <input
              className="grow shrink-0 basis-0 self-stretch text-isi-tebal font-isi-tebal text-teks outline-none placeholder:text-teks-kedua"
              placeholder="Ketik nama"
              value="Bu Wati"
              type="text"
            />
          </div>
        </div>
        <div className="flex w-full flex-col items-start gap-2 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Nomor WhatsApp (boleh kosong)
          </span>
          <div className="flex h-16 w-full flex-none items-center rounded-besar border-2 border-solid border-teks-kedua bg-kartu px-4 focus-within:border-utama shrink">
            <input
              className="grow shrink-0 basis-0 self-stretch text-isi-tebal font-isi-tebal text-teks outline-none placeholder:text-teks-kedua"
              placeholder="Ketik nomor"
              value=""
              type="tel"
            />
          </div>
        </div>
        <div className="flex w-full flex-col items-start rounded-besar bg-hutang-muda px-[18px] py-3.5 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Hutang yang dicatat
          </span>
          <span className="text-angka-besar font-angka-besar text-hutang">
            Rp24.500
          </span>
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol
          tipe="hutang"
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
        >
          Catat hutang Bu Wati
        </Tombol>
      </div>
    </div>
  );
}

export default _14TulisNamaBaru;
