"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface PilihanRootProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
  dipilih?: boolean;
  className?: string;
}

const PilihanRoot = React.forwardRef<HTMLDivElement, PilihanRootProps>(
  function PilihanRoot(
    { label, dipilih = false, className, ...otherProps }: PilihanRootProps,
    ref,
  ) {
    return (
      <div
        className={SubframeUtils.twClassNames(
          "group/3f1f709d flex cursor-pointer items-center justify-center rounded-sedang border border-solid border-garis bg-kartu h-[60px] grow shrink-0 basis-0 transition-all duration-150 ease-out active:bg-utama-muda active:scale-95",
          {
            "h-[60px] w-full border-[3px] border-solid border-utama bg-utama-muda":
              dipilih,
          },
          className,
        )}
        ref={ref}
        {...otherProps}
      >
        {label ? (
          <span className="whitespace-nowrap text-isi-tebal font-isi-tebal text-teks">
            {label}
          </span>
        ) : null}
      </div>
    );
  },
);

export const Pilihan = PilihanRoot;
