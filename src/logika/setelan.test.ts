import { expect, test } from "vitest";
import { bacaSetelan, SETELAN_AWAL, temaTerpakai } from "./setelan";

test("bawaannya gelap", () => {
  expect(bacaSetelan(null)).toEqual(SETELAN_AWAL);
  expect(SETELAN_AWAL.tema).toBe("gelap");
});
test("yang tersimpan dipakai, yang rusak diganti bawaan", () => {
  expect(bacaSetelan('{"tema":"terang","teks":"besar","suara":"pelan"}')).toEqual({ tema: "terang", teks: "besar", suara: "pelan" });
  expect(bacaSetelan('{"tema":"ungu","teks":"besar"}')).toEqual({ ...SETELAN_AWAL, teks: "besar" });
  for (const rusak of ["", "bukan json", "null", "3", "[]"]) expect(bacaSetelan(rusak)).toEqual(SETELAN_AWAL);
});
test("ikut HP mengikuti HP, yang lain tidak", () => {
  expect(temaTerpakai("ikut", true)).toBe("terang");
  expect(temaTerpakai("ikut", false)).toBe("gelap");
  expect(temaTerpakai("gelap", true)).toBe("gelap");
  expect(temaTerpakai("terang", false)).toBe("terang");
});
