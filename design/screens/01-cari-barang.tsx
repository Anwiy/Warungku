"use client";

import { BarisJual } from "@/ui/components/BarisJual";
import { TabMenu } from "@/ui/components/TabMenu";
import { TombolKecil } from "@/ui/components/TombolKecil";

function _1CariBarang() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center px-5 pt-2 pb-3 flex-none">
        <span className="text-judul font-judul text-teks">Jual</span>
        <div className="flex grow shrink-0 basis-0 items-start" />
        <TombolKecil className="-my-2" label="Asisten" jenis="asisten" />
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3 px-5 pb-4 overflow-y-auto">
        <div className="flex h-16 w-full flex-none items-center gap-3 rounded-besar border-2 border-solid border-teks-kedua bg-kartu px-4 cursor-pointer transition-all duration-150 active:bg-utama-muda">
          <svg
            className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks h-7 w-7 flex-none"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
          >
            <path
              d="M11 3a8 8 0 1 0 0 16 8 8 0 1 0 0-16m10 18-4.3-4.3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="1"
            />
          </svg>
          <span className="text-isi-tebal font-isi-tebal text-teks-kedua">
            Cari nama barang
          </span>
        </div>
        <span className="text-isi-tebal font-isi-tebal text-teks">
          Paling sering dibeli
        </span>
        <BarisJual
          nama="Mi instan goreng"
          harga="Rp3.500"
          satuan="per bungkus"
        />
        <BarisJual nama="Telur ayam" harga="Rp28.000" satuan="per kg" />
        <BarisJual nama="Beras medium" harga="Rp14.000" satuan="per kg" />
        <BarisJual nama="Minyak goreng" harga="Rp18.000" satuan="per liter" />
      </div>
      <div className="flex w-full items-center px-5 pb-3 flex-none">
        <div className="flex h-[68px] items-center gap-2 rounded-besar bg-utama px-5 w-full cursor-pointer transition-all duration-150 ease-out active:scale-95 active:bg-utama-tekan">
          <div className="flex grow shrink-0 basis-0 flex-col items-start">
            <span className="text-isi font-isi text-kartu">2 barang</span>
            <span className="text-harga font-harga text-kartu">Rp24.500</span>
          </div>
          <span className="text-isi-tebal font-isi-tebal text-kartu">
            Lihat &amp; bayar
          </span>
        </div>
      </div>
      <div className="flex h-[92px] w-full flex-none items-center gap-1 border-t border-solid border-garis bg-kartu px-2 pt-2 pb-4">
        <TabMenu label="Jual" jenis="jual" aktif={true} />
        <TabMenu label="Harga" jenis="harga" />
        <TabMenu label="Hutang" jenis="hutang" />
        <TabMenu label="Laporan" jenis="laporan" />
      </div>
    </div>
  );
}

export default _1CariBarang;
