import { useSyncExternalStore } from "react";
import { bacaSetelan, temaTerpakai, type Setelan } from "@/logika/setelan";

/** Kunci dan warna ini juga ditulis di index.html, supaya layar tidak berkedip saat dibuka. */
const KUNCI = "warung-setelan";

function muat(): Setelan {
  try {
    return bacaSetelan(localStorage.getItem(KUNCI));
  } catch {
    return bacaSetelan(null);
  }
}

let kini = muat();
const pendengar = new Set<() => void>();
const hpTerang = window.matchMedia("(prefers-color-scheme: light)");

function terapkan() {
  const akar = document.documentElement;
  akar.dataset.tema = temaTerpakai(kini.tema, hpTerang.matches);
  akar.dataset.teks = kini.teks;
  const latar = getComputedStyle(akar).getPropertyValue("--color-latar").trim();
  if (latar) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", latar);
}

terapkan();
hpTerang.addEventListener("change", terapkan);
// Jendela lain dari aplikasi yang sama.
window.addEventListener("storage", (e) => {
  if (e.key !== KUNCI) return;
  kini = muat();
  terapkan();
  pendengar.forEach((p) => p());
});

export const setelanKini = () => kini;

export function ubahSetelan(sebagian: Partial<Setelan>) {
  kini = { ...kini, ...sebagian };
  try {
    localStorage.setItem(KUNCI, JSON.stringify(kini));
  } catch (salah) {
    console.error("Setelan tidak bisa disimpan di HP", salah); // Tetap berlaku sampai aplikasi ditutup.
  }
  terapkan();
  pendengar.forEach((p) => p());
}

function dengarkan(p: () => void) {
  pendengar.add(p);
  return () => void pendengar.delete(p);
}

export const useSetelan = (): Setelan => useSyncExternalStore(dengarkan, setelanKini);
