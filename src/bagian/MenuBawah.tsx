import { Link } from "react-router";
import { flags } from "@/flags";
import { twClassNames } from "@/ui/utils";
import { Ikon } from "./Ikon";

const MENU = [
  { jenis: "jual", label: "Jual", ke: "/" },
  { jenis: "harga", label: "Harga", ke: "/harga" },
  { jenis: "hutang", label: "Hutang", ke: "/hutang" },
  { jenis: "laporan", label: "Laporan", ke: "/laporan" },
  { jenis: "setelan", label: "Setelan", ke: "/setelan" },
] as const;

/** Lebar tiap tab sama dan urutannya tetap. Yang aktif menyala seperti pilihan lain di aplikasi ini. */
export function MenuBawah({ aktif }: { aktif: (typeof MENU)[number]["jenis"] }) {
  return (
    <nav
      aria-label="Menu utama"
      className="relative z-10 flex w-full flex-none border-t border-garis bg-menu px-2 pt-1.5 pb-[max(8px,var(--aman-bawah))] pendek:pt-1 pendek:pb-[max(4px,var(--aman-bawah))]"
    >
      {MENU.filter((m) => m.jenis !== "laporan" || flags.laporan).map((m) => {
        const dibuka = m.jenis === aktif;
        return (
          <Link
            key={m.jenis}
            to={m.ke}
            aria-current={dibuka ? "page" : undefined}
            className={twClassNames(
              "tekan group flex min-h-16 min-w-0 grow basis-0 flex-col items-center justify-center gap-1 rounded-kecil text-[clamp(16px,var(--text-label),4.6vw)] leading-5 font-medium text-teks-kedua",
              dibuka && "font-semibold text-teks",
            )}
          >
            <span
              className={twClassNames(
                "flex h-8 w-16 items-center justify-center rounded-[10px] transition-colors duration-150 group-active:bg-angkat",
                dibuka && "bg-pilih text-di-pilih group-active:bg-pilih",
              )}
            >
              <Ikon nama={m.jenis} />
            </span>
            {m.label}
          </Link>
        );
      })}
    </nav>
  );
}
