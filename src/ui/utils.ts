import clsx, { type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Menggabungkan nama class; yang belakangan menang. Ukuran tulisan dan sudut buatan sendiri
 * harus didaftarkan di sini, kalau tidak `text-label` dikira warna lalu terbuang di samping `text-utama-teks`.
 */
const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "judul", "isi-tebal", "isi", "label",
        "angka-raksasa", "angka-besar", "angka-total", "angka-harga", "angka-baris", "angka-kecil",
      ],
      font: ["angka"],
      radius: ["uang", "kecil", "sedang", "besar"],
      spacing: ["tepi"],
    },
  },
});

export function twClassNames(...inputs: ClassValue[]): string {
  return merge(clsx(inputs));
}
