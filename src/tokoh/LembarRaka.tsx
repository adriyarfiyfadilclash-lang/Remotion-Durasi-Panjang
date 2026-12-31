// Lembar tokoh tetap: tiga sisi, ekspresi, dan baju per tema.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Barisan, fontFamily, Judul, LATAR } from "./LembarTokoh";
import { tinggi } from "./pemeran";
import { EKSPRESI, raka, RAKA } from "./raka";

const Label: React.FC<{ x: number; y: number; teks: string; sub?: string }> = ({ x, y, teks, sub }) => <div style={{ position: "absolute", left: x - 260, top: y, width: 520, textAlign: "center", fontFamily, color: "#17110f" }}><div style={{ fontSize: 32, fontWeight: 800 }}>{teks}</div>{sub && <div style={{ fontSize: 24, fontWeight: 600, opacity: 0.75 }}>{sub}</div>}</div>;

export const RakaSisi: React.FC = () => {
  const t = raka("utama", "", ""), skala = 440, x = (i: number) => (i - 1) * 1.36;
  return (
    <AbsoluteFill style={{ background: LATAR }}>
      <div style={{ position: "absolute", top: 118 }}><Barisan lebar={1920} tinggiPx={870} skala={skala} tengah={0.88} isi={(["depan", "samping", "belakang"] as const).map((s, i) => ({ t, x: x(i), tampak: s }))} /></div>
      <Judul teks="Raka, 17 tahun" sub="Tokoh tetap channel" />
      {["Depan", "Samping", "Belakang"].map((n, i) => <Label key={n} x={960 + x(i) * skala} y={990} teks={n} />)}
    </AbsoluteFill>
  );
};
export const RakaEkspresi: React.FC = () => {
  const kepala = tinggi(RAKA.utama) - RAKA.utama.kepala[1] * RAKA.utama.r + 0.05;
  return (
    <AbsoluteFill style={{ background: LATAR }}>
      {[0, 1].map((b) => <div key={b} style={{ position: "absolute", top: 100 + b * 480, height: 410, overflow: "hidden" }}><Barisan lebar={1920} tinggiPx={410} skala={470} tengah={kepala - 0.05} isi={EKSPRESI.slice(b * 4, b * 4 + 4).map(([n, w], i) => ({ t: raka("utama", n, "", w), x: (i - 1.5) * 0.98, tampak: "depan" as const }))} /></div>)}
      <Judul teks="Ekspresi Raka" sub="" />
      {EKSPRESI.map(([n], i) => <Label key={n} x={960 + ((i % 4) - 1.5) * 0.98 * 470} y={512 + Math.floor(i / 4) * 480} teks={n} />)}
    </AbsoluteFill>
  );
};
export const RakaBaju: React.FC = () => {
  const isi = [raka("utama", "Sehari-hari", "main, bertamu, jalan"), raka("sekolah", "Sekolah", "seragam SMA"), raka("acara", "Acara resmi", "kondangan, hari raya"), raka("rumah", "Di rumah", "santai, tidur"), raka("hujan", "Hujan, petualangan", "jas hujan"), raka("olahraga", "Olahraga", "lapangan, lomba")];
  const skala = 352, x = (i: number) => (i - 2.5) * 0.9;
  return (
    <AbsoluteFill style={{ background: LATAR }}>
      <div style={{ position: "absolute", top: 180 }}><Barisan lebar={1920} tinggiPx={740} skala={skala} tengah={0.92} isi={isi.map((t, i) => ({ t, x: x(i), tampak: "depan" as const }))} /></div>
      <Judul teks="Baju Raka mengikuti tema" sub="Wajah, rambut, dan badan selalu sama" />
      {isi.map((t, i) => <Label key={t.nama} x={960 + x(i) * skala} y={935} teks={t.nama} sub={t.peran} />)}
    </AbsoluteFill>
  );
};
