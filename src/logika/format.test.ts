import { expect, test } from "vitest";
import * as F from "./format";

test("rupiah tanpa spasi, dengan titik ribuan", () => {
  expect([0, 500, 24500, 18450000, -50000].map(F.rupiah)).toEqual(["Rp0", "Rp500", "Rp24.500", "Rp18.450.000", "−Rp50.000"]);
});
test("juta untuk grafik", () => {
  expect([18450000, 16300000, 17000000].map(F.juta)).toEqual(["18,5 jt", "16,3 jt", "17 jt"]);
});
test("membaca uang dan jumlah yang diketik", () => {
  expect(F.bacaRupiah("Rp2.000")).toBe(2000);
  expect(F.bacaRupiah("Rp")).toBeNull();
  expect(F.bacaJumlah("0,3")).toBe(0.3);
  expect(F.bacaJumlah("2.")).toBe(2);
  expect(F.bacaJumlah("abc")).toBeNull();
  expect(F.bacaJumlah("")).toBeNull();
});
test("angka pecahan", () => {
  expect([0.25, 0.5, 1.5, 3, 0.3].map(F.angka)).toEqual(["¼", "½", "1½", "3", "0,3"]);
});
test("satuan yang diketik", () => {
  expect(F.bacaSatuan("½ kg")).toEqual({ jumlah: 0.5, nama: "kg" });
  expect(F.bacaSatuan("1/4 Kg")).toEqual({ jumlah: 0.25, nama: "kg" });
  expect(F.bacaSatuan("setengah kg")).toEqual({ jumlah: 0.5, nama: "kg" });
  expect(F.bacaSatuan("dus")).toEqual({ jumlah: 1, nama: "dus" });
  expect(F.bacaSatuan("12 butir")).toEqual({ jumlah: 12, nama: "butir" });
  expect(F.bacaSatuan("0 kg")).toBeNull();
  expect(F.bacaSatuan("  ")).toBeNull();
});
test("tanggal dan jam selalu waktu Jakarta", () => {
  expect(F.jam("2026-12-24T07:32:00Z")).toBe("14.32");
  expect(F.tanggalPendek("2026-12-20T01:00:00Z")).toBe("20 Des");
  expect(F.kunciHari("2026-12-31T17:00:00Z")).toBe("2027-01-01");
  expect(F.kunciBulan("2026-12-31T16:59:00Z")).toBe("2026-12");
});
test("ringkasan belanja", () => {
  const b = (nama: string, jumlah: number, satuan: string, banyak: number) => ({ barangId: "x", harga: 1, nama, jumlah, satuan, banyak });
  expect(F.ringkasBelanja([b("Mi instan", 1, "bungkus", 3), b("Telur", 0.5, "kg", 1)])).toBe("Mi instan 3, telur ½ kg");
  expect(F.ringkasBelanja([b("Telur", 0.5, "kg", 3)])).toBe("Telur 3 × ½ kg");
});
test("pencarian dari awal kata", () => {
  expect(F.cocokCari("Mi instan goreng", "gor mi")).toBe(true);
  expect(F.cocokCari("Telur ayam", "TEL")).toBe(true);
  expect(F.cocokCari("Telur ayam", "lur")).toBe(false);
});
test("berapa lama yang lalu", () => {
  const lalu = (menit: number) => F.waktuLalu("2026-12-24T08:00:00Z", Date.parse("2026-12-24T08:00:00Z") + menit * 60_000);
  expect([0, 5, 125, 60 * 50].map(lalu)).toEqual(["baru saja", "5 menit lalu", "2 jam lalu", "2 hari lalu"]);
});
