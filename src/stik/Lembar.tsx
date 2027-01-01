// Gambar periksa gaya 2D: lembar Arfiy, lembar calon pemeran, dan contoh satu gambar film.
import React from "react";
import { AbsoluteFill } from "remotion";
import { KlipStik, Isi } from "./KlipStik";
import { Bola, LapanganDunia } from "./LapanganDunia";
import type { Siapa } from "./TokohKampung";
import { buatAlat, KameraP, Jadi, Orang, Ubah } from "./stikAlat";

const A = buatAlat({ baris: [] }, {}, {});
const satu = (orang: Orang[], kamera: KameraP): Jadi<object> => ({ id: "x", mulai: 0, n: 30, orang: () => orang, benda: () => undefined, kamera: () => kamera, t: () => 0 });
const o = (s: Siapa, x: number, z: number, u: Ubah) => A.orang(s, 20, x, z, u);
const Dunia: Isi<object> = ({ b }) => { void b; return <LapanganDunia />; };
const Teks: React.FC<{ x: number; y: number; uk?: number; w?: string; children: React.ReactNode }> = ({ x, y, uk = 46, w = "#fff", children }) => <div style={{ position: "absolute", left: x - 400, width: 800, top: y, textAlign: "center", fontFamily: "Lilita", fontSize: uk, color: w, WebkitTextStroke: `${uk * 0.24}px #17110f`, paintOrder: "stroke fill" }}>{children}</div>;
const siang = () => 15.2;
const tegak = { tangan: [[-0.33, 0.62], [0.33, 0.62]] as [[number, number], [number, number]], senyum: 0.8 };

const KAM: KameraP = { dari: [0, 1.35, 7.2], ke: [0, 1.02, 0], fov: 27, fokus: 7.2 };
export const StikArfiy: React.FC = () => <AbsoluteFill><KlipStik<object> jam={siang} Isi={Dunia} kabur={4} shotDi={() => satu([
  o("arfiy", -2.3, 0.4, { ...tegak, tangan: [[-0.33, 0.62], [0.42, 1.32]], jari: ["genggam", "buka"], mata: [0.3, 0.1], mulut: 0.5 }),
  o("arfiy", -0.95, 0.4, { ...tegak, kepala: [0.75, 0], mata: [0.9, 0], kaki: [[-0.2, 0], [0.22, 0.02]], condong: 0.05 }),
  o("arfiy", 0.3, 0.4, { ...tegak, belakang: 1 }),
  o("arfiyBola", 1.75, 0.4, { ...tegak, tangan: [[-0.3, 0.72], [0.3, 0.72]], alis: 0.3, alisMiring: -0.8, kepala: [-0.25, 0], mata: [-0.5, 0], senyum: 0.5 }),
], KAM)} /><Teks x={960} y={36} uk={70} w="#ffe14a">ARFIY VERSI 2D</Teks>{[[205, "Depan"], [675, "Menoleh"], [1058, "Belakang"], [1538, "Baju bola"]].map(([x, t]) => <Teks key={t} x={x as number} y={960}>{t}</Teks>)}</AbsoluteFill>;
export const StikPemeran: React.FC = () => <AbsoluteFill><KlipStik<object> jam={siang} Isi={Dunia} kabur={4} shotDi={() => satu([
  o("arfiyBola", -2.1, 0.4, { ...tegak, mata: [0.5, 0] }), o("wiro", -0.7, 0.4, { ...tegak, senyum: -0.5, alisMiring: -0.5, tangan: [[-0.3, 0.62], [0.3, 1.42]], jari: ["genggam", "tunjuk"] }),
  o("gilang", 0.8, 0.4, { ...tegak, tangan: [[-0.5, 0.95], [0.5, 0.95]], kaki: [[-0.22, 0], [0.22, 0]], mata: [-0.5, 0] }), o("sekar", 2.15, 0.4, { ...tegak, mulut: 0.8, tangan: [[-0.4, 1.2], [0.4, 1.2]], jari: ["buka", "buka"] }),
], KAM)} /><Teks x={960} y={36} uk={70} w="#ffe14a">CALON PEMERAN</Teks>{[[268, "Arfiy"], [728, "Mbah Wiro, wasit"], [1222, "Gilang, kiper lawan"], [1670, "Sekar, komentator"]].map(([x, t]) => <Teks key={t} x={x as number} y={960} uk={42}>{t}</Teks>)}</AbsoluteFill>;
const DuniaFinal: Isi<object> = () => <><LapanganDunia kilat={0.5} badai={[40, 1, -112]} /><Bola pos={[-0.35, 0.16, 1.5]} /></>;
export const StikFinal: React.FC = () => <AbsoluteFill><KlipStik<object> jam={siang} Isi={DuniaFinal} kabur={3} shotDi={() => satu([
  o("gilang", 0.5, -5.6, { tangan: [[-0.6, 1.15], [0.6, 1.15]], kaki: [[-0.28, 0], [0.28, 0]], mata: [0.4, 0], kaget: 0, mulut: 0.3 }),
  o("sekar", 7.4, -6.6, { tangan: [[-0.4, 1.3], [0.4, 1.3]], jari: ["buka", "buka"], mulut: 0.6 }), o("warga1", 9.3, -6.7, { tangan: [[-0.35, 1.1], [0.35, 0.7]], mata: [-0.6, 0] }), o("warga2", 10.6, -6.8, { mata: [-0.6, 0], tangan: [[-0.35, 1.3], [0.35, 1.3]] }),
  o("arfiyBola", -1.35, 1.35, { kaki: [[-0.34, 0.2], [0.14, 0]], condong: -0.1, tangan: [[-0.52, 1.02], [0.5, 1.12]], jari: ["buka", "buka"], kepala: [0.55, 0.1], mata: [0.9, 0.15], alis: 1, mulut: 0.8, senyum: -0.3, kaget: 1, keringat: 0.6 }),
  o("wiro", 1.45, 1.2, { tangan: [[-0.5, 1.25], [0.52, 1.5]], jari: ["buka", "tunjuk"], kepala: [-0.3, 0], mata: [-0.7, 0], alis: 0.3, alisMiring: -1, mulut: 1, senyum: -0.5, kaki: [[-0.16, 0], [0.16, 0]] }),
], { dari: [0.2, 1.25, 7.6], ke: [0.35, 1.45, 0], fov: 33, fokus: 6.4 })} /></AbsoluteFill>;
