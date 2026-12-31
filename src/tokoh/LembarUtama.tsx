// Lembar pilihan pakaian tokoh utama dan uji warnanya di berbagai tempat.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Barisan, fontFamily, Judul, LATAR } from "./LembarTokoh";
import { UTAMA } from "./utama";

export const PilihanBaju: React.FC<{ siapa: "pria" | "wanita" }> = ({ siapa }) => {
  const isi = UTAMA[siapa], jarak = 1.42, skala = 415, x = (i: number) => (i - 1) * jarak;
  return (
    <AbsoluteFill style={{ background: LATAR }}>
      <div style={{ position: "absolute", top: 118 }}><Barisan lebar={1920} tinggiPx={840} skala={skala} tengah={0.9} isi={isi.map((t, i) => ({ t, x: x(i), tampak: "depan" as const }))} /></div>
      <Judul teks={`Remaja ${siapa}, 17 tahun`} sub="Pilihan pakaian serbaguna" />
      {isi.map((t, i) => <div key={t.nama} style={{ position: "absolute", top: 950, left: 960 + x(i) * skala - 280, width: 560, textAlign: "center", fontFamily, color: "#17110f" }}><div style={{ fontSize: 36, fontWeight: 800 }}>{t.nama}</div><div style={{ fontSize: 26, fontWeight: 600, opacity: 0.75 }}>{t.peran}</div></div>)}
    </AbsoluteFill>
  );
};

const TEMPAT = [
  { nama: "Kota dan sekolah", latar: "linear-gradient(#a9d8ee 0 62%, #b9b2a6 62%)" },
  { nama: "Alam", latar: "linear-gradient(#bfe3d8 0 35%, #6fa55c 35%)" },
  { nama: "Dalam rumah", latar: "linear-gradient(#efd9b4 0 70%, #b98253 70%)" },
  { nama: "Malam", latar: "linear-gradient(#1d2747 0 68%, #38405f 68%)", terang: true },
];
export const UjiLatar: React.FC = () => (
  <AbsoluteFill>
    {TEMPAT.map((l, i) => (
      <div key={l.nama} style={{ position: "absolute", left: (i % 2) * 960, top: Math.floor(i / 2) * 540, width: 960, height: 540, background: l.latar }}>
        <div style={{ position: "absolute", top: 50 }}><Barisan lebar={960} tinggiPx={490} skala={205} tengah={0.92} isi={[...UTAMA.pria, ...UTAMA.wanita].map((t, k) => ({ t, x: (k - 2.5) * 0.76, tampak: "depan" as const }))} /></div>
        <div style={{ position: "absolute", left: 28, top: 16, fontFamily, fontSize: 32, fontWeight: 800, color: l.terang ? "#fff" : "#17110f" }}>{l.nama}</div>
      </div>
    ))}
  </AbsoluteFill>
);
