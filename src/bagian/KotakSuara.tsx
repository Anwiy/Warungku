import { TombolKecil } from "@/ui/components/TombolKecil";
import { Ikon } from "./Ikon";
import type { Bacakan } from "./useBacakan";

/** Tombol Bacakan yang berubah menjadi Berhenti. */
export function TombolBacakan({ suara, label = "Bacakan" }: { suara: Bacakan; label?: string }) {
  return suara.aktif ? (
    <TombolKecil label="Berhenti" ikon="berhenti" nyala onClick={suara.berhenti} />
  ) : (
    <TombolKecil label={label} ikon="suara" onClick={suara.mulai} />
  );
}

/** Kalimat yang sedang dibacakan. Pasang lewat `suara` di Layar. */
export function KotakSuara({ suara }: { suara: Bacakan }) {
  if (!suara.aktif) return null;
  return (
    <div
      role="status"
      className="flex w-full flex-none animate-muncul items-center gap-3 bg-utama-redup px-tepi py-4 text-isi-tebal text-teks pendek:py-3"
    >
      <Ikon nama="suara" className="h-7 w-7 text-utama-teks" />
      <span className="grow basis-0">{suara.kalimat}</span>
    </div>
  );
}
