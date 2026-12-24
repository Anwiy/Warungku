import React from "react";

type AtributDiv = React.HTMLAttributes<HTMLDivElement>;

/**
 * Komponen rancangan berupa <div> yang bisa ditekan. Pembungkus ini membuatnya
 * tombol sungguhan untuk papan ketik dan pembaca layar, tanpa mengubah tampilannya.
 */
export function jadikanTombol<P extends AtributDiv>(
  Komponen: React.ComponentType<P & React.RefAttributes<HTMLDivElement>>,
  atribut?: (props: P) => AtributDiv,
) {
  return function TombolDiv(props: P & React.RefAttributes<HTMLDivElement>) {
    return (
      <Komponen
        role="button"
        tabIndex={0}
        {...atribut?.(props)}
        {...props}
        onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
          props.onKeyDown?.(e);
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          if (!e.repeat) e.currentTarget.click();
        }}
      />
    );
  };
}
