import type { Barang, BarisBelanja, BarisKeranjang, Satuan } from "./tipe";

export function satuanUtama(barang: Barang): Satuan {
  return barang.satuan.find((s) => s.id === barang.satuanUtama) ?? barang.satuan[0]!;
}

/**
 * Harga satu satuan. Kalau isinya tidak ada di daftar (berat diketik sendiri),
 * dihitung dari harga satu satuan penuh.
 */
export function hargaUntuk(barang: Barang, jumlah: number, satuan: string): number | null {
  const sama = barang.satuan.filter((s) => s.nama === satuan);
  const pas = sama.find((s) => s.jumlah === jumlah);
  if (pas) return pas.harga;
  const satu = sama.find((s) => s.jumlah === 1);
  return satu ? Math.round(satu.harga * jumlah) : null;
}

export function tambah(
  keranjang: BarisKeranjang[],
  barang: Barang,
  jumlah: number,
  satuan: string,
  banyak = 1,
): BarisKeranjang[] {
  const harga = hargaUntuk(barang, jumlah, satuan);
  if (harga === null) return keranjang;
  const id = `${barang.id}|${jumlah}|${satuan}`;
  if (keranjang.some((b) => b.id === id)) {
    return keranjang.map((b) => (b.id === id ? { ...b, banyak: b.banyak + banyak } : b));
  }
  return [
    ...keranjang,
    {
      id, barangId: barang.id, nama: barang.nama, jumlah, satuan, harga, banyak,
      tampilSatuan: barang.satuan.length > 1 || jumlah !== 1,
    },
  ];
}

export function ubahBanyak(keranjang: BarisKeranjang[], id: string, banyak: number): BarisKeranjang[] {
  if (banyak < 1) return keranjang;
  return keranjang.map((b) => (b.id === id ? { ...b, banyak } : b));
}

export function hapus(keranjang: BarisKeranjang[], id: string): BarisKeranjang[] {
  return keranjang.filter((b) => b.id !== id);
}

export const subtotal = (b: BarisBelanja) => b.harga * b.banyak;
export const total = (baris: BarisBelanja[]) => baris.reduce((n, b) => n + subtotal(b), 0);

export interface HargaBerubah {
  baris: BarisKeranjang;
  baru: number;
}

/** Barang di keranjang yang harganya sudah berbeda dari daftar harga. */
export function hargaBerubah(keranjang: BarisKeranjang[], barang: Barang[]): HargaBerubah[] {
  return keranjang.flatMap((baris) => {
    const b = barang.find((x) => x.id === baris.barangId && !x.dihapus);
    const baru = b ? hargaUntuk(b, baris.jumlah, baris.satuan) : null;
    return baru !== null && baru !== baris.harga ? [{ baris, baru }] : [];
  });
}

export function pakaiHargaBaru(keranjang: BarisKeranjang[], barang: Barang[]): BarisKeranjang[] {
  const baru = new Map(hargaBerubah(keranjang, barang).map((h) => [h.baris.id, h.baru]));
  return keranjang.map((b) => ({ ...b, harga: baru.get(b.id) ?? b.harga }));
}
