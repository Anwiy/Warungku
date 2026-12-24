"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface BarisOrangRootProps extends React.HTMLAttributes<HTMLDivElement> {
  nama?: React.ReactNode;
  jumlah?: React.ReactNode;
  sejak?: React.ReactNode;
  className?: string;
}

const BarisOrangRoot = React.forwardRef<HTMLDivElement, BarisOrangRootProps>(
  function BarisOrangRoot(
    { nama, jumlah, sejak, className, ...otherProps }: BarisOrangRootProps,
    ref,
  ) {
    return (
      <div
        className={SubframeUtils.twClassNames(
          "group/7593d7d6 flex w-full cursor-pointer items-center gap-3 rounded-besar bg-kartu pl-4 pr-2.5 py-3 transition-all duration-150 ease-out active:bg-hutang-muda active:scale-95",
          className,
        )}
        ref={ref}
        {...otherProps}
      >
        <svg
          className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks-kedua h-7 w-7 flex-none"
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 3a5 5 0 1 0 0 10 5 5 0 1 0 0-10m8 18a8 8 0 0 0-16 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="1"
          />
        </svg>
        <div className="flex grow shrink-0 basis-0 flex-col items-start">
          {nama ? (
            <span className="text-isi-tebal font-isi-tebal text-teks">
              {nama}
            </span>
          ) : null}
          {jumlah ? (
            <span className="text-harga font-harga text-hutang">{jumlah}</span>
          ) : null}
          {sejak ? (
            <span className="text-isi font-isi text-teks-kedua">{sejak}</span>
          ) : null}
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

export const BarisOrang = BarisOrangRoot;
