/** Uang selalu rupiah bulat. Jumlah boleh pecahan (0.5 kg). Waktu selalu ISO (UTC). */

export interface Satuan {
  id: string;
  /** Isi satu satuan: 0.5 untuk "½ kg", 1 untuk "1 butir". */
  jumlah: number;
  /** "kg", "bungkus", "butir", ... */
  nama: string;
  harga: number;
}

export interface Barang {
  id: string;
  nama: string;
  satuan: Satuan[];
  /** Satuan yang tampil di daftar, dan satuan untuk menghitung stok. */
  satuanUtama: string;
  /** null = stok tidak dicatat. */
  stok: number | null;
  stokMinimum: number;
  hargaDiubah: string;
  dihapus: boolean;
}

/** Nama, satuan, dan harga disalin saat barang diambil, jadi tidak ikut berubah. */
export interface BarisBelanja {
  barangId: string;
  nama: string;
  jumlah: number;
  satuan: string;
  harga: number;
  banyak: number;
}

export interface BarisKeranjang extends BarisBelanja {
  id: string;
  /** Tulis satuannya di belakang nama, mis. "Telur ayam ½ kg". */
  tampilSatuan: boolean;
}

export type CaraTerima = "cash" | "qris";
export type CaraJual = CaraTerima | "hutang";

export interface Penjualan {
  id: string;
  waktu: string;
  baris: BarisBelanja[];
  total: number;
  cara: CaraJual;
  uang: number | null;
  kembalian: number;
  pelangganId: string | null;
  dibatalkan: string | null;
}

export interface Pelanggan {
  id: string;
  nama: string;
  wa: string;
}

/** Pembayaran hutang. Ini bukan penjualan baru. */
export interface Bayaran {
  id: string;
  pelangganId: string;
  waktu: string;
  jumlah: number;
  cara: CaraTerima;
}

export interface PerubahanHarga {
  barangId: string;
  satuanId: string;
  lama: number | null;
  baru: number;
  waktu: string;
  oleh: string;
}

/** Angka dari sebelum aplikasi dipakai (data contoh). */
export interface DataAwal {
  /** "2026-12" -> total penjualan */
  bulan: Record<string, number>;
  laku: { bulan: string; barangId: string; nama: string; satuan: string; jumlah: number }[];
  kaliDibeli: Record<string, number>;
}

export interface Data {
  versi: 1;
  barang: Barang[];
  keranjang: BarisKeranjang[];
  penjualan: Penjualan[];
  pelanggan: Pelanggan[];
  bayaran: Bayaran[];
  riwayatHarga: PerubahanHarga[];
  awal: DataAwal;
}
