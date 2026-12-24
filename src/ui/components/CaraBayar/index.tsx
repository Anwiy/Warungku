"use client";
import { jadikanTombol } from "../../jadikanTombol";
import { CaraBayar as CaraBayarComponent } from "./CaraBayar";

/** Bisa ditekan lewat papan ketik dan dikenali pembaca layar. */
export const CaraBayar = jadikanTombol(CaraBayarComponent, (p) => ({ "aria-pressed": p.keadaan !== undefined && p.keadaan !== "biasa" }));
