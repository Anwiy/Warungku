"use client";

import { TombolKecil } from "@/ui/components/TombolKecil";
import { TombolKembali } from "@/ui/components/TombolKembali";

function _20Asisten() {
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
        <div className="flex w-full flex-col items-start gap-3 rounded-besar bg-kartu px-4 py-4 flex-none">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Mau tambah, ubah, atau hapus barang apa?
          </span>
          <TombolKecil label="Dengar lagi" jenis="suara" />
        </div>
        <span className="text-isi font-isi text-teks-kedua">
          Tekan salah satu contoh, atau bicara:
        </span>
        <div className="flex w-full items-center rounded-besar border border-solid border-garis bg-kartu px-4 py-4 flex-none cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Tambah kopi sachet Rp2.000
          </span>
        </div>
        <div className="flex w-full items-center rounded-besar border border-solid border-garis bg-kartu px-4 py-4 flex-none cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Telur 1 kg jadi Rp29.000
          </span>
        </div>
        <div className="flex w-full items-center rounded-besar border border-solid border-garis bg-kartu px-4 py-4 flex-none cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-muda">
          <span className="text-isi-tebal font-isi-tebal text-teks">
            Hapus gula pasir
          </span>
        </div>
        <span className="text-isi font-isi text-teks-kedua">
          Tidak ada yang berubah sebelum Anda menekan Ya.
        </span>
      </div>
      <div className="flex w-full flex-col items-start gap-3 bg-kartu px-5 pt-4 pb-7 flex-none">
        <div className="flex h-20 w-full flex-none items-center justify-center gap-3 rounded-besar bg-utama cursor-pointer transition-all duration-150 active:scale-95 active:bg-utama-tekan shrink">
          <svg
            className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-kartu h-9 w-9 flex-none"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
          >
            <path
              d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3m7 8v2a7 7 0 0 1-14 0v-2m7 9v3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="1"
            />
          </svg>
          <span className="text-harga font-harga text-kartu">
            Tekan lalu bicara
          </span>
        </div>
        <div className="flex h-16 w-full flex-none items-center rounded-besar border-2 border-solid border-teks-kedua bg-kartu px-4 focus-within:border-utama shrink">
          <input
            className="grow shrink-0 basis-0 self-stretch text-isi-tebal font-isi-tebal text-teks outline-none placeholder:text-teks-kedua"
            placeholder="Atau ketik di sini"
            value=""
            type="text"
          />
        </div>
      </div>
    </div>
  );
}

export default _20Asisten;
