"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface BarisJualRootProps extends React.HTMLAttributes<HTMLDivElement> {
  nama?: React.ReactNode;
  harga?: React.ReactNode;
  satuan?: React.ReactNode;
  className?: string;
}

const BarisJualRoot = React.forwardRef<HTMLDivElement, BarisJualRootProps>(
  function BarisJualRoot(
    { nama, harga, satuan, className, ...otherProps }: BarisJualRootProps,
    ref,
  ) {
    return (
      <div
        className={SubframeUtils.twClassNames(
          "group/2ffd9eb5 flex h-[84px] w-full cursor-pointer items-center gap-2.5 rounded-besar bg-kartu pl-4 pr-3 group/baris transition-all duration-150 ease-out active:bg-utama-muda active:scale-95",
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
          <div className="flex items-center gap-2">
            {harga ? (
              <span className="text-harga font-harga text-teks">{harga}</span>
            ) : null}
            {satuan ? (
              <span className="text-isi font-isi text-teks-kedua">
                {satuan}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex h-14 w-14 flex-none items-center justify-center rounded-sedang bg-utama group-active/2ffd9eb5:bg-utama-tekan">
          <svg
            className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-kartu h-8 w-8"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
          >
            <path
              d="M5 12h14m-7-7v14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="1"
            />
          </svg>
        </div>
      </div>
    );
  },
);

export const BarisJual = BarisJualRoot;
