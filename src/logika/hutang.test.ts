import { expect, test } from "vitest";
import { dataContoh } from "@/data/contoh";
import { catatanHutang, daftarPenghutang, pilihanBayar, sisaHutang } from "./hutang";
import { empatBulan } from "./laporan";

const W = "2026-12-24T08:00:00Z";
const bayar = (jumlah: number, waktu = W) => {
  const d = dataContoh(W);
  return { ...d, bayaran: [...d.bayaran, { id: "b", pelangganId: "sari", waktu, jumlah, cara: "cash" as const }] };
};

test("daftar sama dengan gambar", () => {
  const p = daftarPenghutang(dataContoh(W));
  expect(p.map((x) => [x.nama, x.sisa])).toEqual([["Bu Sari", 120000], ["Pak Joko", 95000], ["Mbak Rina", 70000]]);
  expect(p.reduce((n, x) => n + x.sisa, 0)).toBe(285000);
  expect(p[0]!.sejak).toBe("2026-12-10T02:15:00.000Z");
  expect(catatanHutang(dataContoh(W), "sari").map((c) => c.jumlah)).toEqual([70000, -50000, 50000, 50000]);
});
test("bayar sebagian mengurangi sisa, bukan menambah penjualan", () => {
  expect(sisaHutang(bayar(50000), "sari")).toBe(70000);
  expect(empatBulan(bayar(50000), W)).toEqual(empatBulan(dataContoh(W), W));
});
test("lunas hilang dari daftar; hutang baru dihitung dari tanggal baru", () => {
  expect(daftarPenghutang(bayar(120000)).map((x) => x.id)).toEqual(["joko", "rina"]);
  expect(daftarPenghutang(bayar(50000, "2026-12-19T00:00:00Z")).find((x) => x.id === "sari")!.sejak).toBe("2026-12-20T04:20:00.000Z");
});
test("pilihan bayar di bawah sisa", () => {
  expect(pilihanBayar(120000)).toEqual([20000, 50000, 100000]);
  expect(pilihanBayar(20000)).toEqual([2000, 5000, 10000]);
  expect(pilihanBayar(500)).toEqual([]);
});
