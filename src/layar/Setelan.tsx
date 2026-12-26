import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { KotakSuara, TombolBacakan } from "@/bagian/KotakSuara";
import { Layar } from "@/bagian/Layar";
import { MenuBawah } from "@/bagian/MenuBawah";
import { useBacakan } from "@/bagian/useBacakan";
import { ubahSetelan, useSetelan } from "@/data/setelan";
import { useToko } from "@/data/Toko";
import type { KecepatanSuara, Tema, UkuranTeks } from "@/logika/setelan";
import { kalimatTotal } from "@/logika/terbilang";
import { BarisMenu, Daftar } from "@/ui/components/Baris";
import { Deret, type PilihanDeret } from "@/ui/components/Pilihan";
import { SetelanData } from "./SetelanData";
import { SetelanKeluar } from "./SetelanKeluar";

const UKURAN: PilihanDeret<UkuranTeks>[] = [
  { nilai: "biasa", label: "Biasa" },
  { nilai: "besar", label: "Besar", classLabel: "text-angka-kecil" },
];
const TAMPILAN: PilihanDeret<Tema>[] = [
  { nilai: "gelap", label: "Gelap", ikon: "gelap" },
  { nilai: "terang", label: "Terang", ikon: "terang" },
  { nilai: "ikut", label: "Ikut HP", ikon: "hp" },
];
const KECEPATAN: PilihanDeret<KecepatanSuara>[] = [
  { nilai: "pelan", label: "Pelan" },
  { nilai: "biasa", label: "Biasa" },
];
const CONTOH = kalimatTotal(24_500);

/** Pilihan untuk HP ini, HP yang terhubung, dan keluar. */
export function Setelan() {
  const { server } = useToko();
  const pindah = useNavigate();
  const setelan = useSetelan();
  const suara = useBacakan(CONTOH);
  const [tanyaKeluar, setTanyaKeluar] = useState(false);

  // Kotak kalimatnya mengambil tempat di bawah; di HP kecil tombol Berhenti bisa tertutup.
  const bagianSuara = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (suara.aktif) bagianSuara.current?.scrollIntoView({ block: "nearest" });
  }, [suara.aktif]);

  const ubahKecepatan = (kecepatan: KecepatanSuara) => {
    ubahSetelan({ suara: kecepatan });
    if (suara.aktif) suara.mulai(); // Diulang dari awal dengan kecepatan yang baru.
  };

  return (
    <Layar
      judul="Setelan"
      classIsi="gap-5"
      suara={<KotakSuara suara={suara} />}
      kaki={<MenuBawah aktif="setelan" />}
      lembar={server && tanyaKeluar ? <SetelanKeluar server={server} onTutup={() => setTanyaKeluar(false)} /> : null}
    >
      <section className="flex w-full flex-none flex-col gap-1">
        <h2 className="w-full text-isi-tebal break-words text-teks">
          {server ? server.sesi.warung.nama : "Warung contoh"}
        </h2>
        <p className="w-full text-isi break-words text-teks-kedua">
          {server
            ? `${server.sesi.saya.nama}, ${server.sesi.saya.peran === "pemilik" ? "Pemilik" : "Pembantu"}`
            : "Semua data di sini hanya contoh, dan hanya ada di HP ini."}
        </p>
      </section>

      <div className="flex w-full flex-none flex-col gap-7 border-t border-garis pt-5">
        {server ? <p className="-mb-3 text-isi text-teks-kedua">Pilihan ini hanya untuk HP ini.</p> : null}
        <Bagian judul="Ukuran tulisan">
          <Deret label="Ukuran tulisan" pilihan={UKURAN} nilai={setelan.teks} onPilih={(teks) => ubahSetelan({ teks })} />
        </Bagian>
        <Bagian judul="Tampilan">
          <Deret label="Tampilan" pilihan={TAMPILAN} nilai={setelan.tema} onPilih={(tema) => ubahSetelan({ tema })} />
          <p className="text-isi text-teks-kedua">Di tempat silau, Terang lebih jelas.</p>
        </Bagian>
        <div ref={bagianSuara} className="scroll-mb-4">
          <Bagian judul="Kecepatan suara">
            <Deret label="Kecepatan suara" pilihan={KECEPATAN} nilai={setelan.suara} onPilih={ubahKecepatan} />
            <div className="flex w-full flex-col pt-1 *:min-h-14 *:rounded-sedang">
              <TombolBacakan suara={suara} label="Coba dengar" />
            </div>
          </Bagian>
        </div>
      </div>

      {server ? (
        <Daftar className="border-t border-garis">
          <BarisMenu ikon="hp" label="HP yang terhubung" onClick={() => void pindah("/hp")} />
          <SetelanData server={server} />
          <BarisMenu ikon="keluar" label="Keluar" tanpaPanah onClick={() => setTanyaKeluar(true)} />
        </Daftar>
      ) : null}
    </Layar>
  );
}

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="flex w-full flex-none flex-col gap-2">
      <h3 className="text-isi-tebal text-teks">{judul}</h3>
      {children}
    </section>
  );
}
