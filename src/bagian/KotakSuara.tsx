import { TombolKecil } from "@/ui/components/TombolKecil";
import { Ikon } from "./Ikon";
import type { Bacakan } from "./useBacakan";

/** Tombol Bacakan yang berubah menjadi Berhenti. */
export function TombolBacakan({ suara, label = "Bacakan" }: { suara: Bacakan; label?: string }) {
  return suara.aktif ? (
    <TombolKecil label="Berhenti" jenis="berhenti" onClick={suara.berhenti} />
  ) : (
    <TombolKecil label={label} jenis="suara" onClick={suara.mulai} />
  );
}

/** Kalimat yang sedang dibacakan. Pasang lewat `suara` di Layar. */
export function KotakSuara({ suara }: { suara: Bacakan }) {
  if (!suara.aktif) return null;
  return (
    <div role="status" className="flex w-full flex-none items-center gap-3 bg-teks px-5 py-4 pendek:py-3">
      <Ikon nama="suara" className="h-7 w-7 text-kartu" />
      <span className="grow basis-0 text-isi-tebal font-isi-tebal text-kartu">{suara.kalimat}</span>
    </div>
  );
}
