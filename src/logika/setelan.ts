export type Tema = "gelap" | "terang" | "ikut";
export type UkuranTeks = "biasa" | "besar";
export type KecepatanSuara = "pelan" | "biasa";

/** Pilihan untuk HP ini saja. Tidak dikirim ke server dan tidak ikut ke HP lain. */
export interface Setelan {
  tema: Tema;
  teks: UkuranTeks;
  suara: KecepatanSuara;
}

export const SETELAN_AWAL: Setelan = { tema: "gelap", teks: "biasa", suara: "biasa" };

const BOLEH: { [K in keyof Setelan]: readonly Setelan[K][] } = {
  tema: ["gelap", "terang", "ikut"],
  teks: ["biasa", "besar"],
  suara: ["pelan", "biasa"],
};

/** Yang rusak atau tidak dikenal diganti dengan bawaan, satu per satu. */
export function bacaSetelan(teks: string | null): Setelan {
  let isi: Partial<Record<keyof Setelan, unknown>> = {};
  try {
    const hasil: unknown = JSON.parse(teks ?? "{}");
    if (hasil && typeof hasil === "object") isi = hasil;
  } catch {
    // Pakai bawaan.
  }
  const ambil = <K extends keyof Setelan>(kunci: K): Setelan[K] =>
    BOLEH[kunci].find((x) => x === isi[kunci]) ?? SETELAN_AWAL[kunci];
  return { tema: ambil("tema"), teks: ambil("teks"), suara: ambil("suara") };
}

export function temaTerpakai(tema: Tema, hpTerang: boolean): "gelap" | "terang" {
  if (tema === "ikut") return hpTerang ? "terang" : "gelap";
  return tema;
}

/** Untuk SpeechSynthesisUtterance.rate. */
export const LAJU_SUARA: Record<KecepatanSuara, number> = { pelan: 0.7, biasa: 0.9 };
