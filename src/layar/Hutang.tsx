import { useState } from "react";
import { useNavigate } from "react-router";
import { KolomCari } from "@/bagian/KolomCari";
import { Layar } from "@/bagian/Layar";
import { MenuBawah } from "@/bagian/MenuBawah";
import { useToko } from "@/data/Toko";
import { cocokCari, rupiah, tanggalPendek } from "@/logika/format";
import { daftarPenghutang } from "@/logika/hutang";
import { BarisOrang } from "@/ui/components/BarisOrang";

/** 09: semua yang belum membayar. */
export function Hutang() {
  const toko = useToko();
  const pindah = useNavigate();
  const [dicari, setDicari] = useState("");
  const semua = daftarPenghutang(toko);
  const daftar = semua.filter((p) => cocokCari(p.nama, dicari));

  return (
    <Layar judul="Hutang" kaki={<MenuBawah aktif="hutang" />}>
      <div className="flex w-full flex-none flex-col items-start rounded-besar bg-hutang-muda px-[18px] py-3.5">
        <span className="text-isi-tebal font-isi-tebal text-teks">Belum dibayar, {semua.length} orang</span>
        <span className="text-angka-besar font-angka-besar text-hutang">
          {rupiah(semua.reduce((n, p) => n + p.sisa, 0))}
        </span>
      </div>
      <KolomCari petunjuk="Cari nama orang" nilai={dicari} onUbah={setDicari} />
      {daftar.map((p) => (
        <BarisOrang
          key={p.id}
          className="flex-none"
          nama={p.nama}
          jumlah={rupiah(p.sisa)}
          sejak={`Sejak ${tanggalPendek(p.sejak)}`}
          onClick={() => void pindah(`/hutang/${p.id}`)}
        />
      ))}
      {daftar.length ? null : (
        <p role="status" className="text-isi font-isi text-teks-kedua">
          {semua.length ? `Tidak ada hutang atas nama “${dicari.trim()}”.` : "Tidak ada yang berhutang."}
        </p>
      )}
    </Layar>
  );
}
