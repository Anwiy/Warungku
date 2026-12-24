"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface CaraBayarRootProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
  jenis?: "cash" | "qris" | "hutang";
  keadaan?: "biasa" | "dipilih" | "dipilih-hutang";
  className?: string;
}

const CaraBayarRoot = React.forwardRef<HTMLDivElement, CaraBayarRootProps>(
  function CaraBayarRoot(
    {
      label,
      jenis = "cash",
      keadaan = "biasa",
      className,
      ...otherProps
    }: CaraBayarRootProps,
    ref,
  ) {
    return (
      <div
        className={SubframeUtils.twClassNames(
          "group/7cc339ba flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-besar border border-solid border-garis bg-kartu h-[92px] grow shrink-0 basis-0 transition-all duration-150 ease-out active:bg-utama-muda active:scale-95",
          {
            "h-[92px] w-full border border-solid border-hutang bg-hutang active:bg-hutang-tekan":
              keadaan === "dipilih-hutang",
            "h-[92px] w-full border border-solid border-utama bg-utama active:bg-utama-tekan":
              keadaan === "dipilih",
          },
          className,
        )}
        ref={ref}
        {...otherProps}
      >
        <svg
          className={SubframeUtils.twClassNames(
            "font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks h-8 w-8",
            {
              "text-kartu":
                keadaan === "dipilih-hutang" || keadaan === "dipilih",
              hidden: jenis === "hutang" || jenis === "qris",
            },
          )}
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2m8 4a2 2 0 1 0 0 4 2 2 0 1 0 0-4m-6 2h.01M18 12h.01"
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
            "hidden font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks h-8 w-8",
            {
              "text-kartu":
                keadaan === "dipilih-hutang" || keadaan === "dipilih",
              block: jenis === "qris",
            },
          )}
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M4 3h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1m13 0h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M4 16h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1m17 0h-3a2 2 0 0 0-2 2v3m5 0v.01M12 7v3a2 2 0 0 1-2 2H7m-4 0h.01M12 3h.01M12 16v.01M16 12h1m4 0v.01M12 21v-1"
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
            "hidden font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks h-8 w-8",
            {
              "text-kartu":
                keadaan === "dipilih-hutang" || keadaan === "dipilih",
              block: jenis === "hutang",
            },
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
        {label ? (
          <span
            className={SubframeUtils.twClassNames(
              "text-isi-tebal font-isi-tebal text-teks",
              {
                "text-kartu":
                  keadaan === "dipilih-hutang" || keadaan === "dipilih",
              },
            )}
          >
            {label}
          </span>
        ) : null}
      </div>
    );
  },
);

export const CaraBayar = CaraBayarRoot;
