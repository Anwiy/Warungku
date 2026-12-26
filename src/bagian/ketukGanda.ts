import { ketukanGanda, type Ketukan } from "@/logika/ketukan";

/**
 * Tombol utama selalu di tempat yang sama, jadi ketukan kedua dari orang yang terbiasa mengetuk dua kali
 * jatuh di tombol layar berikutnya: "Lunas semua" lalu "Ya, sudah lunas", tanpa sempat dibaca.
 * Ketukan seperti itu diabaikan. Mengetuk tombol yang sama berkali-kali (+ + +) tetap dihitung semua.
 */
let akhir: (Ketukan & { tombol: Element }) | null = null;

window.addEventListener(
  "click",
  (e) => {
    // Papan ketik dan pembaca layar tidak punya letak.
    if (!(e.target instanceof Element) || (e.clientX === 0 && e.clientY === 0)) return;
    const kini = { tombol: e.target.closest("button, a") ?? e.target, waktu: e.timeStamp, x: e.clientX, y: e.clientY };
    const lalu = akhir;
    akhir = kini;
    if (!lalu || lalu.tombol === kini.tombol || !ketukanGanda(lalu, kini)) return;
    const layarBerganti = !lalu.tombol.isConnected || lalu.tombol.closest("[inert]") !== null;
    if (!layarBerganti) return;
    akhir = { ...kini, tombol: lalu.tombol }; // Ketukan ketiga yang menyusul juga diabaikan.
    e.preventDefault();
    e.stopPropagation();
  },
  true,
);
