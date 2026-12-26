/** Kalau tidak ada yang terfokus, pembaca layar kehilangan tempatnya. Mulai lagi dari judul layar. */
export function fokusKeJudul() {
  if (document.activeElement !== document.body) return;
  const judul = document.querySelector("h1");
  judul?.setAttribute("tabindex", "-1");
  judul?.focus({ preventScroll: true });
}
