import { useRef } from "react";
import { Ikon } from "./Ikon";

interface KolomCariProps {
  petunjuk: string;
  nilai: string;
  onUbah: (nilai: string) => void;
}

export function KolomCari({ petunjuk, nilai, onUbah }: KolomCariProps) {
  const kolom = useRef<HTMLInputElement>(null);
  return (
    <label className="flex h-16 w-full flex-none cursor-text items-center gap-3 rounded-besar border-2 border-solid border-teks-kedua bg-kartu px-4 focus-within:border-utama">
      <Ikon nama="cari" className="h-7 w-7 text-teks" />
      <input
        ref={kolom}
        className="grow basis-0 self-stretch text-isi-tebal font-isi-tebal text-teks outline-none placeholder:text-teks-kedua placeholder:opacity-100"
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        aria-label={petunjuk}
        placeholder={petunjuk}
        value={nilai}
        onChange={(e) => onUbah(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
      {nilai ? (
        <button
          type="button"
          className="-mr-2 h-12 flex-none cursor-pointer rounded-kecil px-2 text-label font-label text-teks active:bg-utama-muda"
          onClick={() => {
            onUbah("");
            kolom.current?.focus();
          }}
        >
          Hapus
        </button>
      ) : null}
    </label>
  );
}
