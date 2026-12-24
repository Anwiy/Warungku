"use client";
import { jadikanTombol } from "../../jadikanTombol";
import { TabMenu as TabMenuComponent } from "./TabMenu";

/** Bisa ditekan lewat papan ketik dan dikenali pembaca layar. */
export const TabMenu = jadikanTombol(TabMenuComponent, (p) => ({ role: "link", "aria-current": p.aktif ? "page" : undefined }));
