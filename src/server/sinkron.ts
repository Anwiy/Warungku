import { GalatServer, type Api, type Perubahan } from "./api";
import type { Antrean, Kiriman } from "./antrean";

export interface StatusSinkron {
  daring: boolean;
  menunggu: Kiriman[];
  ditolak: Kiriman[];
}

interface Pilihan {
  api: Pick<Api, "ambilData" | "catatPenjualan" | "batalkanPenjualan" | "catatBayarHutang">;
  antrean: Antrean;
  /** Batas waktu pengambilan terakhir, atau null kalau belum pernah. */
  sejak: () => string | null;
  saatData: (baru: Perubahan) => void;
  saatStatus: (status: StatusSinkron) => void;
  saatKeluar: (pesan: string) => void;
}

/**
 * Mengirim antrean sesuai urutan, lalu mengambil yang berubah. Hanya satu yang berjalan;
 * permintaan yang datang di tengah jalan membuatnya berjalan sekali lagi.
 */
export function buatSinkron({ api, antrean, sejak, saatData, saatStatus, saatKeluar }: Pilihan) {
  let berjalan: Promise<void> | null = null;
  let ulangi = false;
  let daring = true;
  let berhenti = false;

  const kabari = () => {
    const semua = antrean.semua();
    saatStatus({ daring, menunggu: semua.filter((k) => !k.ditolak), ditolak: semua.filter((k) => k.ditolak) });
  };

  const kirim = (k: Kiriman) =>
    k.jenis === "jual" ? api.catatPenjualan(k.penjualan)
    : k.jenis === "batal" ? api.batalkanPenjualan(k.id, k.waktu)
    : api.catatBayarHutang(k.bayaran);

  async function sekali() {
    for (const k of antrean.semua()) {
      if (k.ditolak) continue;
      try {
        await kirim(k);
        antrean.selesai(k);
      } catch (salah) {
        // Yang ditolak disisihkan supaya tidak menahan catatan lain.
        if (salah instanceof GalatServer && salah.jenis === "ditolak") antrean.tolak(k, salah.message);
        else throw salah;
      }
    }
    const baru = await api.ambilData(sejak());
    if (!berhenti) saatData(baru);
  }

  async function putar() {
    do {
      ulangi = false;
      try {
        await sekali();
        daring = true;
      } catch (salah) {
        if (berhenti) return;
        if (salah instanceof GalatServer && salah.jenis === "keluar") {
          berhenti = true;
          saatKeluar(salah.message);
          return;
        }
        if (!(salah instanceof GalatServer)) console.error("Sinkron gagal", salah);
        daring = false;
      }
      if (!berhenti) kabari();
    } while (ulangi && daring && !berhenti);
  }

  return {
    kabari,
    jalankan(): Promise<void> {
      if (berhenti) return Promise.resolve();
      if (berjalan) {
        ulangi = true;
        return berjalan;
      }
      berjalan = putar().finally(() => (berjalan = null));
      return berjalan;
    },
    /** HP memberi tahu sinyalnya hilang. */
    putus() {
      daring = false;
      if (!berhenti) kabari();
    },
    tutup: () => void (berhenti = true),
  };
}
