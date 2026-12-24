"use client";
import { jadikanTombol } from "../../jadikanTombol";
import { TombolKecil as TombolKecilComponent } from "./TombolKecil";

/** Bisa ditekan lewat papan ketik dan dikenali pembaca layar. */
export const TombolKecil = jadikanTombol(TombolKecilComponent);
