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
import { Rupiah } from "@/ui/components/Rupiah";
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
      kanan={<TombolBacakan suara={suara} label="Dengar lagi" />}
      classIsi="gap-5 pendek:gap-2 pendek:pb-3"
      suara={<KotakSuara suara={suara} />}
      lembar={
        perbaiki ? (
          <LembarPerbaiki usulan={usulan} daftar={daftar} onSimpan={setUsulan} onTutup={() => setPerbaiki(false)} />
        ) : null
      }
      bawah={
        <>
          {terlihat === false && !salah ? (
            <p role="status" className="w-full text-center text-isi text-teks">
              Geser ke bawah untuk melihat semuanya.
            </p>
          ) : null}
          {gagal ? <p role="alert" className="w-full text-center text-isi text-habis-teks">{gagal}</p> : null}
          <Tombol
            tipe={usulan.jenis === "hapus" ? "bahaya" : "utama"}
            disabled={!terlihat || salah !== null}
            onClick={() => void setuju()}
          >
            {YA[usulan.jenis]}
          </Tombol>
          <div className="flex w-full gap-3 pendek:gap-2">
            {usulan.jenis === "hapus" ? null : (
              <Tombol tipe="kedua" className="w-auto grow basis-0 px-2" onClick={() => setPerbaiki(true)}>
                Perbaiki dulu
              </Tombol>
            )}
            <Tombol tipe="kedua" className="w-auto grow basis-0 px-2" onClick={kembali}>
              Tidak jadi
            </Tombol>
          </div>
        </>
      }
    >
      {/* Selagi dibacakan di layar pendek, bagian ini mengalah supaya usulannya tetap terlihat utuh. */}
      <div className={twClassNames("flex w-full flex-none flex-col gap-1", suara.aktif && !salah && "pendek:hidden")}>
        <p className="text-isi text-balance text-teks-kedua">“{kalimat}”</p>
        <p role={salah ? "alert" : undefined} className={twClassNames("text-isi-tebal text-balance text-teks", salah && "text-habis-teks")}>
          {salah ?? TANYA[usulan.jenis]}
        </p>
      </div>
      <div
        className={twClassNames(
          "relative flex w-full flex-none flex-col gap-5 rounded-besar border border-garis bg-lembar px-5 pt-4 pb-5 pendek:gap-3 pendek:px-4 pendek:py-4",
          // Tulisan besar di layar pendek: dirapatkan supaya semuanya terlihat tanpa menggeser.
          "pendek:in-data-[teks=besar]:gap-2 pendek:in-data-[teks=besar]:px-3 pendek:in-data-[teks=besar]:py-3",
          usulan.jenis === "hapus" && "bg-habis-redup",
        )}
      >
        <span ref={atas} aria-hidden="true" className="absolute top-0 left-0 h-px w-full" />
        <IsiUsulan usulan={usulan} barang={barang} />
        <span ref={bawah} aria-hidden="true" className="absolute bottom-0 left-0 h-px w-full" />
      </div>
    </Layar>
  );
}

/** Sejuta ke atas tidak muat sebesar itu di HP kecil. */
const ukuranHarga = (n: number) => (n < 1_000_000 ? "besar" : "harga");

function IsiUsulan({ usulan, barang }: { usulan: Usulan; barang: Barang | undefined }) {
  const baris = "flex w-full flex-wrap items-baseline justify-between gap-x-3";
  if (usulan.jenis === "tambah") {
    return (
      <>
        <Kepala jenis="Barang baru" nama={usulan.nama} />
        <div className="flex flex-col">
          <span className="text-isi text-teks-kedua">Harga per {usulan.satuan}</span>
          <Rupiah n={usulan.harga} ukuran={ukuranHarga(usulan.harga)} className="text-utama-teks" />
        </div>
        <div className={twClassNames(baris, "border-t border-garis pt-3 text-isi pendek:pt-2")}>
          <span className="text-teks-kedua">Stok</span>
          <span className="text-teks">Belum diisi</span>
        </div>
      </>
    );
  }
  if (usulan.jenis === "hapus") {
    const satuan = barang ? satuanUtama(barang) : null;
    return (
      <>
        <Kepala jenis="Hapus barang" nama={barang?.nama} merah />
        {satuan ? (
          <div className="flex flex-col">
            <span className="text-isi text-teks-kedua">Harga {perSatuan(satuan)}</span>
            <Rupiah n={satuan.harga} ukuran="harga" className="text-teks" />
          </div>
        ) : null}
        <p className="text-isi text-pretty text-teks">Barang hilang dari daftar harga. Riwayat penjualannya tetap ada.</p>
      </>
    );
  }
  const satuan = barang?.satuan.find((s) => s.id === usulan.satuanId);
  return (
    <>
      <Kepala jenis="Ubah harga" nama={`${barang?.nama ?? usulan.sebutan}${satuan ? `, ${labelSatuan(satuan)}` : ""}`} />
      <div className="flex flex-col gap-1 pendek:gap-0">
        <div className={baris}>
          <span className="text-isi text-teks-kedua">Harga sekarang</span>
          {/* Garis coretnya digambar sendiri: line-through jatuh di bawah "Rp" yang lebih kecil. */}
          <Rupiah
            n={satuan?.harga ?? usulan.lama}
            className="relative text-teks-kedua before:absolute before:-inset-x-1 before:top-[52%] before:h-0.5 before:bg-current"
          />
        </div>
        <div className={baris}>
          <span className="text-isi-tebal text-teks">Menjadi</span>
          {/* Dengan tulisan besar, 56px pas sebaris dengan "Menjadi". */}
          <Rupiah
            n={usulan.baru}
            ukuran={ukuranHarga(usulan.baru)}
            className={twClassNames(
              "ml-auto text-utama-teks",
              usulan.baru < 1_000_000 && "in-data-[teks=besar]:text-angka-total",
            )}
          />
        </div>
      </div>
      <p className="text-isi text-teks-kedua pendek:in-data-[teks=besar]:text-label pendek:in-data-[teks=besar]:font-medium">
        Harga satuan lain tidak berubah.
      </p>
    </>
  );
}

function Kepala({ jenis, nama, merah }: { jenis: string; nama: string | undefined; merah?: boolean }) {
  return (
    <div className="flex flex-col gap-1 pendek:gap-0">
      <span className={merah ? "text-label text-habis-teks" : "text-label text-utama-teks"}>{jenis}</span>
      <span className="text-judul text-teks">{nama}</span>
    </div>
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
