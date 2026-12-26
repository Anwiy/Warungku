import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { Ikon } from "@/bagian/Ikon";
import { MenuBawah } from "@/bagian/MenuBawah";
import { Layar } from "@/bagian/Layar";
import { LembarBawah } from "@/bagian/LembarBawah";
import { useToko, type StatusServer } from "@/data/Toko";
import { angka, bulanPendek, jam, juta, namaBulan, ringkasBelanja, rupiah } from "@/logika/format";
import { saldoHutang } from "@/logika/hutang";
import { empatBulan, palingLaku, penjualanHari, totalPenjualan, type LaporanBulanan } from "@/logika/laporan";
import { NAMA_CARA } from "@/logika/pembayaran";
import type { Penjualan } from "@/logika/tipe";
import { GalatServer, PESAN_LURING } from "@/server/api";
import { Daftar } from "@/ui/components/Baris";
import { Deret } from "@/ui/components/Pilihan";
import { Rupiah } from "@/ui/components/Rupiah";
import { Tombol } from "@/ui/components/Tombol";
import { twClassNames } from "@/ui/utils";

const BAGIAN = [
  { nilai: "ringkasan", label: "Ringkasan" },
  { nilai: "riwayat", label: "Riwayat" },
] as const;
type Bagian = (typeof BAGIAN)[number]["nilai"];

const ALAMAT: Record<Bagian, string> = { ringkasan: "/laporan", riwayat: "/laporan/riwayat" };

/** Layar 11 dan 12. */
export function Laporan({ bagian }: { bagian: Bagian }) {
  const pindah = useNavigate();
  const { penjualan, server } = useToko();
  // Server juga memeriksanya; di sini supaya pembantu tidak melihat tombolnya.
  const pemilik = !server || server.sesi.saya.peran === "pemilik";
  const [ditanya, setDitanya] = useState<string | null>(null);
  const dihapus = penjualan.find((p) => p.id === ditanya); // Bisa sudah hilang, dihapus dari HP pemilik yang lain.
  return (
    <Layar
      judul="Laporan"
      kaki={<MenuBawah aktif="laporan" />}
      lembar={dihapus ? <LembarHapus p={dihapus} onTutup={() => setDitanya(null)} /> : null}
    >
      <Deret
        label="Laporan"
        pilihan={BAGIAN}
        nilai={bagian}
        onPilih={(b) => void pindah(ALAMAT[b], { replace: true })}
      />
      {bagian === "ringkasan" ? <Ringkasan /> : <Riwayat onHapus={pemilik ? setDitanya : null} />}
    </Layar>
  );
}

/** Angka terpenting, di tempat yang sama di kedua bagian. */
function Jumlah({ judul, n, children }: { judul: string; n: number; children?: ReactNode }) {
  return (
    <div className="mt-2 flex w-full flex-none flex-col items-start">
      <h2 className="text-isi-tebal text-teks">{judul}</h2>
      <Rupiah n={n} ukuran="besar" className="text-teks" />
      {children}
    </div>
  );
}

/** Tumpukan uang: lembar 6px berjarak 2px, digeser sedikit bergantian. Dihitung dari bawah. */
const TUMPUKAN = [
  "repeating-linear-gradient(to top, currentColor 0 6px, transparent 6px 24px) 0 100% / calc(100% - 5px) 100% no-repeat",
  "repeating-linear-gradient(to top, transparent 0 8px, currentColor 8px 14px, transparent 14px 24px) 100% 100% / calc(100% - 3px) 100% no-repeat",
  "repeating-linear-gradient(to top, transparent 0 16px, currentColor 16px 22px, transparent 22px 24px) 2px 100% / calc(100% - 6px) 100% no-repeat",
].join(", ");

function Ringkasan() {
  const toko = useToko();
  if (toko.server) return <RingkasanServer server={toko.server} />;
  const sekarang = new Date().toISOString();
  return <IsiRingkasan bulan={empatBulan(toko, sekarang)} laku={palingLaku(toko, sekarang)} />;
}

/** HP hanya menyimpan penjualan dua hari terakhir, jadi angka bulanan dihitung server. */
function RingkasanServer({ server: { api, diperbarui } }: { server: StatusServer }) {
  const [laporan, setLaporan] = useState<LaporanBulanan | null>(null);
  const [salah, setSalah] = useState<string | null>(null);
  const [coba, setCoba] = useState(0);

  // `diperbarui` berganti setiap kali HP selesai sinkron, jadi penjualan baru ikut terhitung.
  useEffect(() => {
    let batal = false;
    api.laporanBulanan().then(
      (baru) => {
        if (batal) return;
        setLaporan(baru);
        setSalah(null);
      },
      (galat: unknown) => {
        if (!batal) setSalah(galat instanceof GalatServer ? galat.message : PESAN_LURING);
      },
    );
    return () => void (batal = true);
  }, [api, diperbarui, coba]);

  if (laporan) return <IsiRingkasan {...laporan} />;
  if (!salah) return <p role="status" className="text-isi text-teks-kedua">Menghitung laporan…</p>;
  return (
    <>
      <p role="alert" className="text-isi text-habis-teks">{salah}</p>
      <Tombol
        tipe="kedua"
        onClick={() => {
          setSalah(null);
          setCoba((n) => n + 1);
        }}
      >
        Coba lagi
      </Tombol>
    </>
  );
}

function IsiRingkasan({ bulan, laku }: LaporanBulanan) {
  const ini = bulan[3]!;
  const lalu = bulan[2]!;
  const selisih = ini.total - lalu.total;
  const tertinggi = Math.max(1, ...bulan.map((b) => b.total));

  return (
    <>
      <Jumlah judul={`Penjualan ${namaBulan(ini.bulan)}`} n={ini.total}>
        <p className={twClassNames("mt-1 text-isi text-teks-kedua", selisih > 0 && "text-utama-teks")}>
          {selisih === 0
            ? `Sama dengan ${namaBulan(lalu.bulan)}`
            : `${selisih > 0 ? "Naik" : "Turun"} ${rupiah(Math.abs(selisih))} dari ${namaBulan(lalu.bulan)}`}
        </p>
      </Jumlah>
      <div className="mt-2 flex w-full flex-none items-end gap-3 [--tinggi:144px] pendek:[--tinggi:96px] sempit:gap-2">
        {bulan.map((b) => (
          <div key={b.bulan} className="flex min-w-0 grow basis-0 flex-col items-center gap-2 text-teks-kedua">
            <span
              className={twClassNames(
                "font-angka text-angka-kecil font-semibold whitespace-nowrap text-teks tabular-nums",
                b === ini && "text-utama-teks",
              )}
            >
              {/* Di bawah Rp50.000, juta() membulatkannya jadi "0 jt". */}
              {b.total > 0 && b.total < 50_000 ? <Rupiah n={b.total} ukuran="kecil" /> : juta(b.total)}
            </span>
            {b.total ? (
              <div
                aria-hidden="true"
                className={twClassNames("min-h-1 w-full flex-none text-tumpuk", b === ini && "text-utama")}
                style={{ height: `calc(${b.total / tertinggi} * var(--tinggi))`, background: TUMPUKAN }}
              />
            ) : (
              <div aria-hidden="true" className="w-full flex-none border-t border-garis" />
            )}
            <span className={twClassNames("text-isi", b === ini && "font-semibold text-teks")}>
              {bulanPendek(b.bulan)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex w-full flex-none flex-col items-start gap-1">
        <h2 className="text-isi-tebal text-teks">Paling laku bulan ini</h2>
        {laku.length ? (
          <Daftar>
            {laku.map((l, i) => (
              <div key={`${l.nama}|${l.satuan}`} className="flex min-h-13 w-full items-center gap-3 py-2 text-isi">
                <span className="min-w-5 flex-none font-angka text-angka-kecil font-semibold text-teks-kedua tabular-nums">
                  {i + 1}
                </span>
                <span className="min-w-0 grow basis-0 text-teks">{l.nama}</span>
                <span className="flex-none text-teks-kedua">
                  {angka(l.jumlah)} {l.satuan}
                </span>
              </div>
            ))}
          </Daftar>
        ) : (
          <p className="text-isi text-teks-kedua">Belum ada penjualan bulan ini.</p>
        )}
      </div>
    </>
  );
}

function LembarHapus({ p, onTutup }: { p: Penjualan; onTutup: () => void }) {
  const toko = useToko();
  const [sibuk, setSibuk] = useState(false);
  const [salah, setSalah] = useState<string | null>(null);
  const orang = p.cara === "hutang" && !p.dibatalkan ? toko.pelanggan.find((x) => x.id === p.pelangganId) : undefined;
  const saldo = orang ? saldoHutang(toko, orang.id) - p.total : 0;

  const hapus = async () => {
    setSibuk(true);
    setSalah(null);
    const gagal = await toko.aksi.hapusPenjualan(p.id);
    if (!gagal) return onTutup();
    setSalah(gagal);
    setSibuk(false);
  };

  return (
    <LembarBawah
      judul="Hapus penjualan ini?"
      keterangan={
        p.dibatalkan
          ? "Penjualan ini sudah dibatalkan. Catatannya akan hilang dari Riwayat dan tidak bisa dikembalikan."
          : `Catatannya hilang dari Riwayat dan ${rupiah(p.total)} tidak dihitung lagi di Laporan. Tidak bisa dikembalikan.`
      }
      onTutup={onTutup}
    >
      <div className="mb-2 flex w-full flex-none flex-col items-start gap-0.5 border-y border-garis py-3">
        <span className="text-isi-tebal text-pretty text-teks">{ringkasBelanja(p.baris)}</span>
        <span className="text-isi text-teks-kedua">
          {jam(p.waktu)}, {NAMA_CARA[p.cara]}, {rupiah(p.total)}
        </span>
        {orang ? (
          <span className="mt-1 text-isi text-hutang-teks">
            {saldo < 0
              ? `${orang.nama} jadi kelebihan bayar ${rupiah(-saldo)}.`
              : `Hutang ${orang.nama} menjadi ${rupiah(saldo)}.`}
          </span>
        ) : null}
      </div>
      {salah ? <p role="alert" className="text-isi text-habis-teks">{salah}</p> : null}
      <Tombol tipe="bahaya" disabled={sibuk} onClick={() => void hapus()}>Ya, hapus</Tombol>
      <Tombol tipe="kedua" onClick={onTutup}>Tidak jadi</Tombol>
    </LembarBawah>
  );
}

/** `onHapus` null = bukan pemilik, tanpa tombol Hapus. */
function Riwayat({ onHapus }: { onHapus: ((id: string) => void) | null }) {
  const toko = useToko();
  const daftar = penjualanHari(toko, new Date().toISOString());

  return (
    <>
      <Jumlah judul="Hari ini" n={totalPenjualan(daftar)} />
      {daftar.length ? (
        <Daftar className="border-t border-garis">
          {daftar.map((p) => {
            const orang = toko.pelanggan.find((x) => x.id === p.pelangganId)?.nama;
            return (
              <div key={p.id} className="flex min-h-22 w-full items-center gap-3 py-3">
                <div className="flex min-w-0 grow basis-0 flex-col items-start gap-0.5">
                  <span className={twClassNames("text-isi-tebal text-pretty text-teks", p.dibatalkan && "text-teks-kedua")}>
                    {ringkasBelanja(p.baris)}
                  </span>
                  <span className="text-isi text-teks-kedua">
                    {jam(p.waktu)}
                    {orang ? `, ${orang}` : ""}
                  </span>
                </div>
                <div className="flex flex-none flex-col items-end">
                  <Rupiah
                    n={p.total}
                    // Bukan line-through: "Rp" yang lebih kecil jadi seperti digarisbawahi.
                    className={twClassNames(
                      "text-teks",
                      p.dibatalkan &&
                        "relative text-teks-kedua after:absolute after:inset-x-0 after:top-1/2 after:h-0.5 after:bg-current",
                    )}
                  />
                  <span
                    className={twClassNames(
                      "text-label text-teks-kedua",
                      p.cara === "hutang" && "text-hutang-teks",
                      p.dibatalkan && "text-habis-teks",
                    )}
                  >
                    {p.dibatalkan ? "Dibatalkan" : NAMA_CARA[p.cara]}
                  </span>
                  {onHapus ? (
                    <button
                      type="button"
                      aria-label={`Hapus ${ringkasBelanja(p.baris)}, jam ${jam(p.waktu)}`}
                      onClick={() => onHapus(p.id)}
                      className="tekan -mr-2 -mb-2 flex min-h-12 items-center justify-center gap-2 rounded-kecil px-2 text-isi font-semibold text-habis-teks active:bg-habis-redup"
                    >
                      <Ikon nama="hapus" />
                      Hapus
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </Daftar>
      ) : (
        <p className="w-full flex-none border-t border-garis pt-5 text-isi text-teks-kedua">Belum ada penjualan hari ini.</p>
      )}
    </>
  );
}
