import { useCallback, useEffect, useRef, useState } from "react";
import { setelanKini } from "@/data/setelan";
import { LAJU_SUARA } from "@/logika/setelan";

const mesin = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
const bahasaIndonesia = (v: SpeechSynthesisVoice) => /^(id|in)([-_]|$)/i.test(v.lang);

/**
 * Membacakan `kalimat`. Kalimatnya selalu tampil di layar selama `aktif`.
 * Kalau HP tidak punya suara Indonesia, kalimatnya tetap tampil sampai Berhenti ditekan.
 */
export function useBacakan(kalimat: string) {
  const [aktif, setAktif] = useState(false);
  const ucapan = useRef<SpeechSynthesisUtterance | null>(null);

  const berhenti = useCallback(() => {
    if (ucapan.current) mesin?.cancel();
    ucapan.current = null;
    setAktif(false);
  }, []);

  // Sebagian HP baru memuat daftar suara setelah diminta sekali.
  useEffect(() => void mesin?.getVoices(), []);

  // Berhenti kalau angkanya berubah atau layar ditutup.
  useEffect(() => berhenti, [kalimat, berhenti]);

  const mulai = () => {
    berhenti();
    setAktif(true);
    if (!mesin) return;
    const daftar = mesin.getVoices();
    const suara = daftar.find(bahasaIndonesia);
    if (daftar.length && !suara) return;
    const u = new SpeechSynthesisUtterance(kalimat);
    u.lang = "id-ID";
    u.rate = LAJU_SUARA[setelanKini().suara];
    if (suara) u.voice = suara;
    u.onend = () => {
      if (ucapan.current !== u) return;
      ucapan.current = null;
      setAktif(false);
    };
    ucapan.current = u;
    mesin.speak(u);
  };

  return { aktif, kalimat, mulai, berhenti };
}

export type Bacakan = ReturnType<typeof useBacakan>;
