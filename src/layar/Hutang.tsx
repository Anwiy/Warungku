import { useState } from "react";
import { useNavigate } from "react-router";
import { KolomCari } from "@/bagian/KolomCari";
import { Layar } from "@/bagian/Layar";
import { MenuBawah } from "@/bagian/MenuBawah";
import { useToko } from "@/data/Toko";
import { cocokCari, tanggalPendek } from "@/logika/format";
import { daftarPenghutang } from "@/logika/hutang";
import { BarisOrang, Daftar } from "@/ui/components/Baris";
import { Rupiah } from "@/ui/components/Rupiah";

/** 09: semua yang belum membayar. */
export function Hutang() {
  const toko = useToko();
  const pindah = useNavigate();
  const [dicari, setDicari] = useState("");
  const semua = daftarPenghutang(toko);
  const daftar = semua.filter((p) => cocokCari(p.nama, dicari));

  return (
    <Layar judul="Hutang" kaki={<MenuBawah aktif="hutang" />}>
      <section className="kertas kertas-hutang flex w-full flex-none flex-col px-5 pt-5 pb-4 pendek:pt-4 pendek:pb-3">
        <h2 className="text-isi-tebal">Belum dibayar, {semua.length} orang</h2>
        <Rupiah n={semua.reduce((n, p) => n + p.sisa, 0)} ukuran="besar" />
      </section>
      <KolomCari petunjuk="Cari nama orang" nilai={dicari} onUbah={setDicari} />
      {daftar.length ? (
        <Daftar className="-mt-1">
          {daftar.map((p) => (
            <BarisOrang
              key={p.id}
              nama={p.nama}
              jumlah={p.sisa}
              keterangan={`Sejak ${tanggalPendek(p.sejak)}`}
              onClick={() => void pindah(`/hutang/${p.id}`)}
            />
          ))}
        </Daftar>
      ) : null}
      {daftar.length ? null : (
        <p role="status" className="text-isi text-teks-kedua">
          {semua.length ? `Tidak ada hutang atas nama “${dicari.trim()}”.` : "Tidak ada yang berhutang."}
        </p>
      )}
    </Layar>
  );
}
