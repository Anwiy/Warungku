"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface BarisHargaRootProps extends React.HTMLAttributes<HTMLDivElement> {
  nama?: React.ReactNode;
  harga?: React.ReactNode;
  satuan?: React.ReactNode;
  stokTeks?: React.ReactNode;
  stok?: "tanpa" | "cukup" | "sedikit" | "habis";
  className?: string;
}

const BarisHargaRoot = React.forwardRef<HTMLDivElement, BarisHargaRootProps>(
  function BarisHargaRoot(
    {
      nama,
      harga,
      satuan,
      stokTeks,
      stok = "tanpa",
      className,
      ...otherProps
    }: BarisHargaRootProps,
    ref,
  ) {
    return (
      <div
        className={SubframeUtils.twClassNames(
          "group/884df9dc flex cursor-pointer items-center gap-2 rounded-besar bg-kartu pl-4 pr-2.5 h-[88px] w-full flex-none transition-all duration-150 ease-out active:bg-utama-muda active:scale-95",
          className,
        )}
        ref={ref}
        {...otherProps}
      >
        <div className="flex grow shrink-0 basis-0 flex-col items-start">
          {nama ? (
            <span className="text-isi-tebal font-isi-tebal text-teks">
              {nama}
            </span>
          ) : null}
          {satuan ? (
            <span className="text-isi font-isi text-teks-kedua">{satuan}</span>
          ) : null}
        </div>
        <div className="flex flex-col items-end gap-1">
          {harga ? (
            <span className="text-harga font-harga text-teks">{harga}</span>
          ) : null}
          <div
            className={SubframeUtils.twClassNames(
              "hidden items-center rounded-kecil bg-habis-muda px-2.5 py-[3px]",
              {
                flex: stok === "habis",
                "flex bg-sedikit-muda": stok === "sedikit",
                "flex bg-utama-muda": stok === "cukup",
              },
            )}
          >
            {stokTeks ? (
              <span
                className={SubframeUtils.twClassNames(
                  "text-label font-label text-utama",
                  {
                    "text-habis": stok === "habis",
                    "text-sedikit": stok === "sedikit",
                  },
                )}
              >
                {stokTeks}
              </span>
            ) : null}
          </div>
        </div>
        <svg
          className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks-kedua h-[26px] w-[26px] flex-none"
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="m9 18 6-6-6-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="1"
          />
        </svg>
      </div>
    );
  },
);

export const BarisHarga = BarisHargaRoot;
