"use client";

import React from "react";
import { CaraBayar } from "@/ui/components/CaraBayar";
import { Pilihan } from "@/ui/components/Pilihan";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKecil } from "@/ui/components/TombolKecil";
import { TombolKembali } from "@/ui/components/TombolKembali";

function SuaraBayarCash() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Bayar</span>
        <div className="flex grow shrink-0 basis-0 items-start" />
        <TombolKecil label="Berhenti" jenis="berhenti" />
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
          <CaraBayar label="Cash" jenis="cash" keadaan="dipilih" />
          <CaraBayar label="QRIS" jenis="qris" />
          <CaraBayar label="Hutang" jenis="hutang" />
        </div>
        <span className="text-isi-tebal font-isi-tebal text-teks">
          Uang dari pembeli
        </span>
        <div className="flex w-full items-center gap-2.5 flex-none">
          <Pilihan label="Uang pas" />
          <Pilihan label="Rp50.000" dipilih={true} />
        </div>
        <div className="flex w-full items-center gap-2.5 flex-none">
          <Pilihan label="Rp100.000" />
          <Pilihan label="Ketik sendiri" />
        </div>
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
          Uangnya lima puluh ribu. Kembaliannya dua puluh lima ribu lima ratus
          rupiah.
        </span>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <div className="flex w-full items-center justify-between rounded-besar bg-utama-muda px-3 py-2.5">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Kembalian
          </span>
          <span className="text-angka-sedang font-angka-sedang text-utama">
            Rp25.500
          </span>
        </div>
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Selesai
        </Tombol>
      </div>
    </div>
  );
}

export default SuaraBayarCash;
