"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface TombolKecilRootProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
  jenis?: "suara" | "berhenti" | "asisten" | "urungkan";
  className?: string;
}

const TombolKecilRoot = React.forwardRef<HTMLDivElement, TombolKecilRootProps>(
  function TombolKecilRoot(
    { label, jenis = "suara", className, ...otherProps }: TombolKecilRootProps,
    ref,
  ) {
    return (
      <div
        className={SubframeUtils.twClassNames(
          "group/671e9262 flex cursor-pointer items-center justify-center gap-2 rounded-sedang border-2 border-solid border-utama bg-kartu px-3 h-12 flex-none transition-all duration-150 ease-out active:bg-utama-muda active:scale-95",
          { "h-12 bg-utama active:bg-utama-tekan": jenis === "berhenti" },
          className,
        )}
        ref={ref}
        {...otherProps}
      >
        <svg
          className={SubframeUtils.twClassNames(
            "font-['Figtree'] text-[14px] font-[400] leading-[20px] text-utama h-6 w-6 flex-none",
            {
              hidden:
                jenis === "urungkan" ||
                jenis === "asisten" ||
                jenis === "berhenti",
            },
          )}
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M11 5 6 9H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3l5 4zm4.5 3.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"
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
            "hidden font-['Figtree'] text-[14px] font-[400] leading-[20px] text-kartu h-6 w-6 flex-none",
            { block: jenis === "berhenti" },
          )}
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M8 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2"
            fill="currentColor"
            fillOpacity="1"
          />
        </svg>
        <svg
          className={SubframeUtils.twClassNames(
            "hidden font-['Figtree'] text-[14px] font-[400] leading-[20px] text-utama h-6 w-6 flex-none",
            { block: jenis === "asisten" },
          )}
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
        <svg
          className={SubframeUtils.twClassNames(
            "hidden font-['Figtree'] text-[14px] font-[400] leading-[20px] text-utama h-6 w-6 flex-none",
            { block: jenis === "urungkan" },
          )}
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
        >
          <path
            d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"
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
              "whitespace-nowrap text-label font-label text-utama",
              { "text-kartu": jenis === "berhenti" },
            )}
          >
            {label}
          </span>
        ) : null}
      </div>
    );
  },
);

export const TombolKecil = TombolKecilRoot;
