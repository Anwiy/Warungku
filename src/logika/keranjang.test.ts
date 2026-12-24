import { expect, test } from "vitest";
import { dataContoh } from "@/data/contoh";
import { hapus, hargaBerubah, hargaUntuk, pakaiHargaBaru, tambah, total, ubahBanyak } from "./keranjang";

const { barang } = dataContoh("2026-12-24T08:00:00Z");
const cari = (id: string) => barang.find((b) => b.id === id)!;
const contoh = () => tambah(tambah([], cari("mi"), 1, "bungkus", 3), cari("telur"), 0.5, "kg");

test("3 mi + ½ kg telur = Rp24.500, dua baris", () => {
  expect(contoh()).toHaveLength(2);
  expect(total(contoh())).toBe(24500);
});
test("barang yang sama menambah jumlah, satuan lain jadi baris baru", () => {
  const k = tambah(tambah(contoh(), cari("mi"), 1, "bungkus"), cari("telur"), 1, "butir");
  expect(k.map((b) => b.banyak)).toEqual([4, 1, 1]);
});
test("jumlah tidak pernah di bawah satu; hapus mengeluarkan barang", () => {
  const k = contoh();
  expect(ubahBanyak(k, k[0]!.id, 0)).toBe(k);
  expect(hapus(k, k[0]!.id).map((b) => b.barangId)).toEqual(["telur"]);
});
test("berat yang diketik dihitung dari harga 1 kg dan dibulatkan", () => {
  expect(hargaUntuk(cari("telur"), 0.3, "kg")).toBe(8400);
  expect(hargaUntuk({ ...cari("telur"), satuan: [{ id: "a", jumlah: 1, nama: "kg", harga: 9999 }] }, 0.333, "kg")).toBe(3330);
  expect(hargaUntuk(cari("telur"), 1, "dus")).toBeNull();
});
test("harga berubah diberitahukan, total tetap sampai disetujui", () => {
  const k = contoh();
  const baru = barang.map((b) => (b.id === "mi" ? { ...b, satuan: [{ ...b.satuan[0]!, harga: 4000 }] } : b));
  expect(hargaBerubah(k, barang)).toEqual([]);
  expect(hargaBerubah(k, baru).map((h) => [h.baris.harga, h.baru])).toEqual([[3500, 4000]]);
  expect(total(k)).toBe(24500);
  expect(total(pakaiHargaBaru(k, baru))).toBe(26000);
});
