"use client";

import { BarisOrang } from "@/ui/components/BarisOrang";
import { TabMenu } from "@/ui/components/TabMenu";

function _9DaftarHutang() {
  return (
    <div className="flex h-full w-full flex-col items-start bg-latar">
      <div className="flex h-11 w-full flex-none items-start pl-6 pt-3.5">
        <span className="text-label font-label text-teks">14.32</span>
      </div>
      <div className="flex w-full items-center px-5 pt-2 pb-3 flex-none">
        <span className="text-judul font-judul text-teks">Hutang</span>
      </div>
      <div className="flex w-full grow shrink-0 basis-0 flex-col items-start gap-3 px-5 pb-4 overflow-y-auto">
        <div className="flex w-full flex-col items-start rounded-besar bg-hutang-muda px-[18px] py-3.5 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Belum dibayar, 3 orang
          </span>
          <span className="text-angka-besar font-angka-besar text-hutang">
            Rp285.000
          </span>
        </div>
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
            Cari nama orang
          </span>
        </div>
        <BarisOrang nama="Bu Sari" jumlah="Rp120.000" sejak="Sejak 10 Des" />
        <BarisOrang nama="Pak Joko" jumlah="Rp95.000" sejak="Sejak 18 Des" />
        <BarisOrang nama="Mbak Rina" jumlah="Rp70.000" sejak="Sejak 21 Des" />
      </div>
      <div className="flex h-[92px] w-full flex-none items-center gap-1 border-t border-solid border-garis bg-kartu px-2 pt-2 pb-4">
        <TabMenu label="Jual" jenis="jual" />
        <TabMenu label="Harga" jenis="harga" />
        <TabMenu label="Hutang" jenis="hutang" aktif={true} />
        <TabMenu label="Laporan" jenis="laporan" />
      </div>
    </div>
  );
}

export default _9DaftarHutang;
