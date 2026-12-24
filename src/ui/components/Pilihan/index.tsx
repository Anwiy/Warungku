"use client";
import { jadikanTombol } from "../../jadikanTombol";
import { Pilihan as PilihanComponent } from "./Pilihan";

/** Bisa ditekan lewat papan ketik dan dikenali pembaca layar. */
export const Pilihan = jadikanTombol(PilihanComponent, (p) => ({ "aria-pressed": p.dipilih ?? false }));
