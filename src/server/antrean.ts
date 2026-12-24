import type { Bayaran } from "@/logika/tipe";
import type { KirimanPenjualan } from "./api";

export type IsiKiriman =
  | { jenis: "jual"; penjualan: KirimanPenjualan }
  | { jenis: "batal"; id: string; waktu: string }
  | { jenis: "bayar"; bayaran: Bayaran };

export type Kiriman = IsiKiriman & {
  nomor: number;
  warungId: string;
  /** Alasan server menolaknya. Tetap disimpan supaya tidak hilang diam-diam. */
  ditolak?: string;
};

const AWALAN = "warung-antre-";
type Gudang = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;

/**
 * Catatan yang belum sampai di server. Tiap catatan punya kuncinya sendiri, supaya
 * dua jendela aplikasi yang terbuka bersamaan tidak saling menghapus.
 */
export function buatAntrean(gudang: Gudang, warungId: string) {
  const kunci = (k: Kiriman) => `${AWALAN}${k.nomor.toString().padStart(16, "0")}-${idKiriman(k)}`;
  let terakhir = 0;

  function semua(): Kiriman[] {
    const hasil: Kiriman[] = [];
    for (let i = 0; i < gudang.length; i++) {
      const nama = gudang.key(i);
      if (!nama?.startsWith(AWALAN)) continue;
      try {
        const k = JSON.parse(gudang.getItem(nama) ?? "") as Kiriman;
        if (k.warungId === warungId) hasil.push(k);
      } catch (salah) {
        console.error("Catatan antrean rusak", nama, salah);
      }
    }
    return hasil.sort((a, b) => a.nomor - b.nomor);
  }

  return {
    semua,
    /** Melempar galat kalau memori HP penuh: penjualan tidak boleh hilang diam-diam. */
    tambah(isi: IsiKiriman) {
      // Selalu naik, walaupun jam HP dimundurkan: batal harus sesudah jual.
      terakhir = Math.max(Date.now(), terakhir + 1, (semua().at(-1)?.nomor ?? 0) + 1);
      const k = { ...isi, nomor: terakhir, warungId } as Kiriman;
      gudang.setItem(kunci(k), JSON.stringify(k));
    },
    selesai: (k: Kiriman) => gudang.removeItem(kunci(k)),
    tolak: (k: Kiriman, alasan: string) => gudang.setItem(kunci(k), JSON.stringify({ ...k, ditolak: alasan })),
  };
}

export const idKiriman = (k: IsiKiriman) =>
  k.jenis === "jual" ? k.penjualan.id : k.jenis === "bayar" ? k.bayaran.id : `batal-${k.id}`;

export type Antrean = ReturnType<typeof buatAntrean>;
