import { kunciBulan, kunciHari } from "@/logika/format";
import { total } from "@/logika/keranjang";
import type { Barang, BarisBelanja, Data, Penjualan, Satuan } from "@/logika/tipe";

/** Data contoh yang sama dengan gambar rancangan. Dipakai kalau server belum diatur, dan untuk tes. */
export function dataContoh(sekarang: string): Data {
  const hariIni = kunciHari(sekarang);
  const pada = (tanggal: string, jam: string) => new Date(`${tanggal}T${jam}:00+07:00`).toISOString();

  const barang = (
    id: string, nama: string, satuan: [number, string, number][], utama: number, stok: number | null,
  ): Barang => {
    const daftar: Satuan[] = satuan.map(([jumlah, n, harga]) => ({ id: `${id}-${jumlah}-${n}`, jumlah, nama: n, harga }));
    return {
      id, nama, satuan: daftar, satuanUtama: daftar[utama]!.id, stok, stokMinimum: 5,
      hargaDiubah: pada("2026-12-20", "08:00"), dihapus: false,
    };
  };
  const baris = (barangId: string, nama: string, jumlah: number, satuan: string, harga: number, banyak: number): BarisBelanja =>
    ({ barangId, nama, jumlah, satuan, harga, banyak });
  const jual = (id: string, waktu: string, cara: Penjualan["cara"], isi: BarisBelanja[], pelangganId: string | null = null): Penjualan => ({
    id, waktu, baris: isi, total: total(isi), cara, kembalian: 0, pelangganId, dibatalkan: null,
    uang: cara === "cash" ? total(isi) : null,
  });
  const beras = (kg: number) => baris("beras", "Beras", 1, "kg", 14_000, kg);
  const gula = (kg: number, nama = "Gula") => baris("gula", nama, 1, "kg", 18_000, kg);
  const telurSetengah = () => baris("telur", "Telur", 0.5, "kg", 14_000, 1);

  const penjualan = [
    jual("contoh-1", pada("2026-12-10", "09:15"), "hutang", [gula(2), telurSetengah()], "sari"),
    jual("contoh-2", pada("2026-12-15", "10:05"), "hutang", [baris("minyak", "Minyak", 1, "liter", 18_000, 2), telurSetengah()], "sari"),
    jual("contoh-3", pada("2026-12-18", "16:40"), "hutang", [beras(3), gula(1), baris("telur", "Telur", 0.25, "kg", 7_000, 1)], "joko"),
    jual("contoh-4", pada("2026-12-20", "11:20"), "hutang", [beras(5)], "sari"),
    jual("contoh-5", pada("2026-12-21", "08:30"), "hutang", [beras(5)], "rina"),
    jual("contoh-6", pada(hariIni, "13:20"), "cash", [gula(1, "Gula pasir")]),
    jual("contoh-7", pada(hariIni, "13:45"), "hutang", [baris("telur", "Telur", 1, "kg", 28_000, 1)], "joko"),
    jual("contoh-8", pada(hariIni, "14:10"), "qris", [baris("minyak", "Minyak goreng", 1, "liter", 18_000, 2)]),
    jual("contoh-9", pada(hariIni, "14:32"), "cash", [baris("mi", "Mi instan", 1, "bungkus", 3_500, 3), telurSetengah()]),
  ];

  // Total Desember di gambar sudah termasuk penjualan contoh di atas.
  const desember = penjualan.filter((p) => kunciBulan(p.waktu) === "2026-12");
  const terjual = (id: string, satuan: string) =>
    desember.flatMap((p) => p.baris).filter((b) => b.barangId === id && b.satuan === satuan)
      .reduce((n, b) => n + b.jumlah * b.banyak, 0);

  return {
    versi: 1,
    barang: [
      barang("telur", "Telur ayam", [[0.25, "kg", 7_000], [0.5, "kg", 14_000], [1, "kg", 28_000], [1, "butir", 2_000]], 2, null),
      barang("beras", "Beras medium", [[1, "kg", 14_000]], 0, null),
      barang("mi", "Mi instan goreng", [[1, "bungkus", 3_500]], 0, 24),
      barang("minyak", "Minyak goreng", [[1, "liter", 18_000]], 0, 3),
      barang("gula", "Gula pasir", [[1, "kg", 18_000]], 0, 0),
    ],
    keranjang: [],
    penjualan,
    pelanggan: [
      { id: "sari", nama: "Bu Sari", wa: "" },
      { id: "joko", nama: "Pak Joko", wa: "" },
      { id: "rina", nama: "Mbak Rina", wa: "" },
    ],
    bayaran: [{ id: "contoh-bayar-1", pelangganId: "sari", waktu: pada("2026-12-17", "15:00"), jumlah: 50_000, cara: "cash" }],
    riwayatHarga: [],
    awal: {
      bulan: {
        "2026-09": 14_800_000, "2026-10": 16_300_000, "2026-11": 17_100_000,
        "2026-12": 18_450_000 - desember.reduce((n, p) => n + p.total, 0),
      },
      laku: [
        { bulan: "2026-12", barangId: "mi", nama: "Mi instan goreng", satuan: "bungkus", jumlah: 642 - terjual("mi", "bungkus") },
        { bulan: "2026-12", barangId: "beras", nama: "Beras medium", satuan: "kg", jumlah: 120 - terjual("beras", "kg") },
        { bulan: "2026-12", barangId: "telur", nama: "Telur ayam", satuan: "kg", jumlah: 71 - terjual("telur", "kg") },
      ],
      kaliDibeli: { mi: 300, telur: 200, beras: 150, minyak: 100, gula: 20 },
    },
  };
}
