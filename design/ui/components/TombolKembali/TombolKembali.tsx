"use client";

import React from "react";
import * as SubframeUtils from "../../utils";

export interface TombolKembaliRootProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const TombolKembaliRoot = React.forwardRef<
  HTMLDivElement,
  TombolKembaliRootProps
>(function TombolKembaliRoot(
  { className, ...otherProps }: TombolKembaliRootProps,
  ref,
) {
  return (
    <div
      className={SubframeUtils.twClassNames(
        "group/e7de6b02 flex cursor-pointer items-center justify-center rounded-[9999px] border border-solid border-garis bg-kartu h-[52px] w-[52px] flex-none transition-all duration-150 ease-out active:bg-utama-muda active:scale-90",
        className,
      )}
      ref={ref}
      {...otherProps}
    >
      <svg
        className="font-['Figtree'] text-[14px] font-[400] leading-[20px] text-teks h-7 w-7"
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
      >
        <path
          d="m12 19-7-7 7-7m7 7H5"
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

export const TombolKembali = TombolKembaliRoot;
