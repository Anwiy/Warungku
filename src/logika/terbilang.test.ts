import { expect, test } from "vitest";
import { kalimatBeriKembalian, kalimatKembalian, kalimatTotal, satuanLisan, terbilang } from "./terbilang";

test.each([
  [0, "nol"], [10, "sepuluh"], [11, "sebelas"], [15, "lima belas"], [20, "dua puluh"],
  [100, "seratus"], [111, "seratus sebelas"], [999, "sembilan ratus sembilan puluh sembilan"],
  [1000, "seribu"], [1500, "seribu lima ratus"], [11000, "sebelas ribu"], [24500, "dua puluh empat ribu lima ratus"],
  [100000, "seratus ribu"], [101001, "seratus satu ribu satu"], [1000000, "satu juta"],
  [2150000, "dua juta seratus lima puluh ribu"], [1000000000, "satu miliar"],
])("%i -> %s", (n, kata) => expect(terbilang(n)).toBe(kata));

test("menolak pecahan dan minus", () => {
  expect(() => terbilang(1.5)).toThrow();
  expect(() => terbilang(-1)).toThrow();
});
test("kalimat yang dibacakan", () => {
  expect(kalimatTotal(24500)).toBe("Totalnya dua puluh empat ribu lima ratus rupiah.");
  expect(kalimatKembalian(50000, 25500)).toBe("Uangnya lima puluh ribu. Kembaliannya dua puluh lima ribu lima ratus rupiah.");
  expect(kalimatBeriKembalian(25500)).toBe("Beri kembalian dua puluh lima ribu lima ratus rupiah.");
});
test("satuan lisan", () => {
  expect(satuanLisan({ jumlah: 1, nama: "kg" })).toBe("satu kilo");
  expect(satuanLisan({ jumlah: 0.5, nama: "kg" })).toBe("setengah kilo");
});
