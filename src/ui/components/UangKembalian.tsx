import { rupiah } from "@/logika/format";
import { adalahKertas, pecahUang } from "@/logika/pecahan";
import { twClassNames } from "../utils";
import { Uang } from "./Uang";

/** Sampai sekian macam, uangnya besar dan bertumpuk. Lebih dari itu lebih kecil dan berbaris rapi. */
const PALING_BANYAK_BERTUMPUK = 3;

/**
 * Letak uang bertumpuk, menurut berapa macam uang kertasnya. Angkanya di kiri bawah,
 * jadi yang di atasnya hanya boleh menutupi pinggir kanan. Yang terlebar "100.000", selalu paling kiri.
 */
const BERTUMPUK: Record<number, { kertas: string; letakKertas: string[]; letakKoin: string[] }> = {
  0: { kertas: "", letakKertas: [], letakKoin: ["", "mt-2 ml-1", "ml-1"] },
  1: {
    kertas: "h-20 w-43",
    letakKertas: ["-rotate-3"],
    letakKoin: ["-mt-4 -ml-7", "mt-1 -ml-2"],
  },
  2: {
    kertas: "h-20 w-42 text-[38px]",
    letakKertas: ["-rotate-4", "mt-2 -ml-7.5 rotate-3"],
    letakKoin: ["-mt-4 -ml-13.5"],
  },
  3: {
    kertas: "h-17 px-2.5 text-[30px]",
    letakKertas: ["mt-1 w-[36%] -rotate-3", "mt-3 -ml-[2%] w-[36%] rotate-2", "-ml-[6%] w-[36%] -rotate-2"],
    letakKoin: [],
  },
};

/**
 * Kembalian sebagai uang yang harus diambil dari laci. Pasang di dalam .kertas.
 * Kosong kalau jumlahnya tidak bisa pas dengan uang yang beredar.
 */
export function UangKembalian({ jumlah, className }: { jumlah: number; className?: string }) {
  const uang = pecahUang(jumlah);
  if (!uang) return null;

  const macamKertas = uang.filter((u) => adalahKertas(u.nilai)).length;
  const tumpuk = uang.length <= PALING_BANYAK_BERTUMPUK ? BERTUMPUK[macamKertas] : undefined;
  const berdua = uang.length === 4;

  return (
    <div
      role="img"
      aria-label={new Intl.ListFormat("id").format(
        uang.map(({ nilai, banyak }) =>
          banyak > 1 ? `${banyak} ${adalahKertas(nilai) ? "lembar" : "koin"} ${rupiah(nilai)}` : rupiah(nilai),
        ),
      )}
      className={twClassNames(
        "flex items-start",
        tumpuk ? macamKertas < 2 && "pl-3" : "flex-wrap items-center gap-x-2 gap-y-3.5",
        className,
      )}
    >
      {uang.map(({ nilai, banyak }, i) => {
        const kertas = adalahKertas(nilai);
        return (
          <span
            key={nilai}
            className={twClassNames(
              "relative flex-none",
              tumpuk ? (kertas ? tumpuk.letakKertas[i] : tumpuk.letakKoin[i - macamKertas])
              : kertas ? (berdua ? "w-[calc(50%-4px)]" : "w-[calc((100%-16px)/3)]")
              : i > macamKertas && "-ml-1",
            )}
          >
            <Uang
              nilai={nilai}
              className={twClassNames(
                kertas ? "shadow-[0_1px_0_rgb(0_0_0/0.25),0_5px_12px_rgb(0_0_0/0.3)]" : "drop-shadow-[0_3px_5px_rgb(0_0_0/0.35)]",
                tumpuk ? kertas && tumpuk.kertas
                : berdua ? (kertas ? "h-15 px-2.5 text-[34px]" : "h-15 w-15 text-[26px]")
                : kertas ? "h-13 px-2 text-[28px] [--muda:0.2]" : "h-12 w-12 text-[22px]",
              )}
            />
            {banyak > 1 ? (
              <span
                className={twClassNames(
                  "absolute -top-3 -left-1 rounded-full bg-teks px-2 font-angka font-semibold text-latar",
                  tumpuk ? "text-[24px] leading-8" : "text-[20px] leading-6",
                )}
              >
                {banyak}×
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
