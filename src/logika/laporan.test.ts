import { expect, test } from "vitest";
import { dataContoh } from "@/data/contoh";
import { empatBulan, kaliDibeli, palingLaku, penjualanHari, totalPenjualan } from "./laporan";
import { batalkan } from "./pembayaran";

const W = "2026-12-24T08:00:00Z";
const d = dataContoh(W);

test("angka sama dengan gambar", () => {
  expect(totalPenjualan(penjualanHari(d, W))).toBe(106500);
  expect(empatBulan(d, W).map((b) => b.total)).toEqual([14800000, 16300000, 17100000, 18450000]);
  expect(palingLaku(d, W).map((l) => [l.nama, l.jumlah, l.satuan])).toEqual([
    ["Mi instan goreng", 642, "bungkus"], ["Beras medium", 120, "kg"], ["Telur ayam", 71, "kg"],
  ]);
});
test("yang dibatalkan tidak dihitung tapi masih terlihat", () => {
  const b = batalkan(d, "contoh-9", W);
  expect(totalPenjualan(penjualanHari(b, W))).toBe(82000);
  expect(penjualanHari(b, W)).toHaveLength(4);
  expect(palingLaku(b, W)[0]!.jumlah).toBe(639);
  expect(kaliDibeli(b).get("mi")).toBe(300);
});
test("empat bulan melewati pergantian tahun", () => {
  expect(empatBulan(d, "2027-01-05T00:00:00Z").map((b) => b.bulan)).toEqual(["2026-10", "2026-11", "2026-12", "2027-01"]);
});
