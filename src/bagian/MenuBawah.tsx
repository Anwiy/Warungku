import { useNavigate } from "react-router";
import { flags } from "@/flags";
import { TabMenu } from "@/ui/components/TabMenu";

const MENU = [
  { jenis: "jual", label: "Jual", ke: "/" },
  { jenis: "harga", label: "Harga", ke: "/harga" },
  { jenis: "hutang", label: "Hutang", ke: "/hutang" },
  { jenis: "laporan", label: "Laporan", ke: "/laporan" },
] as const;

export function MenuBawah({ aktif }: { aktif: (typeof MENU)[number]["jenis"] }) {
  const pindah = useNavigate();
  return (
    <nav
      aria-label="Menu utama"
      className="flex w-full flex-none items-stretch gap-1 border-t border-solid border-garis bg-kartu px-2 pt-2 pb-[max(16px,var(--aman-bawah))] pendek:pb-[max(8px,var(--aman-bawah))]"
    >
      {MENU.filter((m) => m.jenis !== "laporan" || flags.laporan).map((m) => (
        <TabMenu
          key={m.jenis}
          className="h-[67px]"
          label={m.label}
          jenis={m.jenis}
          aktif={m.jenis === aktif}
          onClick={() => void pindah(m.ke)}
        />
      ))}
    </nav>
  );
}
