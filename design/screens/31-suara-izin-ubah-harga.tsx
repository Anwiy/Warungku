"use client";

import React from "react";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKecil } from "@/ui/components/TombolKecil";
import { TombolKembali } from "@/ui/components/TombolKembali";

function SuaraIzinUbahHarga() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Asisten</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3 px-5 pb-4 overflow-y-auto">
        <div className="flex w-full flex-col items-end flex-none">
          <div className="flex max-w-[300px] flex-col items-start rounded-besar bg-utama-muda px-4 py-3">
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Telur 1 kg jadi Rp29.000
            </span>
          </div>
        </div>
        <div className="flex w-full flex-col items-start gap-3 rounded-besar bg-kartu px-4 py-4 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Saya mau mengubah harga ini. Boleh?
          </span>
          <TombolKecil label="Berhenti" jenis="berhenti" />
        </div>
        <div className="flex w-full flex-col items-start gap-3 rounded-besar border-[3px] border-solid border-utama bg-kartu px-4 py-4 flex-none">
          <span className="text-label font-label text-utama">Ubah harga</span>
          <span className="text-harga font-harga text-teks">
            Telur ayam, 1 kg
          </span>
          <div className="flex w-full items-center gap-3">
            <span className="grow shrink-0 basis-0 text-isi font-isi text-teks-kedua">
              Harga sekarang
            </span>
            <span className="text-harga font-harga text-teks-kedua">
              Rp28.000
            </span>
          </div>
          <div className="flex w-full items-center gap-3">
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              Menjadi
            </span>
            <span className="text-angka-sedang font-angka-sedang text-utama">
              Rp29.000
            </span>
          </div>
          <span className="text-isi font-isi text-teks-kedua">
            Harga satuan lain tidak berubah.
          </span>
        </div>
        <Tombol
          tipe="kedua"
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
        >
          Perbaiki dulu
        </Tombol>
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
          Telur satu kilo jadi dua puluh sembilan ribu rupiah. Boleh?
        </span>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Ya, ubah harganya
        </Tombol>
        <Tombol
          tipe="kedua"
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}
        >
          Tidak jadi
        </Tombol>
      </div>
    </div>
  );
}

export default SuaraIzinUbahHarga;
