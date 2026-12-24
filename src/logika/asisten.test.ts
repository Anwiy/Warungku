import { expect, test } from "vitest";
import { dataContoh } from "@/data/contoh";
import { CONTOH, CONTOH_SUARA, kalimatIzin, pahami, periksa } from "./asisten";

const { barang } = dataContoh("2026-12-24T08:00:00Z");
const usul = (kalimat: string, daftar = barang) => periksa(pahami(kalimat)!, daftar);

test("tiga contoh menjadi usulan", () => {
  expect(usul(CONTOH[0])).toEqual({ usulan: { jenis: "tambah", nama: "Kopi sachet", satuan: "bungkus", harga: 2000 } });
  expect(usul(CONTOH[1])).toMatchObject({ usulan: { jenis: "ubah", barangId: "telur", lama: 28000, baru: 29000 } });
  expect(usul(CONTOH_SUARA)).toEqual(usul(CONTOH[1]));
  expect(usul(CONTOH[2])).toEqual({ usulan: { jenis: "hapus", barangId: "gula" } });
});
test("kalimat lain belum dimengerti", () => {
  expect(pahami("telur 1 kg jadi 29000")).not.toBeNull();
  expect(pahami("Beras jadi mahal")).toBeNull();
});
test("diperiksa dengan data yang ada", () => {
  const tanpaGula = barang.map((b) => (b.id === "gula" ? { ...b, dihapus: true } : b));
  expect(usul(CONTOH[2], tanpaGula)).toHaveProperty("pesan");
  const duaTelur = [...barang, { ...barang[0]!, id: "puyuh", nama: "Telur puyuh" }];
  expect(usul(CONTOH[1], duaTelur)).toEqual({ pesan: "Barang yang mana? Ada Telur ayam, Telur puyuh." });
  expect(periksa({ alat: "ubah_harga", cari: "Telur", jumlah: 1, satuan: "dus", hargaBaru: 5 }, barang)).toHaveProperty("pesan");
  expect(periksa({ alat: "ubah_harga", cari: "Telur", jumlah: 1, satuan: "kg", hargaBaru: 1.5 }, barang)).toHaveProperty("pesan");
});
test("kalimat izin", () => {
  const h = usul(CONTOH[1]);
  if (!("usulan" in h)) throw new Error("harus ada usulan");
  expect(kalimatIzin(h.usulan, barang[0])).toBe("Telur satu kilo jadi dua puluh sembilan ribu rupiah. Boleh?");
});
