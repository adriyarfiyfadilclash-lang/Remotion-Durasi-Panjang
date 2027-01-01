// Lembar tokoh film "kosong": orang, hewan dan sosok, siluet, dan contoh gambar pembuka.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { huruf, Isi, KlipStik } from "../KlipStik";
import { lukis, Siapa } from "../TokohKampung";
import { buatAlat, Jadi, KameraP, Orang, Ubah } from "../stikAlat";
import { BukuUtang, gambarKucing, Harimau, HpIbu, kuas, Lurah, LURAH, MACAN, Manekin, Ondel, Sanca, SapuLidi, SikatGigi } from "./Hewan";
import { KotaDunia } from "./KotaDunia";

const A = buatAlat({ baris: [] }, {}, {});
const o = (s: Siapa, x: number, z: number, u: Ubah) => A.orang(s, 20, x, z, u);
const satu = (orang: Orang[], kamera: KameraP): Jadi<object> => ({ id: "x", mulai: 0, n: 30, orang: () => orang, benda: () => undefined, kamera: () => kamera, t: () => 0 });
const Teks: React.FC<{ x: number; y: number; uk?: number; w?: string; children: React.ReactNode }> = ({ x, y, uk = 42, w = "#fff", children }) => <div style={{ position: "absolute", left: x - 800, width: 1600, top: y, textAlign: "center", lineHeight: 1.1, fontFamily: "Lilita", fontSize: uk, color: w, WebkitTextStroke: `${uk * 0.24}px #17110f`, paintOrder: "stroke fill" }}>{children}</div>;
const KAM: KameraP = { dari: [0, 1.4, 7.6], ke: [0, 1.0, 0], fov: 28, fokus: 7.6 }, KAM2: KameraP = { ...KAM, dari: [0, 1.45, 8.6], ke: [0, 1.08, 0], fokus: 8.6 }, Z = 0.3;
/** Letak label di layar untuk tokoh di x, z. */
const layar = (k: KameraP, x: number, z: number) => 960 + (x * 540) / ((k.dari[2] - z) * Math.tan((k.fov / 2) * (Math.PI / 180)));
const tegak = { tangan: [[-0.33, 0.62], [0.33, 0.62]] as [[number, number], [number, number]], senyum: 0.8 };

const DuniaOrang: Isi<object> = ({ tangan }) => { const b = tangan(2, 1), s = tangan(3, 0); return <><KotaDunia /><BukuUtang pos={[b[0] + 0.05, b[1] - 0.16, b[2] + 0.05]} /><SapuLidi pos={[s[0] - 0.02, 0, s[2] + 0.06]} miring={0.02} /><HpIbu pos={[2.5, 0.05, Z]} u={0.92} arah={-0.12} pose={A.orang("ibu", 20, 0, 0, { senyum: 1, mata: [0.1, 0], kepala: [0.1, 0.1] }).s} /></>; };
export const KosongOrang: React.FC = () => <AbsoluteFill><KlipStik<object> jam={() => 8.2} Isi={DuniaOrang} kabur={4} shotDi={() => satu([
  o("arfiyTidur", -2.5, Z, { ...tegak, tangan: [[-0.33, 0.62], [0.42, 1.3]], jari: ["genggam", "buka"], mata: [0.3, 0.1], mulut: 0.5 }),
  o("arfiyLusuh", -1.3, Z, { ...tegak, kepala: [0.25, 0], mata: [0.8, 0], alis: 0.5, senyum: -0.1, keringat: 0.7 }),
  o("ratmi", 0, Z, { ...tegak, tangan: [[-0.27, 0.8], [0.4, 0.92]], alisMiring: -0.9, senyum: -0.3, mata: [-0.7, 0], mulut: 0.35 }),
  o("satpam", 1.3, Z, { ...tegak, tangan: [[-0.4, 0.95], [0.33, 0.62]], senyum: 0.9 }),
], KAM)} /><Teks x={960} y={30} uk={66} w="#ffe14a">PEMERAN: JAKARTA CUMA ADA KAMU</Teks>{([[-2.5, "Arfiy", "hari pertama"], [-1.3, "Arfiy", "hari ke-19"], [0, "Bu Ratmi", "ingat semua utang"], [1.3, "Pak Satpam", "tidak ikut mudik"], [2.5, "Ibu", "suara di HP"]] as [number, string, string][]).map(([x, t, k]) => <React.Fragment key={x}><Teks x={layar(KAM, x, Z)} y={940}>{t}</Teks><Teks x={layar(KAM, x, Z)} y={990} uk={29} w="#ffe9b0">{k}</Teks></React.Fragment>)}</AbsoluteFill>;

const DuniaHewan: Isi<object> = () => <><KotaDunia /><Lurah pos={[-3.0, 0, 0.9]} o={{ gaya: "tidur" }} /><Lurah pos={[-2.1, 0, 0.9]} o={{ gaya: "duduk", lirik: [0.8, 0.1], buka: 0.75 }} /><Harimau pos={[-0.65, 0, 0.1]} o={{ gaya: "jalan", fase: 0.12, lirik: [0.5, 0], mulut: 0.5, alis: 0.6 }} /><Sanca pos={[0.95, 0, 0.4]} lirik={[-0.7, -0.1]} u={0.85} /><Ondel pos={[2.05, 0, -0.3]} angin={1} u={0.82} /><Manekin pos={[3, 0, 0.3]} baju="#e07a5a" aksen="#fff3d8" gaun tangan={[[-0.34, 0.68], [0.36, 1.38]]} u={0.92} /></>;
export const KosongHewan: React.FC = () => <AbsoluteFill><KlipStik<object> jam={() => 8.2} Isi={DuniaHewan} kabur={4} shotDi={() => satu([], KAM2)} /><Teks x={960} y={30} uk={66} w="#ffe14a">TEMAN DAN MASALAH ARFIY</Teks>{([[-2.6, "Lurah", "sekalinya ada, tidur"], [-0.65, "Harimau", "hafal wajah Arfiy"], [0.95, "Sanca", "peserta rapat"], [1.95, "Ondel-ondel", "disangka orang"], [3, "Manekin", "anggota rapat"]] as [number, string, string][]).map(([x, t, k]) => <React.Fragment key={x}><Teks x={layar(KAM2, x, Z)} y={940} uk={40}>{t}</Teks><Teks x={layar(KAM2, x, Z)} y={988} uk={27} w="#ffe9b0">{k}</Teks></React.Fragment>)}</AbsoluteFill>;

const DuniaHook: Isi<object> = ({ s }) => { const a = s.orang(0)[0]; return <><KotaDunia kabut={[14, 130]} lampu="mati" iklan={0} /><Harimau pos={[1.75, 0, -5.9]} balik o={{ gaya: "jalan", fase: 0.1, lirik: [0.7, 0], alis: 0.3 }} /><SikatGigi pos={a.pos} arah={Math.atan2(-a.pos[0], 6 - a.pos[2])} tangan={a.s.tangan[1]} mulut={[a.s.kepala[0] * 0.14, 1.205]} /></>; };
export const KosongHook: React.FC = () => <AbsoluteFill><KlipStik<object> jam={() => 6.9} Isi={DuniaHook} kabur={2} shotDi={() => satu([o("arfiyLusuh", -1.35, 0.6, { kaki: [[-0.2, 0], [0.19, 0.07]], tangan: [[-0.36, 0.66], [0.33, 1.1]], kepala: [-0.3, 0.1], mata: [-0.6, 0.3], senyum: 0.4, buka: 0.75 })], { dari: [0, 1.5, 6], ke: [0, 1.65, -3], fov: 37, fokus: 6.4 })} /></AbsoluteFill>;

/** Uji siluet: semua tokoh dihitamkan. */
export const KosongSiluet: React.FC = () => {
  const r = useRef<HTMLCanvasElement>(null), [h] = useState(() => delayRender("siluet"));
  useEffect(() => { huruf().then(() => { const c = r.current!.getContext("2d")!, e = document.createElement("canvas"); e.width = e.height = 1152; const d = e.getContext("2d")!;
    (["arfiyTidur", "ratmi", "satpam", "ibu"] as Siapa[]).forEach((n, i) => { const u = { arfiyTidur: 1, ratmi: 0.95, satpam: 1.04, ibu: 0.93 }[n as "ratmi"] * 700; lukis(d, n, o(n, 0, 0, tegak).s, true); c.drawImage(e, 180 + i * 290 - u / 2, 830 - u * 0.94, u, u); });
    for (const [B, x, u, g] of [[LURAH, 1290, 200, "duduk"], [MACAN, 1600, 270, "jalan"]] as const) { c.save(); c.translate(x, 830); c.scale(u, -u); c.lineCap = c.lineJoin = "round"; gambarKucing(B, { gaya: g, fase: 0.12 })(kuas(c)); c.restore(); }
    continueRender(h); }); }, [h]);
  return <AbsoluteFill style={{ background: "#f3e9d6" }}><canvas ref={r} width={1920} height={1080} style={{ filter: "brightness(0)" }} /><Teks x={960} y={60} uk={66} w="#ffe14a">UJI SILUET</Teks></AbsoluteFill>;
};
