import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { fokusKeJudul } from "./bagian/fokus";
import { flags } from "./flags";
import { Asisten } from "./layar/Asisten";
import { AsistenDengar } from "./layar/AsistenDengar";
import { AsistenIzin } from "./layar/AsistenIzin";
import { AsistenSudah } from "./layar/AsistenSudah";
import { BarangBaru } from "./layar/BarangBaru";
import { BayarCash } from "./layar/BayarCash";
import { BayarHutang } from "./layar/BayarHutang";
import { BayarQris } from "./layar/BayarQris";
import { BayarSebagian } from "./layar/BayarSebagian";
import { Harga } from "./layar/Harga";
import { HpTersambung } from "./layar/HpTersambung";
import { Hutang } from "./layar/Hutang";
import { HutangOrang } from "./layar/HutangOrang";
import { Jual } from "./layar/Jual";
import { Keranjang } from "./layar/Keranjang";
import { KodeHp } from "./layar/KodeHp";
import { Laporan } from "./layar/Laporan";
import { NamaBaru } from "./layar/NamaBaru";
import { PilihJumlah } from "./layar/PilihJumlah";
import { Selesai } from "./layar/Selesai";
import { Setelan } from "./layar/Setelan";
import { UbahHarga } from "./layar/UbahHarga";

export function App() {
  const { pathname } = useLocation();
  useEffect(fokusKeJudul, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<Jual />} />
      <Route path="/pilih/:id" element={<PilihJumlah />} />
      <Route path="/keranjang" element={<Keranjang />} />
      <Route path="/bayar" element={<BayarCash />} />
      <Route path="/bayar/qris" element={<BayarQris />} />
      <Route path="/bayar/hutang" element={<BayarHutang />} />
      <Route path="/bayar/hutang/baru" element={<NamaBaru />} />
      <Route path="/selesai/:id" element={<Selesai />} />
      <Route path="/harga" element={<Harga />} />
      <Route path="/harga/baru" element={<BarangBaru />} />
      <Route path="/harga/:id" element={<UbahHarga />} />
      <Route path="/setelan" element={<Setelan />} />
      <Route path="/hp" element={<HpTersambung />} />
      <Route path="/hp/kode" element={<KodeHp />} />
      <Route path="/hutang" element={<Hutang />} />
      <Route path="/hutang/:id" element={<HutangOrang />} />
      <Route path="/hutang/:id/bayar" element={<BayarSebagian />} />
      {flags.laporan ? (
        <>
          <Route path="/laporan" element={<Laporan bagian="ringkasan" />} />
          <Route path="/laporan/riwayat" element={<Laporan bagian="riwayat" />} />
        </>
      ) : null}
      {flags.asisten ? (
        <>
          <Route path="/asisten" element={<Asisten />} />
          <Route path="/asisten/dengar" element={<AsistenDengar />} />
          <Route path="/asisten/izin" element={<AsistenIzin />} />
          <Route path="/asisten/sudah" element={<AsistenSudah />} />
        </>
      ) : null}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
