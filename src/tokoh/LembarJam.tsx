// Lembar pemeran cerita jam: semua tokoh utuh, uji siluet, dan tiga sisi Arfiy dengan rompinya.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Barisan, fontFamily, Judul, LATAR } from "./LembarTokoh";
import { ARFIY_ROMPI, PEMERAN_JAM } from "./jam";

const J = 1.0, x = (i: number) => (i - 4) * J, S = 205, rompi = { nama: "", peran: "", umur: 17, rupa: ARFIY_ROMPI, wajah: { senyum: 0.9, alis: 0.4 } };
export const LembarJam: React.FC = () => (
  <AbsoluteFill style={{ background: LATAR }}>
    <div style={{ position: "absolute", top: 105 }}><Barisan lebar={1920} tinggiPx={480} skala={S} tengah={1.0} isi={PEMERAN_JAM.map((t, i) => ({ t, x: x(i), tampak: "depan" as const }))} /></div>
    <Judul teks="Pemeran: Kenapa Semua Jam di Kampung Ini Telat 10 Menit?" sub="" />
    {PEMERAN_JAM.map((t, i) => <div key={t.nama} style={{ position: "absolute", top: 585, left: 960 + x(i) * S - 110, width: 220, textAlign: "center", fontFamily, color: "#17110f" }}><div style={{ fontSize: 25, fontWeight: 800 }}>{t.nama}</div><div style={{ fontSize: 19, fontWeight: 600, opacity: 0.75 }}>{t.peran}</div></div>)}
    <div style={{ position: "absolute", top: 690, left: 30 }}><Barisan siluet lebar={1130} tinggiPx={340} skala={122} tengah={1.12} isi={PEMERAN_JAM.map((t, i) => ({ t, x: x(i), tampak: "depan" as const }))} /></div>
    <div style={{ position: "absolute", top: 655, left: 1180 }}><Barisan lebar={710} tinggiPx={385} skala={190} tengah={0.92} isi={(["depan", "samping", "belakang"] as const).map((s, i) => ({ t: rompi, x: (i - 1) * 1.15, tampak: s }))} /></div>
    <div style={{ position: "absolute", top: 1036, left: 30, width: 1130, textAlign: "center", fontFamily, fontSize: 22, fontWeight: 800, color: "#17110f" }}>Uji siluet</div>
    <div style={{ position: "absolute", top: 1036, left: 1180, width: 710, textAlign: "center", fontFamily, fontSize: 22, fontWeight: 800, color: "#17110f" }}>Arfiy: Petugas Waktu (depan, samping, belakang)</div>
  </AbsoluteFill>
);
/** Empat-lima tokoh dari dekat untuk memeriksa pakaian. */
export const LembarJamDekat: React.FC<{ dari: number; sampai: number; belakang?: boolean }> = ({ dari, sampai, belakang }) => { const isi = PEMERAN_JAM.slice(dari, sampai); return <AbsoluteFill style={{ background: LATAR }}><Barisan lebar={1920} tinggiPx={1080} skala={430} tengah={1.12} isi={isi.map((t, i) => ({ t, x: (i - (isi.length - 1) / 2) * 0.9, tampak: belakang ? "belakang" : "depan" }))} /></AbsoluteFill>; };
