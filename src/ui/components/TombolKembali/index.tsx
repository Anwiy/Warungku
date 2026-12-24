"use client";
import { jadikanTombol } from "../../jadikanTombol";
import { TombolKembali as TombolKembaliComponent } from "./TombolKembali";

/** Bisa ditekan lewat papan ketik dan dikenali pembaca layar. */
export const TombolKembali = jadikanTombol(TombolKembaliComponent, () => ({ "aria-label": "Kembali" }));
