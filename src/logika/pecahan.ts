/** Uang kertas dan koin yang beredar, terbesar dulu. */
export const PECAHAN = [100_000, 50_000, 20_000, 10_000, 5_000, 2_000, 1_000, 500, 200, 100] as const;
export type Pecahan = (typeof PECAHAN)[number];

/** Ada uang kertasnya: 5.000 ya, 25.000 dan 500 tidak. */
export const adalahKertas = (n: number) => n >= 1_000 && PECAHAN.some((p) => p === n);

export interface Lembar {
  nilai: Pecahan;
  banyak: number;
}

/**
 * Rp25.500 -> 20.000, 5.000, dan 500: susunan dengan lembar paling sedikit.
 * null kalau tidak bisa pas dengan uang yang beredar, mis. Rp8.425.
 */
export function pecahUang(jumlah: number): Lembar[] | null {
  if (!Number.isSafeInteger(jumlah) || jumlah <= 0) return null;
  let sisa = jumlah;
  const hasil: Lembar[] = [];
  for (const nilai of PECAHAN) {
    const banyak = Math.floor(sisa / nilai);
    if (banyak) hasil.push({ nilai, banyak });
    sisa %= nilai;
  }
  return sisa ? null : hasil;
}
