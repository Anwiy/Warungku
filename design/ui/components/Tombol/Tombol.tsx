"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface TombolRootProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  disabled?: boolean;
  children?: React.ReactNode;
  tipe?: "utama" | "kedua" | "hutang" | "bahaya";
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

const TombolRoot = React.forwardRef<HTMLButtonElement, TombolRootProps>(
  function TombolRoot(
    {
      disabled = false,
      children,
      tipe = "utama",
      className,
      type = "button",
      ...otherProps
    }: TombolRootProps,
    ref,
  ) {
    return (
      <button
        className={SubframeUtils.twClassNames(
          "group/f203ab42 flex cursor-pointer items-center justify-center gap-2 rounded-besar border-none bg-utama px-4 text-left h-16 w-full flex-none transition-all duration-150 ease-out active:bg-utama-tekan active:scale-95 disabled:h-16 disabled:w-full disabled:cursor-default disabled:opacity-50",
          {
            "h-16 w-full bg-habis active:bg-habis-tekan": tipe === "bahaya",
            "h-16 w-full bg-hutang active:bg-hutang-tekan": tipe === "hutang",
            "h-16 w-full border-2 border-solid border-utama bg-kartu active:bg-utama-muda":
              tipe === "kedua",
          },
          className,
        )}
        ref={ref}
        type={type}
        disabled={disabled}
        {...otherProps}
      >
        {children ? (
          <span
            className={SubframeUtils.twClassNames(
              "whitespace-nowrap text-isi-tebal font-isi-tebal text-kartu",
              { "text-utama": tipe === "kedua" },
            )}
          >
            {children}
          </span>
        ) : null}
      </button>
    );
  },
);

export const Tombol = TombolRoot;
