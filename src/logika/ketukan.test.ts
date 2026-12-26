import { describe, expect, it } from "vitest";
import { ketukanGanda } from "./ketukan";

const lalu = { waktu: 1_000, x: 180, y: 600 };

describe("ketukanGanda", () => {
  it("mengenali dua ketukan cepat di tempat yang sama", () => {
    expect(ketukanGanda(lalu, { waktu: 1_250, x: 184, y: 597 })).toBe(true);
    expect(ketukanGanda(lalu, { waktu: 1_500, x: 180, y: 600 })).toBe(true);
  });
  it("membiarkan ketukan yang lebih lambat atau di tempat lain", () => {
    expect(ketukanGanda(lalu, { waktu: 1_501, x: 180, y: 600 })).toBe(false);
    expect(ketukanGanda(lalu, { waktu: 1_100, x: 180, y: 500 })).toBe(false);
  });
});
