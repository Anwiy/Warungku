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
    <label className="flex min-h-15 w-full flex-none cursor-text items-center gap-3 rounded-sedang border-2 border-batas bg-menu px-4 transition-colors duration-150 focus-within:border-teks">
      <Ikon nama="cari" className="h-7 w-7 text-teks" />
      <input
        ref={kolom}
        className="grow basis-0 self-stretch text-isi-tebal text-teks outline-none placeholder:font-medium placeholder:text-teks-kedua placeholder:opacity-100"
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
          className="tekan -mr-2 min-h-12 flex-none rounded-kecil px-3 text-isi font-semibold text-teks active:bg-angkat"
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
