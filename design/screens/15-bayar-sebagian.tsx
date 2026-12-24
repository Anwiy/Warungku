"use client";

import React from "react";
import { CaraBayar } from "@/ui/components/CaraBayar";
import { Pilihan } from "@/ui/components/Pilihan";
import { Tombol } from "@/ui/components/Tombol";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _15BayarSebagian() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center gap-3.5 px-5 pt-2 pb-3 flex-none">
        <TombolKembali />
        <span className="text-judul font-judul text-teks">Bu Sari</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3.5 px-5 pb-4 overflow-y-auto">
        <div className="flex w-full items-center gap-3 flex-none">
          <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
            Sisa hutang
          </span>
          <span className="text-angka-sedang font-angka-sedang text-hutang">
            Rp120.000
          </span>
        </div>
        <span className="text-isi-tebal font-isi-tebal text-teks">
          Dibayar berapa?
        </span>
        <div className="flex w-full items-center gap-2.5 flex-none">
          <Pilihan label="Rp20.000" />
          <Pilihan label="Rp50.000" dipilih={true} />
        </div>
        <div className="flex w-full items-center gap-2.5 flex-none">
          <Pilihan label="Rp100.000" />
          <Pilihan label="Ketik sendiri" />
        </div>
        <span className="text-isi-tebal font-isi-tebal text-teks">
          Dibayar pakai apa?
        </span>
        <div className="flex w-full items-center gap-2.5 flex-none">
          <CaraBayar label="Cash" jenis="cash" keadaan="dipilih" />
          <CaraBayar label="QRIS" jenis="qris" />
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <div className="flex w-full items-center justify-between rounded-besar bg-hutang-muda px-3 py-2.5">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Sisa nanti
          </span>
          <span className="text-angka-sedang font-angka-sedang text-hutang">
            Rp70.000
          </span>
        </div>
        <Tombol onClick={(event: React.MouseEvent<HTMLButtonElement>) => {}}>
          Simpan pembayaran
        </Tombol>
      </div>
    </div>
  );
}

export default _15BayarSebagian;
