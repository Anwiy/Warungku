export interface Ketukan {
  /** Milidetik. */
  waktu: number;
  x: number;
  y: number;
}

/** Dua ketukan secepat dan sedekat ini adalah satu ketukan ganda, bukan dua keputusan. */
const JEDA = 500;
const JARAK = 24;

export function ketukanGanda(lalu: Ketukan, kini: Ketukan): boolean {
  return kini.waktu - lalu.waktu <= JEDA && Math.hypot(kini.x - lalu.x, kini.y - lalu.y) <= JARAK;
}
