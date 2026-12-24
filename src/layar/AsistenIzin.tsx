import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { Layar, useKembali } from "@/bagian/Layar";
import { LembarKetik } from "@/bagian/LembarKetik";
import { useBacakan } from "@/bagian/useBacakan";
import { buatId } from "@/data/simpanan";
import { useToko } from "@/data/Toko";
import { kalimatIzin, type Usulan } from "@/logika/asisten";
import { bacaRupiah, labelSatuan, namaSama, perSatuan, rupiah } from "@/logika/format";
import { satuanUtama } from "@/logika/keranjang";
import type { Barang } from "@/logika/tipe";
import { Tombol } from "@/ui/components/Tombol";
import { twClassNames } from "@/ui/utils";
import type { StatusSudah } from "./AsistenSudah";

export interface StatusIzin {
  kalimat: string;
  usulan: Usulan;
}

/** Diperiksa lagi dengan data sekarang, tepat sebelum disimpan. null = boleh. */
function halangan(u: Usulan, daftar: Barang[]): string | null {
  const ada = daftar.filter((b) => !b.dihapus);
  if (u.jenis === "tambah") {
    if (!u.nama.trim()) return "Nama barang belum diisi.";
    if (!Number.isSafeInteger(u.harga) || u.harga <= 0) return "Harganya belum benar.";
    return ada.some((b) => namaSama(b.nama, u.nama)) ? `${u.nama} sudah ada di daftar harga.` : null;
  }
  const barang = ada.find((b) => b.id === u.barangId);
  if (!barang) return "Barang ini sudah tidak ada di daftar harga.";
  if (u.jenis === "hapus") return null;
  const satuan = barang.satuan.find((s) => s.id === u.satuanId);
  if (!satuan) return "Satuan ini sudah tidak ada.";
  if (!Number.isSafeInteger(u.baru) || u.baru <= 0) return "Harganya belum benar.";
  return satuan.harga === u.baru ? "Harganya memang sudah segitu." : null;
}

/** Layar 22, 23, 24, dan 31. */
export function AsistenIzin() {
  const status = useLocation().state as StatusIzin | null;
  if (!status?.usulan) return <Navigate to="/asisten" replace />;
  return <Izin {...status} />;
}

const TANYA = {
  tambah: "Saya mau menambah barang ini. Boleh?",
  ubah: "Saya mau mengubah harga ini. Boleh?",
  hapus: "Saya mau menghapus barang ini. Boleh?",
};
const YA = { tambah: "Ya, tambahkan", ubah: "Ya, ubah harganya", hapus: "Ya, hapus" };

function Izin({ kalimat, usulan: awal }: StatusIzin) {
  const { barang: daftar, aksi } = useToko();
  const pindah = useNavigate();
  const kembali = useKembali("/asisten");
  const [usulan, setUsulan] = useState(awal);
  const [perbaiki, setPerbaiki] = useState(false);
  const sudahDitekan = useRef(false);
  const { atas, bawah, terlihat } = useTerlihatUtuh(usulan);

  const barang = usulan.jenis === "tambah" ? undefined : daftar.find((b) => b.id === usulan.barangId);
  const [gagal, setGagal] = useState<string | null>(null);
  const [idBaru] = useState(() => ({ id: buatId(), satuanId: buatId() }));
  // Sesudah Ya ditekan datanya memang sudah sama, jangan sempat tampil sebagai masalah.
  const salah = sudahDitekan.current ? null : halangan(usulan, daftar);
  const suara = useBacakan(kalimatIzin(usulan, barang));

  const setuju = async () => {
    if (sudahDitekan.current || salah || !terlihat) return;
    sudahDitekan.current = true;
    setGagal(null);
    let hasil: StatusSudah;
    let galat: string | null;
    if (usulan.jenis === "tambah") {
      galat = await aksi.tambahBarang({ ...idBaru, nama: usulan.nama, satuan: usulan.satuan, harga: usulan.harga });
      hasil = { usulan, barangId: idBaru.id };
    } else if (usulan.jenis === "ubah") {
      // Harga lama diambil sekarang, supaya Urungkan kembali ke harga yang benar.
      const lama = barang!.satuan.find((s) => s.id === usulan.satuanId)!.harga;
      galat = await aksi.ubahHarga(usulan.barangId, usulan.satuanId, usulan.baru);
      hasil = { usulan: { ...usulan, lama }, barangId: usulan.barangId };
    } else {
      galat = await aksi.hapusBarang(usulan.barangId);
      hasil = { usulan, barangId: usulan.barangId };
    }
    if (galat) {
      sudahDitekan.current = false;
      setGagal(galat);
      return;
    }
    void pindah("/asisten/sudah", { replace: true, state: hasil });
  };

  return (
    <Layar
      judul="Asisten"
      onKembali={kembali}
      classIsi="pendek:gap-1.5"
      suara={<KotakSuara suara={suara} />}
      lembar={
        perbaiki ? (
          <LembarPerbaiki usulan={usulan} daftar={daftar} onSimpan={setUsulan} onTutup={() => setPerbaiki(false)} />
        ) : null
      }
      bawah={
        <>
          {terlihat === false && !salah ? (
            <p role="status" className="w-full text-center text-isi font-isi text-teks">
              Geser ke bawah untuk melihat semuanya.
            </p>
          ) : null}
          {gagal ? <p role="alert" className="w-full text-center text-isi font-isi text-habis">{gagal}</p> : null}
          <Tombol
            tipe={usulan.jenis === "hapus" ? "bahaya" : "utama"}
            disabled={!terlihat || salah !== null}
            onClick={() => void setuju()}
          >
            {YA[usulan.jenis]}
          </Tombol>
          <Tombol tipe="kedua" onClick={kembali}>
            Tidak jadi
          </Tombol>
        </>
      }
    >
      {/* Di layar pendek bagian obrolan mengecil, supaya kartu perubahan terlihat utuh. */}
      <div
        className={twClassNames("flex w-full flex-none flex-col items-end", suara.aktif && "pendek:hidden")}
      >
        <p className="max-w-[300px] rounded-besar bg-utama-muda px-4 py-3 text-isi-tebal font-isi-tebal text-teks pendek:py-1.5 pendek:text-label pendek:font-label">
          {kalimat}
        </p>
      </div>
      <div className="flex w-full flex-none flex-col items-start gap-3 rounded-besar bg-kartu px-4 py-4 pendek:flex-row pendek:items-center pendek:gap-2 pendek:px-3 pendek:py-2">
        <p
          role={salah ? "alert" : undefined}
          className="text-isi-tebal font-isi-tebal text-teks pendek:min-w-0 pendek:grow pendek:basis-0 pendek:text-label pendek:font-label"
        >
          {salah ?? TANYA[usulan.jenis]}
        </p>
        <TombolBacakan suara={suara} label="Dengar lagi" />
      </div>
      <div
        className={twClassNames(
          "relative flex w-full flex-none flex-col items-start gap-3 rounded-besar border-[3px] border-solid border-utama bg-kartu px-4 py-4 pendek:gap-1.5 pendek:py-2.5",
          usulan.jenis === "hapus" && "border-habis",
        )}
      >
        <span ref={atas} aria-hidden="true" className="absolute top-0 left-0 h-px w-full" />
        <IsiKartu usulan={usulan} barang={barang} />
        <span ref={bawah} aria-hidden="true" className="absolute bottom-0 left-0 h-px w-full" />
      </div>
      {usulan.jenis === "hapus" ? null : (
        <Tombol tipe="kedua" onClick={() => setPerbaiki(true)}>
          Perbaiki dulu
        </Tombol>
      )}
    </Layar>
  );
}

function IsiKartu({ usulan, barang }: { usulan: Usulan; barang: Barang | undefined }) {
  const keterangan = "min-w-0 grow basis-0 text-isi font-isi text-teks-kedua";
  if (usulan.jenis === "tambah") {
    return (
      <>
        <span className="text-label font-label text-utama">Barang baru</span>
        <span className="text-harga font-harga text-teks">{usulan.nama}</span>
        <div className="flex w-full items-center gap-3">
          <span className={keterangan}>Harga per {usulan.satuan}</span>
          <span className="text-angka-sedang font-angka-sedang text-teks">{rupiah(usulan.harga)}</span>
        </div>
        <div className="flex w-full items-center gap-3">
          <span className={keterangan}>Stok</span>
          <span className="text-isi-tebal font-isi-tebal text-teks-kedua">Belum diisi</span>
        </div>
      </>
    );
  }
  if (usulan.jenis === "hapus") {
    const satuan = barang ? satuanUtama(barang) : null;
    return (
      <>
        <span className="text-label font-label text-habis">Hapus barang</span>
        <span className="text-harga font-harga text-teks">{barang?.nama}</span>
        {satuan ? (
          <div className="flex w-full items-center gap-3">
            <span className={keterangan}>Harga {perSatuan(satuan)}</span>
            <span className="text-harga font-harga text-teks">{rupiah(satuan.harga)}</span>
          </div>
        ) : null}
        <span className="text-isi font-isi text-teks-kedua">
          Barang hilang dari daftar harga. Riwayat penjualannya tetap ada.
        </span>
      </>
    );
  }
  const satuan = barang?.satuan.find((s) => s.id === usulan.satuanId);
  return (
    <>
      <span className="text-label font-label text-utama">Ubah harga</span>
      <span className="text-harga font-harga text-teks">
        {barang?.nama}
        {satuan ? `, ${labelSatuan(satuan)}` : ""}
      </span>
      <div className="flex w-full items-center gap-3">
        <span className={keterangan}>Harga sekarang</span>
        <span className="text-harga font-harga text-teks-kedua">{rupiah(satuan?.harga ?? usulan.lama)}</span>
      </div>
      <div className="flex w-full items-center gap-3">
        <span className="min-w-0 grow basis-0 text-isi-tebal font-isi-tebal text-teks">Menjadi</span>
        <span className="text-angka-sedang font-angka-sedang text-utama">{rupiah(usulan.baru)}</span>
      </div>
      <span className="text-isi font-isi text-teks-kedua">Harga satuan lain tidak berubah.</span>
    </>
  );
}

interface LembarPerbaikiProps {
  usulan: Usulan;
  daftar: Barang[];
  onSimpan: (usulan: Usulan) => void;
  onTutup: () => void;
}

function LembarPerbaiki({ usulan, daftar, onSimpan, onTutup }: LembarPerbaikiProps) {
  if (usulan.jenis === "hapus") return null;
  const harga = (teks: string | undefined) => bacaRupiah(teks ?? "") ?? 0;
  const susun = (nilai: string[]): Usulan =>
    usulan.jenis === "tambah"
      ? { ...usulan, nama: (nilai[0] ?? "").trim(), harga: harga(nilai[1]) }
      : { ...usulan, baru: harga(nilai[0]) };
  return (
    <LembarKetik
      judul="Perbaiki dulu"
      isian={
        usulan.jenis === "tambah"
          ? [
              { label: "Nama barang", petunjuk: "Ketik nama barang", awal: usulan.nama },
              { label: `Harga per ${usulan.satuan}`, jenis: "rupiah", petunjuk: "Ketik harga", awal: rupiah(usulan.harga) },
            ]
          : [{ label: "Harga baru", jenis: "rupiah", petunjuk: "Ketik harga", awal: rupiah(usulan.baru) }]
      }
      tombol="Pakai ini"
      periksa={(nilai) => halangan(susun(nilai), daftar)}
      onSimpan={(nilai) => {
        onSimpan(susun(nilai));
        onTutup();
      }}
      onTutup={onTutup}
    />
  );
}

/**
 * Pemilik harus melihat seluruh perubahan sebelum Ya bisa ditekan: garis atas dan
 * garis bawah kartu masing-masing pernah tampil. null = belum diketahui.
 */
function useTerlihatUtuh(usulan: Usulan) {
  const atas = useRef<HTMLSpanElement>(null);
  const bawah = useRef<HTMLSpanElement>(null);
  const [dilihat, setDilihat] = useState<{ usulan: Usulan; utuh: boolean } | null>(null);

  useEffect(() => {
    const ujung = [atas.current, bawah.current].filter((x) => x !== null);
    const pernah = new Set<Element>();
    const pengamat = new IntersectionObserver((catatan) => {
      for (const c of catatan) if (c.isIntersecting && c.intersectionRatio > 0) pernah.add(c.target);
      setDilihat({ usulan, utuh: pernah.size === ujung.length });
      if (pernah.size === ujung.length) pengamat.disconnect();
    });
    ujung.forEach((x) => pengamat.observe(x));
    return () => pengamat.disconnect();
  }, [usulan]);

  // Usulan yang baru diperbaiki harus dilihat lagi.
  return { atas, bawah, terlihat: dilihat?.usulan === usulan ? dilihat.utuh : null };
}
