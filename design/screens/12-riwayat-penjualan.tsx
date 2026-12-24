"use client";

import { TabMenu } from "@/ui/components/TabMenu";

function _12RiwayatPenjualan() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center px-5 pt-2 pb-3 flex-none">
        <span className="text-judul font-judul text-teks">Laporan</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3 px-5 pb-4 overflow-y-auto">
        <div className="flex h-[60px] w-full flex-none items-center gap-1 rounded-besar border border-solid border-garis bg-kartu px-1 py-1">
          <div className="flex grow shrink-0 basis-0 items-center justify-center rounded-xl h-full cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda">
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Ringkasan
            </span>
          </div>
          <div className="flex grow shrink-0 basis-0 items-center justify-center rounded-xl bg-utama h-full">
            <span className="text-isi-tebal font-isi-tebal text-kartu">
              Riwayat
            </span>
          </div>
        </div>
        <div className="flex w-full items-center gap-3 flex-none">
          <span className="grow shrink-0 basis-0 text-harga font-harga text-teks">
            Hari ini
          </span>
          <span className="text-harga font-harga text-teks">Rp106.500</span>
        </div>
        <div className="flex w-full items-center gap-3 rounded-besar bg-kartu px-4 py-3 flex-none">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi font-isi text-teks-kedua">14.32</span>
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Mi instan 3, telur ½ kg
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-harga font-harga text-teks">Rp24.500</span>
            <div className="flex items-center rounded-kecil bg-utama-muda px-2.5 py-[3px]">
              <span className="text-label font-label text-utama">Cash</span>
            </div>
          </div>
        </div>
        <div className="flex w-full items-center gap-3 rounded-besar bg-kartu px-4 py-3 flex-none">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi font-isi text-teks-kedua">14.10</span>
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Minyak goreng 2 liter
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-harga font-harga text-teks">Rp36.000</span>
            <div className="flex items-center rounded-kecil bg-garis px-2.5 py-[3px]">
              <span className="text-label font-label text-teks">QRIS</span>
            </div>
          </div>
        </div>
        <div className="flex w-full items-center gap-3 rounded-besar bg-kartu px-4 py-3 flex-none">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi font-isi text-teks-kedua">
              13.45, Pak Joko
            </span>
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Telur 1 kg
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-harga font-harga text-teks">Rp28.000</span>
            <div className="flex items-center rounded-kecil bg-hutang-muda px-2.5 py-[3px]">
              <span className="text-label font-label text-hutang">Hutang</span>
            </div>
          </div>
        </div>
        <div className="flex w-full items-center gap-3 rounded-besar bg-kartu px-4 py-3 flex-none">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi font-isi text-teks-kedua">13.20</span>
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Gula pasir 1 kg
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-harga font-harga text-teks">Rp18.000</span>
            <div className="flex items-center rounded-kecil bg-utama-muda px-2.5 py-[3px]">
              <span className="text-label font-label text-utama">Cash</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex h-[92px] w-full flex-none items-center gap-1 border-t border-solid border-garis bg-kartu px-2 pt-2 pb-4">
        <TabMenu label="Jual" jenis="jual" />
        <TabMenu label="Harga" jenis="harga" />
        <TabMenu label="Hutang" jenis="hutang" />
        <TabMenu label="Laporan" jenis="laporan" aktif={true} />
      </div>
    </div>
  );
}

export default _12RiwayatPenjualan;
