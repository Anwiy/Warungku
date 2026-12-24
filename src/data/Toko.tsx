import { createContext, use, useMemo, useRef, useState, type ReactNode } from "react";
import * as K from "@/logika/keranjang";
import { batalkan, jual, type Pembayaran } from "@/logika/pembayaran";
import { sisaHutang } from "@/logika/hutang";
import type { Barang, CaraTerima, Data, PerubahanHarga, Satuan } from "@/logika/tipe";
import { dataContoh } from "./contoh";
import { buatId, muat, simpan } from "./simpanan";

/** Semua perubahan data lewat sini. `lihat` selalu memberi data terbaru, jadi tombol yang ditekan dua kali aman. */
function buatAksi(lihat: () => Data, ganti: (data: Data) => void) {
  const waktu = () => new Date().toISOString();
  const ubah = (sebagian: Partial<Data>) => ganti({ ...lihat(), ...sebagian });
  const ubahBarang = (id: string, isi: Partial<Barang>, riwayat: PerubahanHarga[] = []) =>
    ubah({
      barang: lihat().barang.map((b) => (b.id === id ? { ...b, ...isi } : b)),
      riwayatHarga: [...lihat().riwayatHarga, ...riwayat],
    });

  const simpanBarang = (id: string, satuan: Satuan[], stok: number | null) => {
    const lama = lihat().barang.find((b) => b.id === id);
    if (!lama) return;
    const riwayat = satuan.flatMap((s) => {
      const hargaLama = lama.satuan.find((x) => x.id === s.id)?.harga ?? null;
      return hargaLama === s.harga
        ? []
        : [{ barangId: id, satuanId: s.id, lama: hargaLama, baru: s.harga, waktu: waktu(), oleh: "Pemilik" }];
    });
    ubahBarang(id, { satuan, stok, hargaDiubah: riwayat.length ? waktu() : lama.hargaDiubah }, riwayat);
  };

  return {
    tambahKeranjang: (barang: Barang, jumlah: number, satuan: string, banyak = 1) =>
      ubah({ keranjang: K.tambah(lihat().keranjang, barang, jumlah, satuan, banyak) }),
    ubahBanyak: (id: string, banyak: number) => ubah({ keranjang: K.ubahBanyak(lihat().keranjang, id, banyak) }),
    hapusBaris: (id: string) => ubah({ keranjang: K.hapus(lihat().keranjang, id) }),
    pakaiHargaBaru: () => ubah({ keranjang: K.pakaiHargaBaru(lihat().keranjang, lihat().barang) }),

    /** Nomor penjualan, atau null kalau tidak ada yang disimpan. */
    jual: (bayar: Pembayaran): string | null => {
      const id = buatId();
      const baru = jual(lihat(), bayar, id, waktu());
      if (!baru) return null;
      ganti(baru);
      return id;
    },
    batalkanPenjualan: (id: string) => ganti(batalkan(lihat(), id, waktu())),

    tambahPelanggan: (nama: string, wa: string): string => {
      const id = buatId();
      ubah({ pelanggan: [...lihat().pelanggan, { id, nama, wa }] });
      return id;
    },
    bayarHutang: (pelangganId: string, jumlah: number, cara: CaraTerima) => {
      if (jumlah <= 0 || jumlah > sisaHutang(lihat(), pelangganId)) return;
      ubah({ bayaran: [...lihat().bayaran, { id: buatId(), pelangganId, waktu: waktu(), jumlah, cara }] });
    },

    tambahBarang: (nama: string, satuan: string, harga: number): string => {
      const id = buatId();
      const s: Satuan = { id: buatId(), jumlah: 1, nama: satuan, harga };
      const barang: Barang = {
        id, nama, satuan: [s], satuanUtama: s.id, stok: null, stokMinimum: 5, hargaDiubah: waktu(), dihapus: false,
      };
      ubah({
        barang: [barang, ...lihat().barang],
        riwayatHarga: [...lihat().riwayatHarga, { barangId: id, satuanId: s.id, lama: null, baru: harga, waktu: waktu(), oleh: "Pemilik" }],
      });
      return id;
    },
    simpanBarang,
    ubahHarga: (id: string, satuanId: string, harga: number) => {
      const b = lihat().barang.find((x) => x.id === id);
      if (b) simpanBarang(id, b.satuan.map((s) => (s.id === satuanId ? { ...s, harga } : s)), b.stok);
    },
    hapusBarang: (id: string) => ubahBarang(id, { dihapus: true }),
    pulihkanBarang: (id: string) => ubahBarang(id, { dihapus: false }),
  };
}

type Toko = Data & { aksi: ReturnType<typeof buatAksi> };
const Konteks = createContext<Toko | null>(null);

function muatAwal(): Data {
  const ada = muat(localStorage);
  if (ada) return ada;
  const baru = dataContoh(new Date().toISOString());
  simpan(localStorage, baru);
  return baru;
}

export function PenyediaToko({ children }: { children: ReactNode }) {
  const [data, setData] = useState(muatAwal);
  const terbaru = useRef(data);
  const aksi = useMemo(
    () =>
      buatAksi(
        () => terbaru.current,
        (baru) => {
          terbaru.current = baru;
          simpan(localStorage, baru);
          setData(baru);
        },
      ),
    [],
  );
  const toko = useMemo(() => ({ ...data, aksi }), [data, aksi]);
  return <Konteks value={toko}>{children}</Konteks>;
}

export function useToko(): Toko {
  const toko = use(Konteks);
  if (!toko) throw new Error("useToko dipakai di luar PenyediaToko");
  return toko;
}
