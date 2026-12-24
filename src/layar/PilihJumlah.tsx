import { useState } from "react";
import { Navigate, useParams } from "react-router";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarKetik } from "@/bagian/LembarKetik";
import { useToko } from "@/data/Toko";
import { angka, bacaJumlah, labelSatuan, rupiah } from "@/logika/format";
import { hargaUntuk, satuanUtama } from "@/logika/keranjang";
import type { Barang } from "@/logika/tipe";
import { Tombol } from "@/ui/components/Tombol";
import { TombolJumlah } from "@/ui/components/TombolJumlah";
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
        <Tombol
          onClick={() => {
            aksi.tambahKeranjang(barang, dipilih.jumlah, dipilih.nama, banyak);
            kembali();
          }}
        >
          Masukkan keranjang
        </Tombol>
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
      <h2 className="text-isi-tebal font-isi-tebal text-teks">Beli berapa?</h2>
      <div className="grid w-full flex-none grid-cols-2 gap-3 pendek:gap-2">
        {barang.satuan.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={cocok(s)}
            onClick={() => setDipilih({ jumlah: s.jumlah, nama: s.nama })}
            className={twClassNames(
              "flex h-[92px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-besar border border-solid border-garis bg-kartu transition-all duration-150 active:scale-95 active:bg-utama-muda pendek:h-[72px]",
              cocok(s) && "border-[3px] border-utama bg-utama-muda",
            )}
          >
            <span className="text-harga font-harga text-teks">{labelSatuan(s)}</span>
            <span className={twClassNames("text-isi font-isi text-teks-kedua", cocok(s) && "text-teks")}>
              {rupiah(s.harga)}
            </span>
          </button>
        ))}
      </div>
      {ketik ? (
        <Tombol
          tipe="kedua"
          aria-pressed={diketik}
          className={twClassNames("pendek:h-14", diketik && "border-[3px] bg-utama-muda")}
          onClick={() => setMengetik(true)}
        >
          {diketik ? `${labelSatuan(dipilih)}, ketik lagi` : ketik.tombol}
        </Tombol>
      ) : null}
      <div className="flex w-full flex-none items-center gap-3 rounded-besar bg-kartu px-4 py-4 pendek:py-2.5 sempit:gap-2">
        <div className="flex min-w-0 grow basis-0 flex-col items-start">
          <span className="text-isi-tebal font-isi-tebal text-teks">Jumlah</span>
          <span className="text-isi font-isi text-teks-kedua">
            {angka(banyak)} × {labelSatuan(dipilih)}
          </span>
        </div>
        <div className="flex flex-none items-center gap-2">
          <TombolJumlah
            jenis="kurang"
            aria-disabled={banyak === 1}
            className={banyak === 1 ? "opacity-50" : undefined}
            onClick={() => setBanyak((n) => Math.max(1, n - 1))}
          />
          <span
            aria-live="polite"
            className="w-16 flex-none text-center text-harga font-harga text-teks sempit:w-12"
          >
            {banyak}
          </span>
          <TombolJumlah jenis="tambah" onClick={() => setBanyak((n) => n + 1)} />
        </div>
      </div>
      <div className="flex w-full flex-none flex-col items-start pt-2 pendek:flex-row pendek:items-center pendek:justify-between pendek:pt-0">
        <span className="text-isi font-isi text-teks-kedua">Harganya</span>
        <span className="text-angka-besar font-angka-besar text-teks">{rupiah(harga)}</span>
      </div>
    </Layar>
  );
}
