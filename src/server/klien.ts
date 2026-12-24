import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const kunci = import.meta.env.VITE_SUPABASE_KEY as string | undefined;

/** null = belum ada server, aplikasi memakai data contoh. */
export const supabase =
  url && kunci
    ? createClient(url, kunci, {
        auth: { flowType: "pkce", storageKey: "warung-masuk" },
        // Sinyal HP bisa menggantung lama; lebih baik dianggap tidak ada internet.
        global: { fetch: (alamat, isi) => fetch(alamat, { ...isi, signal: AbortSignal.timeout(15_000) }) },
      })
    : null;
