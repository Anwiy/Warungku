import { createContext, use, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Data } from "@/logika/tipe";
import { buatAntrean, type Kiriman } from "@/server/antrean";
import type { Api, Sesi } from "@/server/api";
import { dataKosong, gabung } from "@/server/gabung";
import { buatSinkron, type StatusSinkron } from "@/server/sinkron";
import { buatAksi, type Aksi } from "./aksi";
import { dataContoh } from "./contoh";
import { muat, muatServer, simpan, simpanServer, type SimpananServer } from "./simpanan";

export interface StatusServer {
  sesi: Sesi;
  api: Api;
  daring: boolean;
  /** Kapan harga terakhir diambil. null = belum pernah, daftar harganya masih kosong. */
  diperbarui: string | null;
  menunggu: Kiriman[];
  ditolak: Kiriman[];
  /** Catatan terakhir tidak bisa disimpan karena memori HP penuh. */
  penuh: boolean;
  /** Keluar dari HP ini. Catatan yang belum terkirim tetap disimpan. */
  keluar: () => void;
}

/** `server` null = memakai data contoh. */
type Toko = Data & { aksi: Aksi; server: StatusServer | null };
const Konteks = createContext<Toko | null>(null);

export function useToko(): Toko {
  const toko = use(Konteks);
  if (!toko) throw new Error("useToko dipakai di luar PenyediaToko");
  return toko;
}

function muatContoh(): Data {
  const ada = muat(localStorage);
  if (ada) return ada;
  const baru = dataContoh(new Date().toISOString());
  simpan(localStorage, baru);
  return baru;
}

/** Tanpa server: data contoh, semuanya hanya di HP ini. */
export function PenyediaToko({ children }: { children: ReactNode }) {
  const [data, setData] = useState(muatContoh);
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
        { antre: () => true, api: null, segarkan: () => {} },
      ),
    [],
  );
  const toko = useMemo(() => ({ ...data, aksi, server: null }), [data, aksi]);
  return <Konteks value={toko}>{children}</Konteks>;
}

const COBA_LAGI = 20_000;

interface PenyediaTokoServerProps {
  sesi: Sesi;
  api: Api;
  /** HP ini dicabut, atau masuknya sudah tidak berlaku. */
  onKeluar: (pesan?: string) => void;
  children: ReactNode;
}

/** Data warung asli: salinannya di HP, perubahan dikirim ke server. Pasang dengan key = id warung. */
export function PenyediaTokoServer({ sesi, api, onKeluar, children }: PenyediaTokoServerProps) {
  const warungId = sesi.warung.id;
  const [isi, setIsi] = useState<SimpananServer>(
    () => muatServer(localStorage, warungId) ?? { data: dataKosong(), sejak: null, diperbarui: null },
  );
  const terbaru = useRef(isi);
  const [status, setStatus] = useState<StatusSinkron>({ daring: true, menunggu: [], ditolak: [] });
  const [penuh, setPenuh] = useState(false);
  const keluar = useRef(onKeluar);
  keluar.current = onKeluar;
  const segarkan = useRef(() => {});

  const antrean = useMemo(() => buatAntrean(localStorage, warungId), [warungId]);
  const { aksi, ganti } = useMemo(() => {
    const ganti = (baru: SimpananServer) => {
      terbaru.current = baru;
      simpanServer(localStorage, warungId, baru);
      setIsi(baru);
    };
    const aksi = buatAksi(
      () => terbaru.current.data,
      (data) => ganti({ ...terbaru.current, data }),
      {
        antre: (k) => {
          try {
            antrean.tambah(k);
            setPenuh(false);
          } catch (salah) {
            console.error("Antrean tidak bisa disimpan", salah);
            setPenuh(true);
            return false;
          }
          segarkan.current();
          return true;
        },
        api,
        segarkan: () => segarkan.current(),
      },
    );
    return { aksi, ganti };
  }, [api, antrean, warungId]);

  useEffect(() => {
    const sinkron = buatSinkron({
      api,
      antrean,
      sejak: () => terbaru.current.sejak,
      saatData: (baru) =>
        ganti({
          data: gabung(terbaru.current.data, baru, Date.now()),
          sejak: baru.sampai,
          diperbarui: new Date().toISOString(),
        }),
      saatStatus: setStatus,
      saatKeluar: (pesan) => keluar.current(pesan),
    });
    const jalan = () => {
      sinkron.kabari();
      void sinkron.jalankan();
    };
    const terlihat = () => document.visibilityState === "visible" && jalan();
    segarkan.current = jalan;
    jalan();

    const berhentiDengar = api.dengarkan(warungId, jalan);
    // Cadangan kalau sinyal perubahan tidak sampai, dan untuk mencoba lagi sesudah luring.
    const berkala = setInterval(terlihat, COBA_LAGI);
    window.addEventListener("online", jalan);
    window.addEventListener("offline", sinkron.putus);
    document.addEventListener("visibilitychange", terlihat);
    return () => {
      sinkron.tutup();
      segarkan.current = () => {};
      berhentiDengar();
      clearInterval(berkala);
      window.removeEventListener("online", jalan);
      window.removeEventListener("offline", sinkron.putus);
      document.removeEventListener("visibilitychange", terlihat);
    };
  }, [api, antrean, ganti, warungId]);

  const toko = useMemo(
    () => ({ ...isi.data, aksi, server: { sesi, api, ...status, diperbarui: isi.diperbarui, penuh, keluar: () => keluar.current() } }),
    [isi, aksi, sesi, api, status, penuh],
  );
  return <Konteks value={toko}>{children}</Konteks>;
}
