/** `vite build --mode contoh` menyalakan semuanya, untuk melihat rancangan dengan data contoh. */
const semua = import.meta.env.MODE === "contoh";

/** Saklar fitur. Matikan untuk menyembunyikan fitur yang belum siap. */
export const flags = {
  asisten: semua,
  laporan: semua,
  stok: semua,
};
