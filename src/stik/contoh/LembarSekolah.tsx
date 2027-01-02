// Lembar calon pemeran contoh sekolah: berwarna di atas, siluet hitam di bawah (aturan 33).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { huruf } from "../KlipStik";
import { buatAlat, Ubah } from "../stikAlat";
import { lukis, RUPA, Siapa } from "../TokohKampung";

const A = buatAlat({ baris: [] }, {}, {}), T: Ubah = { tangan: [[-0.35, 0.66], [0.35, 0.66]], senyum: 0.5 };
const ORANG: [Siapa, string, string, Ubah][] = [
  ["arfiy", "Arfiy", "tokoh tetap", { ...T, senyum: 0.8 }],
  ["kepsek", "Bu Kepala Sekolah", "gengsi, tiba-tiba ramah", { ...T, senyum: 0.2, alisMiring: -0.3 }],
  ["danu", "Ketua OSIS", "terlalu resmi", { ...T, alisMiring: -0.5, senyum: 0, jari: ["rapat", "rapat"] }],
  ["mira", "Siswi heboh", "merekam semuanya", { ...T, mulut: 0.7, senyum: 1, tangan: [[-0.44, 1.1], [0.35, 0.66]], jari: ["buka", "genggam"] }],
  ["bayu", "Teman sebangku", "pendiam", { ...T, senyum: -0.1, tangan: [[-0.3, 0.64], [0.3, 0.64]] }],
];
const Teks: React.FC<{ x: number; y: number; uk: number; w?: string; children: React.ReactNode }> = ({ x, y, uk, w = "#fff", children }) => <div style={{ position: "absolute", left: x - 700, width: 1400, top: y, textAlign: "center", fontFamily: "Lilita", fontSize: uk, color: w, WebkitTextStroke: `${uk * 0.24}px #17110f`, paintOrder: "stroke fill" }}>{children}</div>;
export const LembarSekolah: React.FC = () => {
  const r = useRef<HTMLCanvasElement>(null), b = useRef<HTMLCanvasElement>(null), [h] = useState(() => delayRender("lembar"));
  useEffect(() => { huruf().then(() => {
    const e = document.createElement("canvas"); e.width = e.height = 1152; const d = e.getContext("2d")!;
    ORANG.forEach(([n, , , u], i) => { lukis(d, n, A.orang(n, 20, 0, 0, u).s, true); for (const [k, dasar, besar] of [[r.current!, 690, 690], [b.current!, 1056, 320]] as [HTMLCanvasElement, number, number][]) { const g = besar * RUPA[n].u; k.getContext("2d")!.drawImage(e, 210 + i * 375 - g / 2, dasar - g * 0.94, g, g); } });
    continueRender(h); }); }, [h]);
  return <AbsoluteFill style={{ background: "linear-gradient(#cfe3df 0%, #f3e6c8 63%, #e2c79a 63.2%, #efdcb8 100%)" }}>
    <canvas ref={r} width={1920} height={1080} style={{ position: "absolute" }} /><canvas ref={b} width={1920} height={1080} style={{ position: "absolute", filter: "brightness(0)" }} />
    <Teks x={960} y={10} uk={44} w="#ffe14a">CALON PEMERAN SEKOLAH</Teks>
    {ORANG.map(([n, a, s], i) => <React.Fragment key={n}><Teks x={210 + i * 375} y={694} uk={34}>{a}</Teks><Teks x={210 + i * 375} y={736} uk={23} w="#ffe9b0">{s}</Teks></React.Fragment>)}
  </AbsoluteFill>;
};
