"use client";
import { jadikanTombol } from "../../jadikanTombol";
import { TombolJumlah as TombolJumlahComponent } from "./TombolJumlah";

/** Bisa ditekan lewat papan ketik dan dikenali pembaca layar. */
export const TombolJumlah = jadikanTombol(TombolJumlahComponent, (p) => ({ "aria-label": p.jenis === "kurang" ? "Kurangi" : "Tambah" }));
