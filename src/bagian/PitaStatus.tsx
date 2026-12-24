import { createContext, use, useEffect, useState } from "react";
import { useToko } from "@/data/Toko";
import { waktuLalu } from "@/logika/format";

/** Layar juga dipakai sebelum masuk, saat datanya belum ada. Di sana pita ini tidak tampil. */
export const DiDalamToko = createContext(false);

/** `lengkap` = layar utama (tanpa tombol kembali). Layar lain hanya memberi tahu kalau memori penuh. */
export function PitaStatus({ lengkap }: { lengkap: boolean }) {
  return use(DiDalamToko) ? <Pita lengkap={lengkap} /> : null;
}

function Pita({ lengkap }: { lengkap: boolean }) {
  const { server } = useToko();
  const sekarang = useSekarang(60_000);
  if (!server) return null;

  const { daring, diperbarui, menunggu, ditolak, penuh } = server;
  const kalimat: string[] = [];
  if (!daring) {
    kalimat.push("Tidak ada internet.");
    if (diperbarui) kalimat.push(`Harga diperbarui ${waktuLalu(diperbarui, sekarang)}.`);
    if (menunggu.length) {
      const apa = menunggu.every((k) => k.jenis === "jual") ? "penjualan" : "catatan";
      kalimat.push(`${menunggu.length} ${apa} belum terkirim.`);
    }
  }
  const pertama = ditolak[0];
  if (pertama) kalimat.push(`${ditolak.length} catatan ditolak server: ${pertama.ditolak}`);

  return (
    <>
      {penuh ? (
        <p role="alert" className="mb-3 w-full flex-none bg-habis-muda px-5 py-2.5 text-label font-label text-habis">
          Memori HP penuh. Penjualan terakhir tidak tersimpan.
        </p>
      ) : null}
      {lengkap && kalimat.length ? (
        <p role="status" className="mb-3 w-full flex-none bg-sedikit-muda px-5 py-2.5 text-label font-label text-teks">
          {kalimat.join(" ")}
        </p>
      ) : null}
    </>
  );
}

/** Jam yang bergerak sendiri, supaya "5 menit lalu" tidak berhenti. */
export function useSekarang(setiap: number): number {
  const [sekarang, setSekarang] = useState(Date.now);
  useEffect(() => {
    const jam = setInterval(() => setSekarang(Date.now()), setiap);
    return () => clearInterval(jam);
  }, [setiap]);
  // Jam terakhir bisa sedikit tertinggal dari data yang baru datang; waktuLalu menganggapnya "baru saja".
  return sekarang;
}
