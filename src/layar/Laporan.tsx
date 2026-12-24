import { useNavigate } from "react-router";
import { MenuBawah } from "@/bagian/MenuBawah";
import { Layar } from "@/bagian/Layar";
import { useToko } from "@/data/Toko";
import { angka, bulanPendek, jam, juta, namaBulan, ringkasBelanja, rupiah } from "@/logika/format";
import { empatBulan, palingLaku, penjualanHari, totalPenjualan } from "@/logika/laporan";
import { NAMA_CARA } from "@/logika/pembayaran";
import type { Penjualan } from "@/logika/tipe";
import { twClassNames } from "@/ui/utils";

const BAGIAN = [
  { id: "ringkasan", label: "Ringkasan", ke: "/laporan" },
  { id: "riwayat", label: "Riwayat", ke: "/laporan/riwayat" },
] as const;

/** Layar 11 dan 12. */
export function Laporan({ bagian }: { bagian: (typeof BAGIAN)[number]["id"] }) {
  const pindah = useNavigate();
  return (
    <Layar judul="Laporan" kaki={<MenuBawah aktif="laporan" />}>
      <div className="flex h-[60px] w-full flex-none items-center gap-1 rounded-besar border border-solid border-garis bg-kartu px-1 py-1">
        {BAGIAN.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={b.id === bagian}
            className={twClassNames(
              "flex h-full grow basis-0 cursor-pointer items-center justify-center rounded-xl text-isi-tebal font-isi-tebal text-teks transition-all duration-150 active:scale-95 active:bg-utama-muda",
              b.id === bagian && "bg-utama text-kartu active:bg-utama-tekan",
            )}
            onClick={() => b.id !== bagian && void pindah(b.ke, { replace: true })}
          >
            {b.label}
          </button>
        ))}
      </div>
      {bagian === "ringkasan" ? <Ringkasan /> : <Riwayat />}
    </Layar>
  );
}

const TINGGI_BATANG = 81;

function Ringkasan() {
  const toko = useToko();
  const sekarang = new Date().toISOString();
  const bulan = empatBulan(toko, sekarang);
  const ini = bulan[3]!;
  const lalu = bulan[2]!;
  const selisih = ini.total - lalu.total;
  const tertinggi = Math.max(1, ...bulan.map((b) => b.total));
  const laku = palingLaku(toko, sekarang);

  return (
    <>
      <div className="flex w-full flex-none flex-col items-start gap-2.5 rounded-besar bg-kartu px-4 py-3.5">
        <div className="flex w-full flex-col items-start">
          <h2 className="text-isi-tebal font-isi-tebal text-teks">Penjualan {namaBulan(ini.bulan)}</h2>
          <span className="text-angka-sedang font-angka-sedang text-teks">{rupiah(ini.total)}</span>
          <span className={twClassNames("text-isi font-isi text-teks-kedua", selisih > 0 && "text-utama")}>
            {selisih === 0
              ? `Sama dengan ${namaBulan(lalu.bulan)}`
              : `${selisih > 0 ? "Naik" : "Turun"} ${rupiah(Math.abs(selisih))} dari ${namaBulan(lalu.bulan)}`}
          </span>
        </div>
        <div className="flex w-full items-end gap-3.5 sempit:gap-2">
          {bulan.map((b) => (
            <div key={b.bulan} className="flex grow basis-0 flex-col items-center gap-1">
              <span
                className={twClassNames(
                  "whitespace-nowrap text-label font-label text-teks-kedua",
                  b === ini && "text-utama",
                )}
              >
                {juta(b.total)}
              </span>
              <div
                aria-hidden="true"
                className={twClassNames("w-full flex-none rounded-kecil bg-garis", b === ini && "bg-utama")}
                style={{ height: Math.max(4, Math.round((b.total / tertinggi) * TINGGI_BATANG)) }}
              />
              <span className="text-label font-label text-teks">{bulanPendek(b.bulan)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex w-full flex-none flex-col items-start gap-2 rounded-besar bg-kartu px-4 py-3.5">
        <h2 className="text-harga font-harga text-teks">Paling laku bulan ini</h2>
        {laku.length ? (
          laku.map((l, i) => (
            <div key={`${l.nama}|${l.satuan}`} className="flex w-full items-center gap-3">
              <span className="min-w-0 grow basis-0 text-isi-tebal font-isi-tebal text-teks">
                {i + 1}. {l.nama}
              </span>
              <span className="flex-none text-isi font-isi text-teks-kedua">
                {angka(l.jumlah)} {l.satuan}
              </span>
            </div>
          ))
        ) : (
          <p className="text-isi font-isi text-teks-kedua">Belum ada penjualan bulan ini.</p>
        )}
      </div>
    </>
  );
}

const WARNA_CARA: Record<Penjualan["cara"], string> = {
  cash: "bg-utama-muda text-utama",
  qris: "bg-garis text-teks",
  hutang: "bg-hutang-muda text-hutang",
};

function Riwayat() {
  const toko = useToko();
  const daftar = penjualanHari(toko, new Date().toISOString());

  return (
    <>
      <div className="flex w-full flex-none items-center gap-3">
        <h2 className="grow basis-0 text-harga font-harga text-teks">Hari ini</h2>
        <span className="text-harga font-harga text-teks">{rupiah(totalPenjualan(daftar))}</span>
      </div>
      {daftar.length ? null : (
        <p className="text-isi font-isi text-teks-kedua">Belum ada penjualan hari ini.</p>
      )}
      {daftar.map((p) => {
        const orang = toko.pelanggan.find((x) => x.id === p.pelangganId)?.nama;
        return (
          <div key={p.id} className="flex w-full flex-none items-center gap-3 rounded-besar bg-kartu px-4 py-3">
            <div className="flex min-w-0 grow basis-0 flex-col items-start">
              <span className="text-isi font-isi text-teks-kedua">
                {jam(p.waktu)}
                {orang ? `, ${orang}` : ""}
              </span>
              <span className="text-isi-tebal font-isi-tebal text-teks">{ringkasBelanja(p.baris)}</span>
            </div>
            <div className="flex flex-none flex-col items-end gap-1">
              <span
                className={twClassNames(
                  "text-harga font-harga text-teks",
                  p.dibatalkan && "text-teks-kedua line-through",
                )}
              >
                {rupiah(p.total)}
              </span>
              <span
                className={twClassNames(
                  "rounded-kecil px-2.5 py-[3px] text-label font-label",
                  p.dibatalkan ? "bg-habis-muda text-habis" : WARNA_CARA[p.cara],
                )}
              >
                {p.dibatalkan ? "Dibatalkan" : NAMA_CARA[p.cara]}
              </span>
            </div>
          </div>
        );
      })}
    </>
  );
}
