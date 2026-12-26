import { expect, test } from "vitest";
import { PECAHAN, pecahUang } from "./pecahan";

test("kembalian contoh", () => {
  expect(pecahUang(25_500)).toEqual([
    { nilai: 20_000, banyak: 1 }, { nilai: 5_000, banyak: 1 }, { nilai: 500, banyak: 1 },
  ]);
});
test("jumlahnya selalu sama dengan yang diminta", () => {
  for (let n = 100; n <= 250_000; n += 700) {
    const lembar = pecahUang(n)!;
    expect(lembar.reduce((t, l) => t + l.nilai * l.banyak, 0)).toBe(n);
    expect(lembar.every((l) => PECAHAN.includes(l.nilai) && l.banyak > 0)).toBe(true);
  }
});
test("yang tidak bisa pas tidak ditebak", () => {
  for (const n of [0, -500, 8_425, 50, 1.5, Number.NaN]) expect(pecahUang(n)).toBeNull();
});
