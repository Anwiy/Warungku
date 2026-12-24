"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface TombolJumlahRootProps extends React.HTMLAttributes<HTMLDivElement> {
  jenis?: "tambah" | "kurang";
  className?: string;
}

const TombolJumlahRoot = React.forwardRef<
  HTMLDivElement,
  TombolJumlahRootProps
>(function TombolJumlahRoot(
  { jenis = "tambah", className, ...otherProps }: TombolJumlahRootProps,
  ref,
) {
  return (
    <div
      className={SubframeUtils.twClassNames(
        "group/7fc08e68 flex cursor-pointer items-center justify-center rounded-sedang bg-utama h-14 w-14 flex-none transition-all duration-150 ease-out active:bg-utama-tekan active:scale-90",
        {
          "h-14 w-14 border border-solid border-garis bg-latar active:bg-utama-muda":
            jenis === "kurang",
        },
        className,
      )}
      ref={ref}
      {...otherProps}
    >
      <svg
        className={SubframeUtils.twClassNames(
          "font-['Figtree'] text-[14px] font-[400] leading-[20px] text-kartu h-[30px] w-[30px]",
          { hidden: jenis === "kurang" },
        )}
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
      <svg
        className={SubframeUtils.twClassNames(
          "hidden font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks h-[30px] w-[30px]",
          { block: jenis === "kurang" },
        )}
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
      >
        <path
          d="M5 12h14"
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
});

export const TombolJumlah = TombolJumlahRoot;
