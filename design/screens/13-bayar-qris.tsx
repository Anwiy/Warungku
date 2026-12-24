"use client";

import React from "react";
import { CaraBayar } from "@/ui/components/CaraBayar";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _13BayarQris() {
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
          <CaraBayar label="QRIS" jenis="qris" keadaan="dipilih" />
          <CaraBayar label="Hutang" jenis="hutang" />
        </div>
        <div className="flex w-full flex-col items-start gap-4 rounded-besar bg-kartu px-4 py-[18px] flex-none">
          <div className="flex w-full items-center gap-3.5">
            <div className="flex h-11 w-11 flex-none items-center justify-center rounded-[9999px] bg-utama">
              <span className="text-isi-tebal font-isi-tebal text-kartu">
                1
              </span>
            </div>
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              Minta pembeli scan QRIS warung
            </span>
          </div>
          <div className="flex w-full items-center gap-3.5">
            <div className="flex h-11 w-11 flex-none items-center justify-center rounded-[9999px] bg-utama">
              <span className="text-isi-tebal font-isi-tebal text-kartu">
                2
              </span>
            </div>
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              Cek uang Rp24.500 sudah masuk di HP Anda
            </span>
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Uang sudah masuk
        </Tombol>
      </div>
    </div>
  );
}

export default _13BayarQris;
