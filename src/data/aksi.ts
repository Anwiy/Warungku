import { sisaHutang } from "@/logika/hutang";
import * as K from "@/logika/keranjang";
import { batalkan, hapusPenjualan, jual, type Pembayaran } from "@/logika/pembayaran";
import type { Barang, CaraTerima, Data, PerubahanHarga, Satuan } from "@/logika/tipe";
import type { IsiKiriman } from "@/server/antrean";
import { GalatServer, PESAN_LURING, type Api } from "@/server/api";
import { buatId } from "./simpanan";

/** Ke mana perubahan dikirim. Tanpa server (data contoh) semuanya hanya di HP. */
export interface Tujuan {
  /** Boleh tanpa internet. false = memori HP penuh, jangan dianggap tersimpan. */
  antre: (isi: IsiKiriman) => boolean;
  /** Harus ada internet: harga, barang, dan menghapus penjualan. */
  api: Pick<Api, "simpanBarang" | "hapusBarang" | "pulihkanBarang" | "hapusPenjualan"> | null;
  /** Dipanggil sesudah ada yang berubah di server. */
  segarkan: () => void;
}

/** null = berhasil. Selain itu kalimat untuk ditampilkan. */
export type HasilSimpan = Promise<string | null>;

export interface BarangBaruIsi {
  /** Dibuat sekali per layar, supaya menekan Simpan lagi sesudah sinyal putus tidak membuat dua barang. */
  id: string;
  satuanId: string;
  nama: string;
  satuan: string;
  harga: number;
}

/** Semua perubahan data lewat sini. `lihat` selalu memberi data terbaru, jadi tombol yang ditekan dua kali aman. */
export function buatAksi(lihat: () => Data, ganti: (data: Data) => void, tujuan: Tujuan) {
  const waktu = () => new Date().toISOString();
  const ubah = (sebagian: Partial<Data>) => ganti({ ...lihat(), ...sebagian });
  const ubahBarang = (id: string, isi: Partial<Barang>, riwayat: PerubahanHarga[] = []) =>
    ubah({
      barang: lihat().barang.map((b) => (b.id === id ? { ...b, ...isi } : b)),
      riwayatHarga: tujuan.api ? [] : [...lihat().riwayatHarga, ...riwayat], // Di server dicatat oleh database.
    });

  /** Server dulu, baru HP. Harga tidak pernah terlihat berubah sebelum benar-benar tersimpan. */
  async function lewatServer(kirim: (api: NonNullable<Tujuan["api"]>) => Promise<void>, diHp: () => void): HasilSimpan {
    if (tujuan.api) {
      try {
        await kirim(tujuan.api);
      } catch (salah) {
        tujuan.segarkan();
        return salah instanceof GalatServer ? salah.message : PESAN_LURING;
      }
    }
    diHp();
    tujuan.segarkan();
    return null;
  }

  async function simpanBarang(id: string, satuan: Satuan[], stok: number | null): HasilSimpan {
    const lama = lihat().barang.find((b) => b.id === id);
    if (!lama) return "Barang ini sudah tidak ada di daftar harga.";
    const hargaLama = (s: Satuan) => lama.satuan.find((x) => x.id === s.id)?.harga ?? null;
    const berubah = satuan.filter((s) => hargaLama(s) !== s.harga);
    const diHp = () =>
      ubahBarang(
        id,
        { satuan, stok, hargaDiubah: berubah.length ? waktu() : lama.hargaDiubah },
        berubah.map((s) => ({ barangId: id, satuanId: s.id, lama: hargaLama(s), baru: s.harga, waktu: waktu(), oleh: "Pemilik" })),
      );
    if (!berubah.length) {
      diHp();
      return null;
    }
    // Hanya yang berubah dikirim, supaya tidak menimpa harga yang baru diubah HP lain.
    return lewatServer((api) => api.simpanBarang(id, lama.nama, berubah, false), diHp);
  }

  return {
    tambahKeranjang: (barang: Barang, jumlah: number, satuan: string, banyak = 1) =>
      ubah({ keranjang: K.tambah(lihat().keranjang, barang, jumlah, satuan, banyak) }),
    ubahBanyak: (id: string, banyak: number) => ubah({ keranjang: K.ubahBanyak(lihat().keranjang, id, banyak) }),
    hapusBaris: (id: string) => ubah({ keranjang: K.hapus(lihat().keranjang, id) }),
    pakaiHargaBaru: () => ubah({ keranjang: K.pakaiHargaBaru(lihat().keranjang, lihat().barang) }),

    /** Nomor penjualan, atau null kalau tidak ada yang disimpan. */
    jual: (bayar: Pembayaran): string | null => {
      const id = buatId();
      const baru = jual(lihat(), bayar, id, waktu());
      const p = baru?.penjualan.find((x) => x.id === id);
      if (!baru || !p) return null;
      const kiriman = { id, cara: p.cara, uang: p.uang, waktu: p.waktu, total: p.total, baris: p.baris };
      if (!tujuan.antre({ jenis: "jual", penjualan: { ...kiriman, pelanggan: bayar.pelanggan ?? null } })) return null;
      ganti(baru);
      return id;
    },
    batalkanPenjualan: (id: string) => {
      const baru = batalkan(lihat(), id, waktu());
      const dibatalkan = baru.penjualan.find((p) => p.id === id)?.dibatalkan;
      if (baru === lihat() || !dibatalkan) return;
      if (tujuan.antre({ jenis: "batal", id, waktu: dibatalkan })) ganti(baru);
    },
    bayarHutang: (pelangganId: string, jumlah: number, cara: CaraTerima) => {
      if (jumlah <= 0 || jumlah > sisaHutang(lihat(), pelangganId)) return;
      const bayaran = { id: buatId(), pelangganId, waktu: waktu(), jumlah, cara };
      if (tujuan.antre({ jenis: "bayar", bayaran })) ubah({ bayaran: [...lihat().bayaran, bayaran] });
    },

    // Yang di bawah ini harus ada internet.
    tambahBarang: ({ id, satuanId, nama, satuan, harga }: BarangBaruIsi): HasilSimpan => {
      const s: Satuan = { id: satuanId, jumlah: 1, nama: satuan, harga };
      const barang: Barang = {
        id, nama, satuan: [s], satuanUtama: s.id, stok: null, stokMinimum: 5, hargaDiubah: waktu(), dihapus: false,
      };
      return lewatServer(
        (api) => api.simpanBarang(id, nama, [s], true),
        () =>
          ubah({
            barang: [barang, ...lihat().barang.filter((b) => b.id !== id)],
            riwayatHarga: tujuan.api
              ? []
              : [...lihat().riwayatHarga, { barangId: id, satuanId, lama: null, baru: harga, waktu: waktu(), oleh: "Pemilik" }],
          }),
      );
    },
    simpanBarang,
    ubahHarga: async (id: string, satuanId: string, harga: number): HasilSimpan => {
      const b = lihat().barang.find((x) => x.id === id);
      if (!b) return "Barang ini sudah tidak ada di daftar harga.";
      return simpanBarang(id, b.satuan.map((s) => (s.id === satuanId ? { ...s, harga } : s)), b.stok);
    },
    hapusBarang: (id: string) => lewatServer((api) => api.hapusBarang(id), () => ubahBarang(id, { dihapus: true })),
    pulihkanBarang: (id: string) =>
      lewatServer((api) => api.pulihkanBarang(id), () => ubahBarang(id, { dihapus: false })),
    /** Hanya pemilik; server menolak yang lain. */
    hapusPenjualan: (id: string) =>
      lewatServer((api) => api.hapusPenjualan(id), () => ganti(hapusPenjualan(lihat(), id))),
  };
}

export type Aksi = ReturnType<typeof buatAksi>;
