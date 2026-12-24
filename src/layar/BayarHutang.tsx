import { useState } from "react";
import { useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { useToko } from "@/data/Toko";
import { rupiah } from "@/logika/format";
import { sisaHutang } from "@/logika/hutang";
import { Tombol } from "@/ui/components/Tombol";
import { twClassNames } from "@/ui/utils";
import { KerangkaBayar, TeksCatatHutang, usePembeliDibawa, useTotalBelanja, type StatusBayar } from "./Bayar";

export function BayarHutang() {
  const toko = useToko();
  const pindah = useNavigate();
  const jumlah = useTotalBelanja();
  const dibawa = usePembeliDibawa();
  const [pilihan, setPilihan] = useState(dibawa?.id ?? null);
  // Urutan dan sisa saat layar dibuka, supaya tidak berubah sesaat sesudah disimpan.
  const [orang] = useState(() =>
    toko.pelanggan.map((p) => ({ ...p, sisa: sisaHutang(toko, p.id) })).sort((a, b) => b.sisa - a.sisa),
  );
  const terpilih = orang.find((p) => p.id === pilihan);

  const catat = () => {
    if (!terpilih) return;
    const id = toko.aksi.jual({ cara: "hutang", pelanggan: { id: terpilih.id, nama: terpilih.nama, wa: terpilih.wa } });
    if (id) void pindah(`/selesai/${id}`, { replace: true });
  };

  return (
    <KerangkaBayar
      cara="hutang"
      jumlah={jumlah}
      pembeli={terpilih ? { id: terpilih.id, nama: terpilih.nama, wa: terpilih.wa } : dibawa}
      bawah={
        <Tombol tipe="hutang" disabled={!terpilih} onClick={catat}>
          {terpilih ? <TeksCatatHutang nama={terpilih.nama} /> : "Pilih orangnya dulu"}
        </Tombol>
      }
    >
      <h2 className="text-isi-tebal font-isi-tebal text-teks">Siapa yang berhutang?</h2>
      {orang.map((p) => {
        const dipilih = p.id === pilihan;
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={dipilih}
            onClick={() => setPilihan(p.id)}
            className={twClassNames(
              "flex min-h-[76px] w-full flex-none cursor-pointer items-center gap-3.5 rounded-besar border border-solid border-garis bg-kartu px-4 text-left transition-all duration-150 active:scale-95 active:bg-hutang-muda",
              dipilih && "border-[3px] border-hutang bg-hutang-muda",
            )}
          >
            <Ikon nama="orang" className={`h-7 w-7 ${dipilih ? "text-hutang" : "text-teks-kedua"}`} />
            <span className="flex min-w-0 grow basis-0 flex-col items-start">
              <span className="w-full text-isi-tebal font-isi-tebal text-teks">{p.nama}</span>
              <span className="text-isi font-isi text-teks-kedua">
                {p.sisa ? `Hutang ${rupiah(p.sisa)}` : "Tidak ada hutang"}
              </span>
            </span>
            {dipilih ? <Ikon nama="centang" className="h-8 w-8 text-hutang" /> : null}
          </button>
        );
      })}
      <Tombol tipe="kedua" onClick={() => void pindah("/bayar/hutang/baru", { state: { pembeli: dibawa } satisfies StatusBayar })}>Tulis nama baru</Tombol>
    </KerangkaBayar>
  );
}
