import { useState } from "react";
import { useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { BarisPilihOrang } from "@/bagian/PilihPembeli";
import { useToko } from "@/data/Toko";
import { rupiah } from "@/logika/format";
import { sisaHutang } from "@/logika/hutang";
import { Daftar } from "@/ui/components/Baris";
import { Tombol } from "@/ui/components/Tombol";
import { BagianBayar, KerangkaBayar, TeksCatatHutang, usePembeliDibawa, useTotalBelanja, type StatusBayar } from "./Bayar";

export function BayarHutang() {
  const toko = useToko();
  const pindah = useNavigate();
  const jumlah = useTotalBelanja();
  const dibawa = usePembeliDibawa();
  const [pilihan, setPilihan] = useState(dibawa?.id ?? null);
  // Urutan dan sisa saat layar dibuka, supaya tidak berubah sesaat sesudah disimpan.
  const [orang] = useState(() => {
    // Nama baru dari layar Cash atau QRIS belum tersimpan, tapi tetap harus bisa dipilih di sini.
    const baru = dibawa && !toko.pelanggan.some((p) => p.id === dibawa.id) ? [dibawa] : [];
    return [...baru, ...toko.pelanggan]
      .map((p) => ({ ...p, sisa: sisaHutang(toko, p.id) }))
      .sort((a, b) => b.sisa - a.sisa);
  });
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
      <BagianBayar judul="Siapa yang berhutang?">
        {orang.length ? (
          <Daftar>
            {orang.map((p) => (
              <BarisPilihOrang
                key={p.id}
                nama={p.nama}
                keterangan={p.sisa ? `Hutang ${rupiah(p.sisa)}` : "Tidak ada hutang"}
                dipilih={p.id === pilihan}
                warna="hutang"
                onClick={() => setPilihan(p.id)}
              />
            ))}
          </Daftar>
        ) : null}
      </BagianBayar>
      <Tombol
        tipe="kedua"
        onClick={() => void pindah("/bayar/hutang/baru", { state: { pembeli: dibawa } satisfies StatusBayar })}
      >
        <Ikon nama="tambah" />
        Tulis nama baru
      </Tombol>
    </KerangkaBayar>
  );
}
