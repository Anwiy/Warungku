import { cocokCari, labelSatuan, namaSama } from "./format";
import { satuanLisan, terbilang } from "./terbilang";
import type { Barang } from "./tipe";

/**
 * Milestone 1: hanya mengerti tiga contoh di layar 20. AI yang sebenarnya
 * datang di milestone 3 dan menghasilkan Permintaan dengan bentuk yang sama.
 */
export type Permintaan =
  | { alat: "tambah_barang"; nama: string; harga: number; satuan: string }
  | { alat: "ubah_harga"; cari: string; jumlah: number; satuan: string; hargaBaru: number }
  | { alat: "hapus_barang"; cari: string };

export type Usulan =
  | { jenis: "tambah"; nama: string; satuan: string; harga: number }
  | { jenis: "ubah"; barangId: string; satuanId: string; sebutan: string; lama: number; baru: number }
  | { jenis: "hapus"; barangId: string };

export const CONTOH = ["Tambah kopi sachet Rp2.000", "Telur 1 kg jadi Rp29.000", "Hapus gula pasir"] as const;
export const CONTOH_SUARA = "Telur satu kilo jadi dua puluh sembilan ribu";

const tambahKopi: Permintaan = { alat: "tambah_barang", nama: "Kopi sachet", harga: 2000, satuan: "bungkus" };
const ubahTelur: Permintaan = { alat: "ubah_harga", cari: "Telur", jumlah: 1, satuan: "kg", hargaBaru: 29000 };
const hapusGula: Permintaan = { alat: "hapus_barang", cari: "Gula pasir" };

const rapikan = (teks: string) => teks.toLowerCase().replace(/rp|[.,!?]/g, "").replace(/\s+/g, " ").trim();

const DIKENAL = new Map<string, Permintaan>([
  [rapikan(CONTOH[0]), tambahKopi],
  [rapikan(CONTOH[1]), ubahTelur],
  [rapikan(CONTOH_SUARA), ubahTelur],
  [rapikan(CONTOH[2]), hapusGula],
]);

export function pahami(kalimat: string): Permintaan | null {
  return DIKENAL.get(rapikan(kalimat)) ?? null;
}

export type Hasil = { usulan: Usulan } | { pesan: string };

const hargaSah = (n: number) => Number.isSafeInteger(n) && n > 0;

/** Aplikasi yang memeriksa, bukan AI: barang ada, satuan ada, harga masuk akal. */
export function periksa(minta: Permintaan, daftar: Barang[]): Hasil {
  const ada = daftar.filter((b) => !b.dihapus);

  if (minta.alat === "tambah_barang") {
    if (!minta.nama.trim() || !hargaSah(minta.harga)) return { pesan: "Nama atau harganya belum jelas. Coba lagi." };
    if (ada.some((b) => namaSama(b.nama, minta.nama))) return { pesan: `${minta.nama} sudah ada di daftar harga.` };
    return { usulan: { jenis: "tambah", nama: minta.nama, satuan: minta.satuan, harga: minta.harga } };
  }

  const persis = ada.filter((b) => namaSama(b.nama, minta.cari));
  const cocok = persis.length ? persis : ada.filter((b) => cocokCari(b.nama, minta.cari));
  const barang = cocok[0];
  if (!barang) return { pesan: `${minta.cari} tidak ada di daftar harga.` };
  if (cocok.length > 1) {
    return { pesan: `Barang yang mana? Ada ${cocok.map((b) => b.nama).join(", ")}.` };
  }
  if (minta.alat === "hapus_barang") return { usulan: { jenis: "hapus", barangId: barang.id } };

  const satuan = barang.satuan.find((s) => s.jumlah === minta.jumlah && s.nama === minta.satuan);
  if (!satuan) {
    return { pesan: `${barang.nama} tidak punya harga untuk ${labelSatuan({ jumlah: minta.jumlah, nama: minta.satuan })}.` };
  }
  if (!hargaSah(minta.hargaBaru)) return { pesan: "Harganya belum jelas. Coba lagi." };
  if (satuan.harga === minta.hargaBaru) {
    return { pesan: `Harga ${barang.nama} ${labelSatuan(satuan)} memang sudah segitu.` };
  }
  return {
    usulan: {
      jenis: "ubah", barangId: barang.id, satuanId: satuan.id, sebutan: minta.cari,
      lama: satuan.harga, baru: minta.hargaBaru,
    },
  };
}

export function kalimatIzin(u: Usulan, barang: Barang | undefined): string {
  if (u.jenis === "tambah") {
    return `Tambah ${u.nama}, ${terbilang(u.harga)} rupiah per ${u.satuan}. Boleh?`;
  }
  if (u.jenis === "hapus") return `Hapus ${barang?.nama} dari daftar harga. Boleh?`;
  const satuan = barang?.satuan.find((s) => s.id === u.satuanId);
  return `${u.sebutan}${satuan ? ` ${satuanLisan(satuan)}` : ""} jadi ${terbilang(u.baru)} rupiah. Boleh?`;
}

export function kalimatSudah(u: Usulan, barang: Barang | undefined): string {
  if (u.jenis === "tambah") return `${u.nama} sudah ditambahkan, ${terbilang(u.harga)} rupiah per ${u.satuan}.`;
  if (u.jenis === "hapus") return `${barang?.nama} sudah dihapus.`;
  const satuan = barang?.satuan.find((s) => s.id === u.satuanId);
  return `${u.sebutan}${satuan ? ` ${satuanLisan(satuan)}` : ""} sekarang ${terbilang(u.baru)} rupiah.`;
}
