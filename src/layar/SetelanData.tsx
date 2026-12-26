import { kalimatBelumTerkirim, useSekarang } from "@/bagian/PitaStatus";
import type { StatusServer } from "@/data/Toko";
import { waktuLalu } from "@/logika/format";

/** Seberapa baru harga di HP ini, dan apakah semua catatannya sudah sampai di server. */
export function SetelanData({ server: { diperbarui, menunggu, ditolak } }: { server: StatusServer }) {
  const sekarang = useSekarang(60_000);
  const beres = !menunggu.length && !ditolak.length;

  return (
    <div className="flex min-h-18 w-full flex-none flex-col justify-center gap-0.5 py-3 pl-9">
      {diperbarui ? (
        <p className="text-isi text-teks-kedua">Harga diperbarui {waktuLalu(diperbarui, sekarang)}</p>
      ) : null}
      {beres ? <p className="text-isi text-teks-kedua">Semua catatan sudah terkirim</p> : null}
      {menunggu.length ? <p className="text-isi text-sedikit-teks">{kalimatBelumTerkirim(menunggu)}</p> : null}
      {/* Alasannya ditulis di pita atas. */}
      {ditolak.length ? <p className="text-isi text-sedikit-teks">{ditolak.length} catatan ditolak server</p> : null}
    </div>
  );
}
