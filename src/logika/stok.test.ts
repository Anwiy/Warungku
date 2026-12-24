import { expect, test } from "vitest";
import { dataContoh } from "@/data/contoh";
import { geserStok, labelStok } from "./stok";

const { barang } = dataContoh("2026-12-24T08:00:00Z");

test("label stok", () => {
  expect(barang.map((b) => labelStok(b).teks)).toEqual(["", "", "Sisa 24", "Sisa 3", "Habis"]);
  expect(barang.map((b) => labelStok(b).stok)).toEqual(["tanpa", "tanpa", "cukup", "sedikit", "habis"]);
});
test("telur ½ kg mengurangi 0,5; per butir tidak mengubah stok kg; habis boleh dijual", () => {
  const isi = barang.map((b) => (b.id === "telur" ? { ...b, stok: 10 } : b));
  const jual = (jumlah: number, satuan: string, banyak: number, id = "telur") =>
    geserStok(isi, [{ barangId: id, nama: "", harga: 1, jumlah, satuan, banyak }], -1).find((b) => b.id === id)!.stok;
  expect(jual(0.5, "kg", 3)).toBe(8.5);
  expect(jual(1, "butir", 5)).toBe(10);
  expect(jual(1, "kg", 1, "gula")).toBe(-1);
  expect(jual(1, "kg", 1, "beras")).toBeNull();
});
