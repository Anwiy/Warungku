import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/theme.css", "utf8");
const dasar = readFileSync("src/index.css", "utf8");

const warna = (blok: string) => Object.fromEntries([...blok.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1]!, m[2]!]));
const blok = (teks: string, awal: string) => teks.slice(teks.indexOf(awal), teks.indexOf("\n}", teks.indexOf(awal)));

const gelap = warna(blok(css, "@theme {"));
const terang = { ...gelap, ...warna(blok(css, '[data-tema="terang"] {')) };
const kertas = warna(blok(dasar, "\n.kertas {"));

function terangnya(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const n = parseInt(hex.slice(i, i + 2), 16) / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
const beda = (a: string, b: string) => {
  const [x, y] = [terangnya(a), terangnya(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

/** Pembeli dan pemilik banyak yang sudah tua: tulisan minimal 7:1, bukan 4,5:1. */
const TULISAN: [string, string[]][] = [
  ["teks", ["latar", "menu", "kartu", "lembar", "angkat", "utama-redup", "hutang-redup", "habis-redup", "sedikit-redup"]],
  ["teks-kedua", ["latar", "menu", "kartu", "lembar", "angkat"]],
  ["utama-teks", ["latar", "menu", "utama-redup"]],
  ["hutang-teks", ["latar", "menu", "lembar"]],
  ["habis-teks", ["latar", "menu", "lembar", "habis-redup"]],
  ["sedikit-teks", ["latar", "sedikit-redup"]],
  ["di-utama", ["utama"]],
  ["di-hutang", ["hutang"]],
  ["di-habis", ["habis"]],
  ["di-pilih", ["pilih"]],
];

describe.each([
  ["gelap", gelap],
  ["terang", terang],
  ["kertas di tema gelap", { ...gelap, ...kertas }],
  ["kertas di tema terang", { ...terang, ...kertas }],
])("warna tema %s", (nama, tema) => {
  const diKertas = nama.startsWith("kertas");
  const pasangan = TULISAN.flatMap(([depan, belakang]) => belakang.map((b) => [depan, b] as const)).filter(
    ([depan, belakang]) => !diKertas || (depan in kertas && ["kertas", "latar", "angkat", "utama"].includes(belakang)),
  );
  it.each(pasangan)("%s di atas %s terbaca", (depan, belakang) => {
    const alas = diKertas && belakang === "latar" ? tema.kertas! : tema[belakang]!;
    expect(beda(tema[depan]!, alas)).toBeGreaterThanOrEqual(7);
  });
  if (!diKertas) {
    it("pinggir isian dan tanda fokus kelihatan", () => {
      expect(beda(tema.batas!, tema.menu!)).toBeGreaterThanOrEqual(3);
      expect(beda(tema.batas!, tema.latar!)).toBeGreaterThanOrEqual(3);
      expect(beda(tema.pilih!, tema.kartu!)).toBeGreaterThanOrEqual(3);
    });
  }
});
