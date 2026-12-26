import { useState } from "react";
import { Navigate, useParams } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarKetik } from "@/bagian/LembarKetik";
import { useToko } from "@/data/Toko";
import { bacaJumlah, labelSatuan, rupiah } from "@/logika/format";
import { hargaUntuk, satuanUtama } from "@/logika/keranjang";
import type { Barang } from "@/logika/tipe";
import { Pilihan } from "@/ui/components/Pilihan";
import { BarisRupiah, Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { AturBanyak } from "@/ui/components/TombolIkon";
import { twClassNames } from "@/ui/utils";

/** Satuan yang bisa ditimbang atau ditakar, dan tulisan tombolnya. */
const BISA_DIKETIK: Record<string, { tombol: string; label: string }> = {
  kg: { tombol: "Ketik berat sendiri", label: "Berat" },
  liter: { tombol: "Ketik isi sendiri", label: "Isi" },
};

export function PilihJumlah() {
  const { id } = useParams();
  const barang = useToko().barang.find((b) => b.id === id && !b.dihapus);
  return barang ? <Pilih barang={barang} /> : <Navigate to="/" replace />;
}

function Pilih({ barang }: { barang: Barang }) {
  const { aksi } = useToko();
  const kembali = useKembali("/");
  const [dipilih, setDipilih] = useState(() => {
    const { jumlah, nama } = satuanUtama(barang);
    return { jumlah, nama };
  });
  const [banyak, setBanyak] = useState(1);
  const [mengetik, setMengetik] = useState(false);

  const harga = (hargaUntuk(barang, dipilih.jumlah, dipilih.nama) ?? 0) * banyak;
  const cocok = (s: { jumlah: number; nama: string }) => s.jumlah === dipilih.jumlah && s.nama === dipilih.nama;
  const takaran = barang.satuan.find((s) => s.jumlah === 1 && s.nama in BISA_DIKETIK);
  const ketik = takaran ? BISA_DIKETIK[takaran.nama] : undefined;
  const diketik = !barang.satuan.some(cocok);

  return (
    <Layar
      judul={barang.nama}
      onKembali={kembali}
      bawah={
        <>
          <BarisRupiah label="Harganya" n={harga} />
          <Tombol
            onClick={() => {
              aksi.tambahKeranjang(barang, dipilih.jumlah, dipilih.nama, banyak);
              kembali();
            }}
          >
            Masukkan keranjang
          </Tombol>
        </>
      }
      lembar={
        mengetik && takaran && ketik ? (
          <LembarKetik
            judul={barang.nama}
            isian={[{ label: ketik.label, jenis: "jumlah", petunjuk: "Misalnya 0,3", akhiran: takaran.nama }]}
            tombol="Pakai"
            periksa={([teks = ""]) => {
              const n = bacaJumlah(teks);
              if (n === null) return "Ketik angka saja, misalnya 0,3.";
              return hargaUntuk(barang, n, takaran.nama) ? null : "Angkanya terlalu kecil.";
            }}
            hasil={([teks = ""]) =>
              `Harganya ${rupiah(hargaUntuk(barang, bacaJumlah(teks) ?? 0, takaran.nama) ?? 0)}`
            }
            onSimpan={([teks = ""]) => {
              const n = bacaJumlah(teks);
              if (n) {
                setDipilih({ jumlah: n, nama: takaran.nama });
                setBanyak(1);
              }
              setMengetik(false);
            }}
            onTutup={() => setMengetik(false)}
          />
        ) : null
      }
    >
      <h2 className="text-isi-tebal text-teks">Beli berapa?</h2>
      <div className="grid w-full flex-none grid-cols-2 gap-3">
        {barang.satuan.map((s) => (
          <Pilihan
            key={s.id}
            dipilih={cocok(s)}
            onClick={() => setDipilih({ jumlah: s.jumlah, nama: s.nama })}
            className="min-h-24 flex-col gap-0 pendek:min-h-22"
          >
            <span className="px-4">{labelSatuan(s)}</span>
            <Rupiah n={s.harga} ukuran={s.harga < 1_000_000 ? "baris" : "kecil"} />
          </Pilihan>
        ))}
        {ketik ? (
          <Pilihan
            dipilih={diketik}
            onClick={() => setMengetik(true)}
            className={twClassNames("min-h-14 text-isi font-semibold", barang.satuan.length % 2 === 0 && "col-span-2")}
          >
            {diketik ? `${labelSatuan(dipilih)}, ketik lagi` : ketik.tombol}
          </Pilihan>
        ) : null}
      </div>
      <div className="mt-3 flex w-full flex-none items-center gap-3 border-t border-garis pt-5 pendek:mt-0 pendek:pt-3">
        <div className="flex min-w-0 grow basis-0 flex-col items-start">
          <span className="text-isi-tebal text-teks">Jumlah</span>
          <span className="text-isi text-teks-kedua">
            {banyak} × {labelSatuan(dipilih)}
          </span>
        </div>
        <AturBanyak
          nama={barang.nama}
          banyak={banyak}
          kurangMati={banyak === 1}
          onKurang={() => setBanyak((n) => Math.max(1, n - 1))}
          onTambah={() => setBanyak((n) => n + 1)}
        />
      </div>
    </Layar>
  );
}
