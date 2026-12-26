import { useCallback, useEffect, useState, type ReactNode } from "react";
import { BrowserRouter } from "react-router";
import { App } from "@/App";
import { Layar } from "@/bagian/Layar";
import { DiDalamToko } from "@/bagian/PitaStatus";
import { lupakanServer } from "@/data/simpanan";
import { PenyediaToko, PenyediaTokoServer } from "@/data/Toko";
import { buatApi, GalatServer, PESAN_LURING, type Api, type Sesi } from "@/server/api";
import { KUNCI_MASUK, supabase } from "@/server/klien";
import { Tombol } from "@/ui/components/Tombol";
import { MasukkanKode } from "./MasukkanKode";
import { Masuk } from "./Masuk";
import { NamaWarung } from "./NamaWarung";

const KUNCI_SESI = "warung-sesi";
const api = supabase ? buatApi(supabase) : null;

function sesiTersimpan(): Sesi | null {
  try {
    const sesi = JSON.parse(localStorage.getItem(KUNCI_SESI) ?? "null") as Sesi | null;
    return sesi?.warung?.id && sesi.saya?.id ? sesi : null;
  } catch {
    return null;
  }
}

function simpanSesi(sesi: Sesi) {
  try {
    localStorage.setItem(KUNCI_SESI, JSON.stringify(sesi));
  } catch (salah) {
    console.error("Sesi tidak bisa disimpan di HP", salah);
  }
}

/** Google mengembalikan kegagalan lewat alamat. Dibaca sekali lalu dibersihkan. */
function gagalGoogle(): string | undefined {
  if (!new URLSearchParams(location.search).has("error")) return undefined;
  history.replaceState(null, "", "/");
  return "Masuk dengan Google tidak berhasil. Coba lagi.";
}

type Keadaan =
  | { jenis: "memuat"; keluar?: boolean }
  | { jenis: "gagal"; pesan: string }
  | { jenis: "masuk"; pesan?: string }
  | { jenis: "kode" }
  | { jenis: "namaWarung" }
  | { jenis: "aplikasi"; sesi: Sesi };

/** Menentukan apakah aplikasi bisa langsung dibuka, atau harus masuk dulu. */
export function Gerbang() {
  return api && supabase ? <GerbangServer api={api} /> : (
    <PenyediaToko>
      <Isi />
    </PenyediaToko>
  );
}

function Isi() {
  return (
    <DiDalamToko value={true}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </DiDalamToko>
  );
}

function GerbangServer({ api }: { api: Api }) {
  // Pernah masuk = langsung terbuka, juga tanpa internet.
  const [keadaan, setKeadaan] = useState<Keadaan>(() => {
    const sesi = sesiTersimpan();
    return sesi ? { jenis: "aplikasi", sesi } : { jenis: "memuat" };
  });

  const buka = useCallback((sesi: Sesi) => {
    simpanSesi(sesi);
    setKeadaan({ jenis: "aplikasi", sesi });
  }, []);

  const keluar = useCallback(async (pesan?: string) => {
    // Tutup aplikasinya dulu, supaya tidak ada yang menyimpan lagi data yang dilupakan.
    setKeadaan({ jenis: "memuat", keluar: true });
    const sesi = sesiTersimpan();
    localStorage.removeItem(KUNCI_SESI);
    // Tanpa internet Supabase bisa mencoba puluhan detik. Keluar dari HP ini tidak menunggunya.
    await Promise.race([
      supabase?.auth.signOut({ scope: "local" }),
      new Promise((selesai) => setTimeout(selesai, 3_000)),
    ]);
    localStorage.removeItem(KUNCI_MASUK);
    // Antrean sengaja tidak dihapus: terkirim kalau HP ini disambungkan lagi ke warung yang sama.
    if (sesi) lupakanServer(localStorage, sesi.warung.id);
    history.replaceState(null, "", "/");
    setKeadaan({ jenis: "masuk", pesan });
  }, []);

  const periksa = useCallback(async () => {
    const adaSesi = sesiTersimpan() !== null;
    if (!adaSesi) setKeadaan({ jenis: "memuat" });
    const pesan = gagalGoogle();
    try {
      const sesi = await api.siapaSaya();
      if (sesi) return buka(sesi);
      if (adaSesi) return void keluar("HP ini sudah tidak tersambung.");
      const { data } = await supabase!.auth.getSession();
      const google = data.session && !data.session.user.is_anonymous;
      setKeadaan(google ? { jenis: "namaWarung" } : { jenis: "masuk", pesan });
    } catch (salah) {
      const jenis = salah instanceof GalatServer ? salah.jenis : "jaringan";
      if (jenis === "keluar") {
        if (adaSesi) void keluar(salah instanceof Error ? salah.message : undefined);
        else setKeadaan({ jenis: "masuk", pesan });
      } else if (!adaSesi) {
        setKeadaan({ jenis: "gagal", pesan: salah instanceof GalatServer ? salah.message : PESAN_LURING });
      }
    }
  }, [api, buka, keluar]);

  useEffect(() => void periksa(), [periksa]);

  switch (keadaan.jenis) {
    case "aplikasi":
      return (
        <PenyediaTokoServer key={keadaan.sesi.warung.id} sesi={keadaan.sesi} api={api} onKeluar={(p) => void keluar(p)}>
          <Isi />
        </PenyediaTokoServer>
      );
    case "masuk":
      return <Masuk pesan={keadaan.pesan} onKode={() => setKeadaan({ jenis: "kode" })} />;
    case "kode":
      return <MasukkanKode api={api} onKembali={() => setKeadaan({ jenis: "masuk" })} onMasuk={buka} />;
    case "namaWarung":
      return <NamaWarung api={api} onKembali={() => void keluar()} onMasuk={buka} />;
    case "gagal":
      return (
        <Pesan bawah={<Tombol onClick={() => void periksa()}>Coba lagi</Tombol>}>{keadaan.pesan}</Pesan>
      );
    case "memuat":
      return <Pesan>{keadaan.keluar ? "Sedang keluar…" : "Membuka aplikasi…"}</Pesan>;
  }
}

function Pesan({ children, bawah }: { children: ReactNode; bawah?: ReactNode }) {
  return (
    <Layar classIsi={bawah ? "justify-end pb-7" : "justify-end pb-[calc(28px+var(--aman-bawah))]"} bawah={bawah}>
      <div role="status">
        <h1 className="text-judul text-teks">{children}</h1>
      </div>
    </Layar>
  );
}
