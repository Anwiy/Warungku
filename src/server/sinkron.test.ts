import { expect, test, vi } from "vitest";
import { buatAksi } from "@/data/aksi";
import { dataContoh } from "@/data/contoh";
import { tambah } from "@/logika/keranjang";
import { sisaHutang } from "@/logika/hutang";
import type { Data } from "@/logika/tipe";
import { buatAntrean } from "./antrean";
import { GalatServer, type Perubahan } from "./api";
import { gabung } from "./gabung";
import { buatSinkron, type StatusSinkron } from "./sinkron";

const W = "2026-12-24T08:00:00Z";
const sari = { id: "sari", nama: "Bu Sari", wa: "" };

function gudangPalsu() {
  const isi = new Map<string, string>();
  return {
    get length() { return isi.size; },
    key: (i: number) => [...isi.keys()][i] ?? null,
    getItem: (k: string) => isi.get(k) ?? null,
    setItem: (k: string, v: string) => void isi.set(k, v),
    removeItem: (k: string) => void isi.delete(k),
  };
}
const kosong = (isi: Partial<Perubahan> = {}): Perubahan => ({
  sampai: W, barang: [], pelanggan: [], penjualan: [], bayaran: [], kaliDibeli: {}, ...isi,
});

/** Satu HP dengan server tiruan yang bisa dimatikan. */
function hp(gudang = gudangPalsu()) {
  const contoh = dataContoh(W);
  let data: Data = { ...contoh, keranjang: tambah([], contoh.barang[1]!, 1, "kg") };
  const antrean = buatAntrean(gudang, "w1");
  const catatan: string[] = [];
  const server = { galat: null as GalatServer | null };
  const terima = (nama: string) => async () => {
    if (server.galat) throw server.galat;
    catatan.push(nama);
  };
  const api = {
    catatPenjualan: vi.fn(terima("jual")),
    batalkanPenjualan: vi.fn(terima("batal")),
    catatBayarHutang: vi.fn(terima("bayar")),
    ambilData: vi.fn(async () => {
      if (server.galat) throw server.galat;
      return kosong();
    }),
  };
  let status: StatusSinkron | null = null;
  const keluar = vi.fn();
  const sinkron = buatSinkron({
    api, antrean, sejak: () => null, saatKeluar: keluar,
    saatData: (b) => { data = gabung(data, b, Date.parse(W)); },
    saatStatus: (s) => { status = s; },
  });
  const aksi = buatAksi(() => data, (d) => { data = d; }, {
    antre: (k) => { antrean.tambah(k); return true; }, api: null, segarkan: () => {},
  });
  return { gudang, antrean, api, server, sinkron, aksi, keluar, catatan, data: () => data, status: () => status! };
}
const apiKosong = {
  simpanBarang: async () => {}, hapusBarang: async () => {}, pulihkanBarang: async () => {}, hapusPenjualan: async () => {},
};
const luring = () => new GalatServer("jaringan", "x");

test("penjualan tanpa internet menunggu, lalu sampai sekali", async () => {
  const h = hp();
  h.server.galat = luring();
  const id = h.aksi.jual({ cara: "hutang", pelanggan: sari })!;
  expect(sisaHutang(h.data(), "sari")).toBe(134000);
  await h.sinkron.jalankan();
  expect(h.status()).toMatchObject({ daring: false, menunggu: [{ jenis: "jual" }] });

  h.server.galat = null;
  await Promise.all([h.sinkron.jalankan(), h.sinkron.jalankan(), h.sinkron.jalankan()]);
  expect(h.catatan).toEqual(["jual"]);
  expect(h.api.catatPenjualan.mock.lastCall).toMatchObject([{ id, total: 14000, pelanggan: sari }]);
  expect(h.status()).toEqual({ daring: true, menunggu: [], ditolak: [] });
});
test("antrean tetap ada sesudah aplikasi ditutup, dan urutannya jual lalu batal", async () => {
  const a = hp();
  vi.useFakeTimers({ now: 5_000_000 });
  const id = a.aksi.jual({ cara: "qris" })!;
  vi.setSystemTime(1_000_000); // jam HP dimundurkan
  buatAntrean(a.gudang, "w1").tambah({ jenis: "batal", id, waktu: W });
  vi.useRealTimers();
  const b = hp(a.gudang);
  await b.sinkron.jalankan();
  expect(b.catatan).toEqual(["jual", "batal"]);
});
test("jawaban server hilang di jalan: dikirim lagi dengan nomor yang sama", async () => {
  const h = hp();
  const id = h.aksi.jual({ cara: "qris" });
  h.api.catatPenjualan.mockImplementationOnce(async () => { throw luring(); });
  await h.sinkron.jalankan();
  await h.sinkron.jalankan();
  expect(h.api.catatPenjualan.mock.calls.map((c) => (c as unknown as [{ id: string }])[0].id)).toEqual([id, id]);
});
test("yang ditolak disisihkan dan tidak menahan yang lain", async () => {
  const h = hp();
  h.aksi.jual({ cara: "qris" });
  h.aksi.bayarHutang("sari", 1000, "cash");
  h.api.catatPenjualan.mockImplementation(async () => { throw new GalatServer("ditolak", "Total tidak cocok."); });
  await h.sinkron.jalankan();
  await h.sinkron.jalankan();
  expect(h.catatan).toEqual(["bayar"]);
  expect(h.api.catatPenjualan).toHaveBeenCalledTimes(1);
  expect(h.status()).toMatchObject({ menunggu: [], ditolak: [{ ditolak: "Total tidak cocok." }] });
});
test("HP dicabut: berhenti, tapi yang belum terkirim tidak dibuang", async () => {
  const h = hp();
  h.aksi.jual({ cara: "qris" });
  h.server.galat = new GalatServer("keluar", "HP ini sudah tidak tersambung.");
  await h.sinkron.jalankan();
  await h.sinkron.jalankan();
  expect(h.keluar).toHaveBeenCalledExactlyOnceWith("HP ini sudah tidak tersambung.");
  expect(h.antrean.semua()).toHaveLength(1);
});
test("antrean warung lain tidak ikut terkirim", () => {
  const g = gudangPalsu();
  buatAntrean(g, "w1").tambah({ jenis: "batal", id: "x", waktu: W });
  expect(buatAntrean(g, "w2").semua()).toEqual([]);
});

test("gabung: harga dari server masuk, keranjang dan yang belum terkirim tetap", () => {
  const h = hp();
  const id = h.aksi.jual({ cara: "hutang", pelanggan: sari })!;
  h.aksi.batalkanPenjualan(id);
  const d = h.data();
  const mi = d.barang.find((b) => b.id === "mi")!;
  const server = { ...d.penjualan.find((p) => p.id === id)!, dibatalkan: null };
  const baru = gabung(d, kosong({ barang: [{ ...mi, satuan: [{ ...mi.satuan[0]!, harga: 4000 }] }], penjualan: [server] }), Date.parse(W));
  expect(baru.barang).toHaveLength(d.barang.length);
  expect(baru.barang.find((b) => b.id === "mi")!.satuan[0]!.harga).toBe(4000);
  expect(baru.penjualan.find((p) => p.id === id)!.dibatalkan).not.toBeNull();
  expect(baru.penjualan.filter((p) => p.id === id)).toHaveLength(1);
});
test("gabung: penjualan cash lama dibuang dari HP, hutang tidak", () => {
  const d = dataContoh(W);
  const nanti = gabung(d, kosong(), Date.parse(W) + 5 * 24 * 3600_000);
  expect(nanti.penjualan.every((p) => p.cara === "hutang")).toBe(true);
  expect(sisaHutang(nanti, "sari")).toBe(120000);
});
test("gabung: penjualan yang dihapus pemilik hilang dari HP lain", () => {
  const d = dataContoh(W);
  const p = d.penjualan.find((x) => x.id === "contoh-1")!;
  const baru = gabung(d, kosong({ penjualan: [{ ...p, dibatalkan: W, dihapus: true }] }), Date.parse(W));
  expect(baru.penjualan.map((x) => x.id)).toEqual(d.penjualan.map((x) => x.id).filter((id) => id !== "contoh-1"));
  expect(sisaHutang(baru, "sari")).toBe(120000 - p.total);
  // HP yang belum pernah melihatnya juga tidak menampilkannya.
  expect(gabung(baru, kosong({ penjualan: [{ ...p, dihapus: true }] }), Date.parse(W)).penjualan).toEqual(baru.penjualan);
});

test("hapus penjualan: hilang dari HP hanya kalau server menerimanya", async () => {
  let data = dataContoh(W);
  const awal = data;
  const hapusPenjualan = vi.fn(async (_id: string) => {});
  const aksi = buatAksi(() => data, (d) => { data = d; }, {
    antre: () => true, segarkan: () => {}, api: { ...apiKosong, hapusPenjualan },
  });
  hapusPenjualan.mockImplementationOnce(async () => { throw new GalatServer("ditolak", "Hanya pemilik."); });
  expect(await aksi.hapusPenjualan("contoh-9")).toBe("Hanya pemilik.");
  expect(data).toBe(awal);
  expect(await aksi.hapusPenjualan("contoh-9")).toBeNull();
  expect(hapusPenjualan).toHaveBeenLastCalledWith("contoh-9");
  expect(data.penjualan.some((p) => p.id === "contoh-9")).toBe(false);
});
test("harga ditolak atau tanpa internet: tidak berubah di HP", async () => {
  let data = dataContoh(W);
  const simpanBarang = vi.fn(async () => { throw luring(); });
  const aksi = buatAksi(() => data, (d) => { data = d; }, {
    antre: () => true, segarkan: () => {},
    api: { ...apiKosong, simpanBarang },
  });
  const telur = data.barang[0]!;
  expect(await aksi.ubahHarga("telur", telur.satuan[2]!.id, 29000)).toBe("x");
  expect(data.barang[0]).toEqual(telur);
  // Hanya satuan yang diubah yang dikirim.
  expect(simpanBarang).toHaveBeenCalledWith("telur", "Telur ayam", [{ ...telur.satuan[2], harga: 29000 }], false);
});
test("memori HP penuh: penjualan tidak dianggap tersimpan", () => {
  const contoh = dataContoh(W);
  let data: Data = { ...contoh, keranjang: tambah([], contoh.barang[1]!, 1, "kg") };
  const aksi = buatAksi(() => data, (d) => { data = d; }, { antre: () => false, api: null, segarkan: () => {} });
  expect(aksi.jual({ cara: "qris" })).toBeNull();
  expect(data.keranjang).toHaveLength(1);
});
