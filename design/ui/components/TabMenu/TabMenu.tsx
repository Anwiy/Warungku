"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface TabMenuRootProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
  jenis?: "jual" | "harga" | "hutang" | "laporan";
  aktif?: boolean;
  className?: string;
}

const TabMenuRoot = React.forwardRef<HTMLDivElement, TabMenuRootProps>(
  function TabMenuRoot(
    {
      label,
      jenis = "jual",
      aktif = false,
      className,
      ...otherProps
    }: TabMenuRootProps,
    ref,
  ) {
    return (
      <div
        className={SubframeUtils.twClassNames(
          "group/dfd23d3e flex cursor-pointer flex-col items-center justify-center gap-1 rounded-sedang h-full grow shrink-0 basis-0 transition-all duration-150 ease-out active:bg-utama-muda active:scale-95",
          { "h-full w-full bg-utama active:bg-utama-tekan": aktif },
          className,
        )}
        ref={ref}
        {...otherProps}
      >
        <svg
          className={SubframeUtils.twClassNames(
            "font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks-kedua h-7 w-7",
            {
              "text-kartu": aktif,
              hidden:
                jenis === "laporan" || jenis === "hutang" || jenis === "harga",
            },
          )}
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="m15 11-1 9m5-9-4-7M2 11h20M3.5 11l1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4M4.5 15.5h15M5 11l4-7m0 7 1 9"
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
            "hidden font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks-kedua h-7 w-7",
            { "text-kartu": aktif, block: jenis === "harga" },
          )}
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42zM7.5 7.5h.01"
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
            "hidden font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks-kedua h-7 w-7",
            { "text-kartu": aktif, block: jenis === "hutang" },
          )}
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4M2 6h4m-4 4h4m-4 4h4m-4 4h4M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"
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
            "hidden font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks-kedua h-7 w-7",
            { "text-kartu": aktif, block: jenis === "laporan" },
          )}
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M3 3v16a2 2 0 0 0 2 2h16m-3-4V9m-5 8V5M8 17v-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="1"
          />
        </svg>
        {label ? (
          <span
            className={SubframeUtils.twClassNames(
              "text-label font-label text-teks-kedua",
              { "text-kartu": aktif },
            )}
          >
            {label}
          </span>
        ) : null}
      </div>
    );
  },
);

export const TabMenu = TabMenuRoot;
