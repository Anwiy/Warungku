import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { KolomIsian } from "@/bagian/KolomIsian";
import { Layar, useKembali } from "@/bagian/Layar";
import { buatId } from "@/data/simpanan";
import { useToko } from "@/data/Toko";
import { namaSama, rupiah } from "@/logika/format";
import { Tombol } from "@/ui/components/Tombol";
import { BelumAdaBelanja, PesanPenuh, TeksCatatHutang, usePembeliDibawa, useTotalBelanja } from "./Bayar";

export function NamaBaru() {
  const { aksi, pelanggan, keranjang } = useToko();
  const pindah = useNavigate();
  const kembali = useKembali("/bayar/hutang");
  const jumlah = useTotalBelanja();
  const dibawa = usePembeliDibawa();
  // Nama baru yang sudah ditulis di Cash atau QRIS tidak perlu diketik lagi.
  const [nama, setNama] = useState(dibawa && !pelanggan.some((p) => p.id === dibawa.id) ? dibawa.nama : "");
  const [idBaru] = useState(buatId);
  const [wa, setWa] = useState("");
  const tersimpan = useRef(false);

  if (!jumlah) return <BelumAdaBelanja judul="Nama baru" onKembali={kembali} />;

  const rapi = nama.trim().replace(/\s+/g, " ");
  const kembar = !tersimpan.current && pelanggan.some((p) => namaSama(p.nama, rapi));

  const catat = () => {
    if (tersimpan.current || !rapi || kembar || !keranjang.length) return;
    tersimpan.current = true;
    const id = aksi.jual({ cara: "hutang", pelanggan: { id: idBaru, nama: rapi, wa: wa.trim() } });
    if (id) void pindah(`/selesai/${id}`, { replace: true });
    else tersimpan.current = false;
  };

  return (
    <Layar
      judul="Nama baru"
      onKembali={kembali}
      classIsi="gap-4"
      bawah={
        <>
          <PesanPenuh />
          <Tombol tipe="hutang" disabled={!rapi || kembar} onClick={catat}>
            <TeksCatatHutang nama={rapi} />
          </Tombol>
        </>
      }
    >
      <KolomIsian
        label="Nama"
        placeholder="Ketik nama"
        autoCapitalize="words"
        enterKeyHint="next"
        maxLength={40}
        autoFocus
        nilai={nama}
        onUbah={setNama}
      />
      {kembar ? (
        <p role="status" className="text-isi font-isi text-habis">
          {rapi} sudah ada. Kalau orangnya lain, tambahkan keterangan, misalnya {rapi} RT 2.
        </p>
      ) : null}
      <KolomIsian
        label="Nomor WhatsApp (boleh kosong)"
        jenis="telepon"
        placeholder="Ketik nomor"
        enterKeyHint="done"
        maxLength={20}
        nilai={wa}
        onUbah={setWa}
      />
      <div className="flex w-full flex-none flex-col items-start rounded-besar bg-hutang-muda px-[18px] py-3.5">
        <span className="text-isi-tebal font-isi-tebal text-teks">Hutang yang dicatat</span>
        <span className="text-angka-besar font-angka-besar text-hutang">{rupiah(jumlah)}</span>
      </div>
    </Layar>
  );
}
