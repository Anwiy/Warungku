import type { Data } from "@/logika/tipe";

/** Data contoh. Data warung asli punya kunci sendiri, lihat simpanServer. */
const KUNCI = "warung-data";

type Gudang = Pick<Storage, "getItem" | "setItem">;

export function muat(gudang: Gudang): Data | null {
  try {
    const teks = gudang.getItem(KUNCI);
    if (!teks) return null;
    const data = JSON.parse(teks) as Data;
    if (data?.versi === 1 && Array.isArray(data.barang) && Array.isArray(data.penjualan)) return data;
    gudang.setItem(`${KUNCI}-rusak`, teks); // jangan hilang diam-diam
  } catch (salah) {
    console.error("Data di HP tidak bisa dibaca", salah);
  }
  return null;
}

/** false = tidak tersimpan (memori penuh atau diblokir). */
export function simpan(gudang: Gudang, data: Data): boolean {
  try {
    gudang.setItem(KUNCI, JSON.stringify(data));
    return true;
  } catch (salah) {
    console.error("Data tidak bisa disimpan di HP", salah);
    return false;
  }
}

export interface SimpananServer {
  data: Data;
  /** Untuk meminta hanya yang berubah sejak pengambilan terakhir. */
  sejak: string | null;
  /** Kapan harga terakhir diperbarui, menurut jam HP. */
  diperbarui: string | null;
}

const kunciServer = (warungId: string) => `warung-server-${warungId}`;

export function muatServer(gudang: Gudang, warungId: string): SimpananServer | null {
  try {
    const isi = JSON.parse(gudang.getItem(kunciServer(warungId)) ?? "null") as SimpananServer | null;
    return isi?.data?.versi === 1 ? isi : null;
  } catch {
    return null; // Diambil lagi dari server; yang belum terkirim ada di antrean.
  }
}

export function simpanServer(gudang: Gudang, warungId: string, isi: SimpananServer) {
  try {
    gudang.setItem(kunciServer(warungId), JSON.stringify(isi));
  } catch (salah) {
    console.error("Salinan data tidak bisa disimpan di HP", salah);
  }
}

export function lupakanServer(gudang: Pick<Storage, "removeItem">, warungId: string) {
  gudang.removeItem(kunciServer(warungId));
}

/** Seperti crypto.randomUUID, tapi juga jalan lewat http di Wi-Fi rumah. */
export function buatId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
