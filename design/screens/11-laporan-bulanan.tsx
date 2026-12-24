"use client";

import { TabMenu } from "@/ui/components/TabMenu";

function _11LaporanBulanan() {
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
          <div className="flex grow shrink-0 basis-0 items-center justify-center rounded-xl bg-utama h-full">
            <span className="text-isi-tebal font-isi-tebal text-kartu">
              Ringkasan
            </span>
          </div>
          <div className="flex grow shrink-0 basis-0 items-center justify-center rounded-xl h-full cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda">
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Riwayat
            </span>
          </div>
        </div>
        <div className="flex w-full flex-col items-start gap-2.5 rounded-besar bg-kartu px-4 py-3.5 flex-none">
          <div className="flex w-full flex-col items-start">
            <span className="text-isi-tebal font-isi-tebal text-teks">
              Penjualan Desember
            </span>
            <span className="text-angka-sedang font-angka-sedang text-teks">
              Rp18.450.000
            </span>
            <span className="text-isi font-isi text-utama">
              Naik Rp1.350.000 dari November
            </span>
          </div>
          <div className="flex w-full items-end gap-3.5">
            <div className="flex grow shrink-0 basis-0 flex-col items-center gap-1">
              <span className="text-label font-label text-teks-kedua">
                14,8 jt
              </span>
              <div className="flex h-[65px] w-full flex-none items-start rounded-kecil bg-garis shrink" />
              <span className="text-label font-label text-teks">Sep</span>
            </div>
            <div className="flex grow shrink-0 basis-0 flex-col items-center gap-1">
              <span className="text-label font-label text-teks-kedua">
                16,3 jt
              </span>
              <div className="flex h-[72px] w-full flex-none items-start rounded-kecil bg-garis shrink" />
              <span className="text-label font-label text-teks">Okt</span>
            </div>
            <div className="flex grow shrink-0 basis-0 flex-col items-center gap-1">
              <span className="text-label font-label text-teks-kedua">
                17,1 jt
              </span>
              <div className="flex h-[75px] w-full flex-none items-start rounded-kecil bg-garis shrink" />
              <span className="text-label font-label text-teks">Nov</span>
            </div>
            <div className="flex grow shrink-0 basis-0 flex-col items-center gap-1">
              <span className="text-label font-label text-utama">18,5 jt</span>
              <div className="flex h-[81px] w-full flex-none items-start rounded-kecil bg-utama shrink" />
              <span className="text-label font-label text-teks">Des</span>
            </div>
          </div>
        </div>
        <div className="flex w-full flex-col items-start gap-2 rounded-besar bg-kartu px-4 py-3.5 flex-none">
          <span className="text-harga font-harga text-teks">
            Paling laku bulan ini
          </span>
          <div className="flex w-full items-center gap-3">
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              1. Mi instan goreng
            </span>
            <span className="text-isi font-isi text-teks-kedua">
              642 bungkus
            </span>
          </div>
          <div className="flex w-full items-center gap-3">
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              2. Beras medium
            </span>
            <span className="text-isi font-isi text-teks-kedua">120 kg</span>
          </div>
          <div className="flex w-full items-center gap-3">
            <span className="grow shrink-0 basis-0 text-isi-tebal font-isi-tebal text-teks">
              3. Telur ayam
            </span>
            <span className="text-isi font-isi text-teks-kedua">71 kg</span>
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

export default _11LaporanBulanan;
