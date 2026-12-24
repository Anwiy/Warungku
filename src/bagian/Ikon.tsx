import { twClassNames } from "@/ui/utils";

const JALUR = {
  cari: "M11 3a8 8 0 1 0 0 16 8 8 0 1 0 0-16m10 18-4.3-4.3",
  hapus: "M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2m-6 5v6m4-6v6",
  orang: "M12 3a5 5 0 1 0 0 10 5 5 0 1 0 0-10m8 18a8 8 0 0 0-16 0",
  centang: "M20 6 9 17l-5-5",
  ubah: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4",
  suara: "M11 5 6 9H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3l5 4zm4.5 3.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13",
  mikrofon: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3m7 8v2a7 7 0 0 1-14 0v-2m7 9v3",
};

/** Ukuran dan warna lewat className, mis. "h-7 w-7 text-teks". */
export function Ikon({ nama, className }: { nama: keyof typeof JALUR; className?: string }) {
  return (
    <svg className={twClassNames("flex-none", className)} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={JALUR[nama]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
