import { isAuthRetryableFetchError, type SupabaseClient } from "@supabase/supabase-js";
import type { LaporanBulanan } from "@/logika/laporan";
import type { Barang, Bayaran, Pelanggan, Penjualan, Satuan } from "@/logika/tipe";

/**
 * jaringan = tidak ada internet, coba lagi nanti
 * keluar   = HP ini tidak (lagi) tersambung ke warung
 * ditolak  = server menolak datanya, mengirim ulang tidak membantu
 */
export type JenisGalat = "jaringan" | "keluar" | "ditolak";

export class GalatServer extends Error {
  constructor(
    readonly jenis: JenisGalat,
    pesan: string,
  ) {
    super(pesan);
  }
}

export const PESAN_LURING = "Tidak ada internet. Coba lagi sebentar.";

export interface Sesi {
  warung: { id: string; nama: string };
  saya: { id: string; nama: string; peran: "pemilik" | "pembantu" };
}

export interface HpTersambung {
  id: string;
  nama: string;
  peran: "pemilik" | "pembantu";
  sejak: string;
}

/** Yang berubah sejak `ambilData` sebelumnya. Lihat ambil_data di supabase/migrations. */
export interface Perubahan {
  sampai: string;
  barang: Barang[];
  pelanggan: Pelanggan[];
  /** `dihapus` = dihapus pemilik, harus hilang juga dari HP ini. */
  penjualan: (Penjualan & { dihapus?: boolean })[];
  bayaran: Bayaran[];
  kaliDibeli: Record<string, number>;
}

export type KirimanPenjualan = Pick<Penjualan, "id" | "cara" | "uang" | "waktu" | "total" | "baris"> & {
  pelanggan: Pelanggan | null;
};

export function buatApi(klien: SupabaseClient) {
  async function panggil<T>(fungsi: string, isi: Record<string, unknown> = {}): Promise<T> {
    const { data: masuk, error: galatMasuk } = await klien.auth.getSession();
    if (galatMasuk && isAuthRetryableFetchError(galatMasuk)) throw new GalatServer("jaringan", PESAN_LURING);
    if (!masuk.session) throw new GalatServer("keluar", "Silakan masuk lagi.");

    const { data, error, status } = await klien.rpc(fungsi, isi);
    if (!error) return data as T;
    if (error.code === "WR001") throw new GalatServer("keluar", "HP ini sudah tidak tersambung.");
    if (error.code === "WR002" || error.code === "WR003") throw new GalatServer("ditolak", error.message);
    // Selain itu (tanpa sinyal, server sibuk, token baru diganti) boleh dicoba lagi.
    console.error(`${fungsi} gagal`, status, error);
    throw new GalatServer("jaringan", status === 0 ? PESAN_LURING : "Server sedang bermasalah. Coba lagi sebentar.");
  }

  return {
    siapaSaya: () => panggil<Sesi | null>("siapa_saya"),
    buatWarung: (nama: string) => panggil<Sesi>("buat_warung", { p_nama: nama }),
    buatUndangan: () => panggil<{ kode: string; sampai: string }>("buat_undangan"),
    pakaiUndangan: (kode: string, nama: string) =>
      panggil<Sesi | { salah: string }>("pakai_undangan", { p_kode: kode, p_nama: nama }),
    daftarHp: () => panggil<HpTersambung[]>("daftar_hp"),
    cabutHp: (id: string) => panggil<void>("cabut_anggota", { p_user_id: id }),

    simpanBarang: (id: string, nama: string, satuan: Satuan[], baru: boolean) =>
      panggil<void>("simpan_barang", { p_id: id, p_nama: nama, p_satuan: satuan, p_baru: baru }),
    hapusBarang: (id: string) => panggil<void>("hapus_barang", { p_id: id }),
    pulihkanBarang: (id: string) => panggil<void>("pulihkan_barang", { p_id: id }),

    catatPenjualan: (p: KirimanPenjualan) => panggil<void>("catat_penjualan", { p }),
    batalkanPenjualan: (id: string, waktu: string) =>
      panggil<void>("batalkan_penjualan", { p_id: id, p_waktu: waktu }),
    hapusPenjualan: (id: string) => panggil<void>("hapus_penjualan", { p_id: id }),
    catatBayarHutang: (p: Bayaran) => panggil<void>("catat_bayar_hutang", { p }),

    ambilData: (sejak: string | null) => panggil<Perubahan>("ambil_data", { p_sejak: sejak }),
    laporanBulanan: () => panggil<LaporanBulanan>("laporan_bulanan"),

    /** Dipanggil setiap ada yang berubah di warung, dan setiap kali tersambung lagi. */
    dengarkan: (warungId: string, saatBerubah: () => void) => {
      const saluran = klien
        .channel(`warung:${warungId}`, { config: { private: true } })
        .on("broadcast", { event: "berubah" }, saatBerubah);
      let ditutup = false;
      void klien.realtime.setAuth().then(() => {
        if (ditutup) return;
        saluran.subscribe((status) => {
          if (status === "SUBSCRIBED") saatBerubah();
        });
      });
      return () => {
        ditutup = true;
        void klien.removeChannel(saluran);
      };
    },
  };
}

export type Api = ReturnType<typeof buatApi>;
