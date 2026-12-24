import clsx, { type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Joins class names; a later class wins over an earlier conflicting one.
 * The custom text sizes and corners must be listed here. Without this,
 * tailwind-merge mistakes `text-label` for a color and drops it next to `text-utama`.
 */
const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["angka-besar", "angka-sedang", "judul", "harga", "isi-tebal", "isi", "label"],
      font: ["angka-besar", "angka-sedang", "judul", "harga", "isi-tebal", "isi", "label"],
      radius: ["kecil", "sedang", "besar"],
    },
  },
});

export function twClassNames(...inputs: ClassValue[]): string {
  return merge(clsx(inputs));
}
