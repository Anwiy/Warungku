import { expect, test, vi } from "vitest";
import { dataContoh } from "./contoh";
import { buatId, muat, simpan } from "./simpanan";

function gudang(isi: Record<string, string> = {}) {
  return { isi, getItem: (k: string) => isi[k] ?? null, setItem: (k: string, v: string) => void (isi[k] = v) };
}

test("yang disimpan bisa dimuat lagi", () => {
  const g = gudang();
  const d = dataContoh("2026-12-24T08:00:00Z");
  expect(muat(g)).toBeNull();
  expect(simpan(g, d)).toBe(true);
  expect(muat(g)).toEqual(d);
});
test("data rusak atau memori penuh tidak membuat aplikasi mati", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  expect(muat(gudang({ "warung-data": "{rusak" }))).toBeNull();
  const penuh = { getItem: () => null, setItem: () => { throw new Error("penuh"); } };
  expect(simpan(penuh, dataContoh("2026-12-24T08:00:00Z"))).toBe(false);
});
test("id unik berbentuk UUID", () => {
  expect(buatId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(buatId()).not.toBe(buatId());
});
