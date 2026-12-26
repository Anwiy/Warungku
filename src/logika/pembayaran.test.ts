import { expect, test } from "vitest";
import { dataContoh } from "@/data/contoh";
import { sisaHutang } from "./hutang";
import { tambah } from "./keranjang";
import { totalPenjualan } from "./laporan";
import { batalkan, hapusPenjualan, jual, saranUang } from "./pembayaran";

const W = "2026-12-24T08:00:00Z";
const sari = { id: "sari", nama: "Bu Sari", wa: "" };
function siap() {
  const d = dataContoh(W);
  const cari = (id: string) => d.barang.find((b) => b.id === id)!;
  return { ...d, keranjang: tambah(tambah([], cari("mi"), 1, "bungkus", 3), cari("telur"), 0.5, "kg") };
}

test("dibayar Rp50.000, kembalian Rp25.500, keranjang kosong", () => {
  const d = jual(siap(), { cara: "cash", uang: 50000 }, "p1", W)!;
  expect(d.penjualan.at(-1)).toMatchObject({ total: 24500, uang: 50000, kembalian: 25500, cara: "cash" });
  expect(d.keranjang).toEqual([]);
  expect(d.barang.find((b) => b.id === "mi")!.stok).toBe(21);
});
test("ditolak: uang kurang, keranjang kosong", () => {
  expect(jual(siap(), { cara: "cash", uang: 24499 }, "p", W)).toBeNull();
  expect(jual(dataContoh(W), { cara: "qris" }, "p", W)).toBeNull();
});
test("batal mengembalikan hutang, total, dan stok, tapi catatannya tetap ada", () => {
  const awal = siap();
  const d = jual(awal, { cara: "hutang", pelanggan: sari }, "p1", W)!;
  expect(sisaHutang(d, "sari")).toBe(144500);
  const b = batalkan(batalkan(d, "p1", W), "p1", W);
  expect(sisaHutang(b, "sari")).toBe(120000);
  expect(totalPenjualan(b.penjualan)).toBe(totalPenjualan(awal.penjualan));
  expect(b.barang).toEqual(awal.barang);
  expect(b.penjualan).toHaveLength(awal.penjualan.length + 1);
});
test("dihapus: hilang dari catatan, hutang, total, dan stok", () => {
  const awal = siap();
  const d = jual(awal, { cara: "hutang", pelanggan: sari }, "p1", W)!;
  const h = hapusPenjualan(d, "p1");
  expect(h.penjualan).toEqual(awal.penjualan);
  expect(sisaHutang(h, "sari")).toBe(120000);
  expect(h.barang).toEqual(awal.barang);
  // Yang sudah dibatalkan stoknya sudah kembali, jangan dikembalikan dua kali.
  expect(hapusPenjualan(batalkan(d, "p1", W), "p1").barang).toEqual(awal.barang);
  expect(hapusPenjualan(h, "p1")).toBe(h);
});
test("nama pembeli boleh kosong; kalau diisi tidak menjadi hutang", () => {
  expect(jual(siap(), { cara: "qris" }, "p", W)!.penjualan.at(-1)!.pelangganId).toBeNull();
  const d = jual(siap(), { cara: "cash", uang: 50000, pelanggan: sari }, "p", W)!;
  expect(d.penjualan.at(-1)!.pelangganId).toBe("sari");
  expect(sisaHutang(d, "sari")).toBe(120000);
  expect(d.pelanggan).toHaveLength(3);
});
test("orang baru ikut disimpan bersama penjualannya", () => {
  const d = jual(siap(), { cara: "hutang", pelanggan: { id: "wati", nama: "Bu Wati", wa: "" } }, "p", W)!;
  expect(d.pelanggan.map((p) => p.nama)).toContain("Bu Wati");
  expect(sisaHutang(d, "wati")).toBe(24500);
});
test.each([
  [24500, [50000, 100000]], [3500, [5000, 10000]], [20000, [50000, 100000]], [50000, [100000]],
  [62500, [70000, 100000]], [95000, [100000]], [100000, []], [120000, [150000, 200000]], [180000, [200000]],
])("saran uang untuk %i", (n, saran) => expect(saranUang(n)).toEqual(saran));
