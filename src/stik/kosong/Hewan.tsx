// Hewan dan sosok film "kosong": gambar 2D di dunia 3D, garis dan cahayanya sama dengan TokohKampung.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { bahanTokoh, perbaruiTokoh, useCahaya } from "../../LightingSystem";
import { BayanganSentuh } from "../kampung/bahan";
import { lukis, Pose } from "../TokohKampung";
import type { Titik, V3 } from "../tipe";

const TINTA = "#17110f", UNGU = "rgba(112,92,168,.34)", PADAT = 440;
type C2 = CanvasRenderingContext2D;
export type Kuas = ReturnType<typeof kuas>;
/** Alat gambar dengan y ke atas; `s` = 1 bila cahaya dari kanan. */
export const kuas = (c: C2, s = 1) => {
  const isi = (w: string, g = 0.03) => { c.fillStyle = w; c.fill(); if (g) { c.lineWidth = g; c.strokeStyle = TINTA; c.stroke(); } };
  const jejak = (p: Titik[]) => { c.beginPath(); c.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]], u = i === p.length - 2; c.quadraticCurveTo(a[0], a[1], u ? b[0] : (a[0] + b[0]) / 2, u ? b[1] : (a[1] + b[1]) / 2); } if (p.length === 2) c.lineTo(...p[1]); };
  const coret = (w: string, t: number, ...p: Titik[]) => { jejak(p); c.lineWidth = t; c.strokeStyle = w; c.stroke(); };
  const bulat = (a: number, b: number, rx: number, ry: number, r = 0) => { c.beginPath(); c.ellipse(a, b, rx, ry, r, 0, 7); };
  const alur = (...p: Titik[]) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); };
  /** Anggota badan berisi: garis tinta di luar, warna di dalam. */
  const pipa = (w: string, t: number, ...p: Titik[]) => { coret(TINTA, t + 0.055, ...p); coret(w, t, ...p); };
  const mata = (x: number, y: number, r: number, buka: number, l: Titik) => { if (buka < 0.15) return coret(TINTA, 0.022, [x - r, y], [x, y - r * 0.7], [x + r, y]); bulat(x, y, r, r * 1.25 * buka); isi("#fff", 0.018); c.save(); c.clip(); bulat(x + l[0] * r * 0.45, y + l[1] * r * 0.4, r * 0.52, r * 0.62); c.fillStyle = TINTA; c.fill(); bulat(x + l[0] * r * 0.45 + 0.012 * s, y + l[1] * r * 0.4 + 0.016, 0.012, 0.012); c.fillStyle = "#fff"; c.fill(); c.restore(); };
  return { c, s, isi, coret, bulat, alur, pipa, mata, jejak };
};
/** Bidang gambar berdiri di titik tapaknya; `l` x `t` meter, dasar gambar 0,12 m di bawah tapak. */
export const Bidang: React.FC<{ pos: V3; arah?: number; l: number; t: number; u?: number; balik?: boolean; gambar: (k: Kuas) => void; dasar?: number }> = ({ pos, arah = 0, l, t, u = 1, balik, gambar, dasar = 0.12 }) => {
  const k = useCahaya(), m = k.utama.arah;
  const a = useMemo(() => { const e = document.createElement("canvas"); e.width = Math.round(l * PADAT); e.height = Math.round(t * PADAT); const x = new THREE.CanvasTexture(e); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return { c: e.getContext("2d")!, t: x, b: bahanTokoh(x, l / t) }; }, [l, t]);
  useLayoutEffect(() => {
    const c = a.c, kanan = (m[0] * Math.cos(arah) - m[2] * Math.sin(arah) > 0) !== !!balik;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(balik ? -PADAT : PADAT, 0, 0, -PADAT, c.canvas.width / 2, c.canvas.height - dasar * PADAT); c.lineCap = c.lineJoin = "round"; gambar(kuas(c, kanan ? 1 : -1)); a.t.needsUpdate = true;
  });
  perbaruiTokoh(a.b, a.t, m, k);
  return <mesh position={[pos[0], pos[1] + (t / 2 - dasar) * u, pos[2]]} rotation={[0, arah, 0]} scale={u} material={a.b} castShadow receiveShadow><planeGeometry args={[l, t]} /></mesh>;
};

export type PoseKucing = { gaya: "jalan" | "duduk" | "tidur"; /** Langkah 0..1. */ fase?: number; lirik?: Titik; buka?: number; mulut?: number; ekor?: number; alis?: number };
type Bulu = { u: number; w: string; tua: string; terang: string; hidung: string; macan: boolean };
const LURAH: Bulu = { u: 0.52, w: "#f0963c", tua: "#c9661f", terang: "#fff3dc", hidung: "#e8808c", macan: false };
const MACAN: Bulu = { u: 1.32, w: "#ef8a2e", tua: "#241812", terang: "#fff6e6", hidung: "#d9707a", macan: true };
/** Loreng: baji dari tepi ke dalam. */
const loreng = (k: Kuas, w: string, p: [number, number, number, number, number][]) => p.forEach(([x, y, dx, dy, t]) => { const n = Math.hypot(dx, dy), a = (-dy / n) * t, b = (dx / n) * t; k.c.beginPath(); k.c.moveTo(x + a, y + b); k.c.quadraticCurveTo(x + dx * 0.5 + a * 1.3, y + dy * 0.5 + b, x + dx, y + dy); k.c.quadraticCurveTo(x + dx * 0.5 - a * 0.4, y + dy * 0.5 - b, x - a, y - b); k.c.closePath(); k.c.fillStyle = w; k.c.fill(); });
const kepalaKucing = (k: Kuas, B: Bulu, x: number, y: number, o: PoseKucing, miring = 0) => {
  const { c, isi, coret, bulat, mata, s } = k, [lx, ly] = o.lirik ?? [0, 0], buka = o.buka ?? 1, mu = o.mulut ?? 0, hx = lx * 0.03, R = B.macan ? [0.35, 0.3] : [0.33, 0.28];
  c.save(); c.translate(x, y); c.rotate(miring);
  for (const d of [-1, 1]) { if (B.macan) { bulat(d * 0.245, 0.235, 0.095, 0.095); isi(B.w); bulat(d * 0.24, 0.23, 0.05, 0.05); isi(B.terang, 0); } else { c.beginPath(); c.moveTo(d * 0.3, 0.1); c.quadraticCurveTo(d * 0.33, 0.3, d * 0.27, 0.41); c.quadraticCurveTo(d * 0.14, 0.34, d * 0.07, 0.24); c.closePath(); isi(B.w); c.beginPath(); c.moveTo(d * 0.265, 0.2); c.lineTo(d * 0.25, 0.34); c.lineTo(d * 0.15, 0.26); c.closePath(); isi("#f6b8a8", 0); } }
  const muka = () => { c.beginPath(); c.moveTo(0, R[1]); c.bezierCurveTo(R[0] * 0.75, R[1], R[0], R[1] * 0.55, R[0], 0); if (B.macan) { c.lineTo(R[0] + 0.045, -0.08); c.lineTo(R[0] - 0.02, -0.1); c.lineTo(R[0] + 0.0, -0.18); } c.bezierCurveTo(R[0] * 0.85, -R[1] * 0.9, R[0] * 0.4, -R[1], 0, -R[1]); c.bezierCurveTo(-R[0] * 0.4, -R[1], -R[0] * 0.85, -R[1] * 0.9, -R[0] - 0.0, B.macan ? -0.18 : 0); if (B.macan) { c.lineTo(-R[0] + 0.02, -0.1); c.lineTo(-R[0] - 0.045, -0.08); c.lineTo(-R[0], 0); } c.bezierCurveTo(-R[0], R[1] * 0.55, -R[0] * 0.75, R[1], 0, R[1]); c.closePath(); };
  muka(); isi(B.w, 0.033); c.save(); muka(); c.clip();
  bulat(hx, -0.2, 0.25, 0.17); isi(B.terang, 0); if (B.macan) for (const d of [-1, 1]) { bulat(d * 0.13 + hx, 0.13, 0.085, 0.05, d * 0.4); isi(B.terang, 0); }
  loreng(k, B.tua, [[0, 0.31, 0, -0.15, 0.024], [0.085, 0.3, -0.015, -0.11, 0.02], [-0.085, 0.3, 0.015, -0.11, 0.02], ...(B.macan ? [[0.36, 0.06, -0.12, -0.02, 0.024], [-0.36, 0.06, 0.12, -0.02, 0.024], [0.36, -0.05, -0.11, 0.01, 0.022], [-0.36, -0.05, 0.11, 0.01, 0.022], [0.3, 0.17, -0.1, -0.03, 0.02], [-0.3, 0.17, 0.1, -0.03, 0.02], [0.31, -0.17, -0.09, 0.05, 0.02], [-0.31, -0.17, 0.09, 0.05, 0.02]] : [[0.33, 0.02, -0.1, 0, 0.016], [-0.33, 0.02, 0.1, 0, 0.016], [0.32, -0.06, -0.09, 0.01, 0.014], [-0.32, -0.06, 0.09, 0.01, 0.014]]) as [number, number, number, number, number][]]);
  c.fillStyle = UNGU; bulat(-s * 0.37, -0.06, 0.15, 0.4, s * 0.25); c.fill(); c.restore(); muka(); c.lineWidth = 0.033; c.strokeStyle = TINTA; c.stroke();
  for (const d of [-1, 1]) { mata(d * 0.125 + hx, 0.03, B.macan ? 0.072 : 0.082, buka, [lx, ly]); if (B.macan) coret(TINTA, 0.032, [d * 0.045 + hx, 0.1 + 0.02 * (o.alis ?? 0)], [d * 0.13 + hx, 0.145], [d * 0.21 + hx, 0.155 - 0.03 * (o.alis ?? 0)]); else if (buka < 0.9) coret(TINTA, 0.018, [d * 0.06 + hx, 0.13], [d * 0.125 + hx, 0.145], [d * 0.19 + hx, 0.13]); }
  if (mu > 0.05) { c.beginPath(); c.moveTo(hx - 0.1, -0.17); c.quadraticCurveTo(hx, -0.15, hx + 0.1, -0.17); c.quadraticCurveTo(hx + 0.08, -0.17 - 0.16 * mu, hx, -0.17 - 0.17 * mu); c.quadraticCurveTo(hx - 0.08, -0.17 - 0.16 * mu, hx - 0.1, -0.17); c.closePath(); isi("#7d1f26", 0.018); for (const d of [-1, 1]) { k.alur([hx + d * 0.065, -0.162], [hx + d * 0.035, -0.162], [hx + d * 0.05, -0.162 - 0.07 * mu]); isi("#fff", 0.008); } }
  coret(TINTA, 0.018, [hx, -0.1], [hx, -0.15]); for (const d of [-1, 1]) { coret(TINTA, 0.018, [hx, -0.15], [hx + d * 0.05, -0.19], [hx + d * 0.1, -0.15]); for (const q of [0, 1]) coret("rgba(23,17,15,.8)", 0.01, [hx + d * 0.17, -0.12 - q * 0.05], [hx + d * 0.3, -0.1 - q * 0.07], [hx + d * 0.43, -0.09 - q * 0.1]); if (B.macan) for (const q of [0, 1, 2]) { bulat(hx + d * (0.08 + q * 0.03), -0.12 - (q % 2) * 0.025, 0.007, 0.007); isi(TINTA, 0); } }
  c.beginPath(); c.moveTo(hx - 0.045, -0.065); c.quadraticCurveTo(hx, -0.05, hx + 0.045, -0.065); c.quadraticCurveTo(hx + 0.02, -0.115, hx, -0.115); c.quadraticCurveTo(hx - 0.02, -0.115, hx - 0.045, -0.065); c.closePath(); isi(B.hidung, 0.014);
  coret("rgba(255,255,255,.6)", 0.016, [s * 0.1, R[1] - 0.035], [s * 0.19, R[1] - 0.06], [s * 0.26, R[1] - 0.13]); c.restore();
};
const gambarKucing = (B: Bulu, o: PoseKucing) => (k: Kuas) => {
  const { c, isi, pipa, bulat, coret, s } = k, e = o.ekor ?? 0, kuat = B.macan;
  const ekor = (...p: Titik[]) => { pipa(B.w, 0.07, ...p); k.c.save(); k.c.lineCap = "butt"; k.jejak(p); k.c.setLineDash([0.03, 0.07]); k.c.lineDashOffset = -0.07; k.c.lineWidth = 0.07; k.c.strokeStyle = B.tua; k.c.stroke(); k.c.restore(); bulat(...p[p.length - 1], 0.045, 0.045); isi(B.macan ? B.tua : B.terang, 0.02); };
  const teduh = (x: number, y: number, rx: number, ry: number) => { c.fillStyle = UNGU; bulat(x, y, rx, ry); c.fill(); };
  if (o.gaya === "jalan") {
    const kaki = (x: number, f: number, jauh: boolean) => { const a = (((o.fase ?? 0) + f) % 1 + 1) % 1, tapak = a < 0.6, g = tapak ? 0.14 - (a / 0.6) * 0.28 : -0.14 + ((a - 0.6) / 0.4) * 0.28, n = tapak ? 0 : 0.09 * Math.sin(((a - 0.6) / 0.4) * Math.PI), w = jauh ? (kuat ? "#c96d1f" : "#cf7a2a") : B.w; pipa(w, kuat ? 0.13 : 0.1, [x, 0.5], [x + g * 0.35 - 0.02, 0.27], [x + g, 0.07 + n]); if (!jauh) for (const q of [0.34, 0.24]) coret(B.tua, 0.022, [x - 0.06 + g * 0.4, q], [x + 0.03 + g * 0.4, q - 0.015]); bulat(x + g + 0.035, 0.045 + n, 0.095, 0.05); isi(jauh ? w : B.terang, 0.024); };
    ekor([-0.52, 0.68], [-0.76, 0.62], [-0.86, 0.84 + e * 0.06], [-0.74 + e * 0.08, 1.06]); kaki(-0.33, 0.5, true); kaki(0.4, 0, true);
    const badan = () => { c.beginPath(); c.moveTo(-0.5, 0.76); c.bezierCurveTo(-0.3, 0.86, 0.1, 0.75, 0.42, 0.86); c.bezierCurveTo(0.66, 0.84, 0.66, 0.44, 0.44, 0.42); c.bezierCurveTo(0.2, 0.36, -0.2, 0.44, -0.4, 0.4); c.bezierCurveTo(-0.64, 0.4, -0.64, 0.7, -0.5, 0.76); c.closePath(); };
    badan(); isi(B.w, 0.033); c.save(); badan(); c.clip(); bulat(0.02, 0.38, 0.55, 0.09); isi(B.terang, 0); loreng(k, B.tua, [[-0.42, 0.82, 0.02, -0.22, 0.026], [-0.28, 0.84, 0.03, -0.27, 0.028], [-0.14, 0.82, 0.02, -0.24, 0.026], [0, 0.82, 0.03, -0.28, 0.028], [0.14, 0.83, 0.02, -0.24, 0.026], [0.27, 0.86, 0.02, -0.26, 0.026], [-0.35, 0.38, 0.02, 0.16, 0.022], [-0.07, 0.38, 0.01, 0.13, 0.02], [0.2, 0.38, 0.01, 0.14, 0.02]]); teduh(0, 0.36, 0.7, 0.13); c.restore(); badan(); c.lineWidth = 0.033; c.strokeStyle = TINTA; c.stroke();
    kaki(-0.42, 0, false); kaki(0.3, 0.5, false); kepalaKucing(k, B, 0.58, 0.96, o, -0.04); return;
  }
  if (o.gaya === "duduk") {
    ekor([0.24, 0.12], [0.5, 0.02], [0.62, 0.16 + e * 0.05], [0.54, 0.36 + e * 0.08]); const badan = () => { c.beginPath(); c.moveTo(-0.16, 0.85); c.bezierCurveTo(-0.3, 0.6, -0.4, 0.4, -0.36, 0.1); c.quadraticCurveTo(-0.34, 0.02, -0.2, 0.02); c.lineTo(0.2, 0.02); c.quadraticCurveTo(0.34, 0.02, 0.36, 0.1); c.bezierCurveTo(0.4, 0.4, 0.3, 0.6, 0.16, 0.85); c.closePath(); };
    badan(); isi(B.w, 0.033); c.save(); badan(); c.clip(); bulat(0, 0.52, 0.15, 0.24); isi(B.terang, 0); loreng(k, B.tua, [-1, 1].flatMap((d) => [0.66, 0.53, 0.4, 0.27].map((y, i): [number, number, number, number, number] => [d * (0.27 + i * 0.035), y, -d * 0.12, 0.02, 0.022]))); teduh(-s * 0.32, 0.35, 0.16, 0.45); c.restore(); badan(); c.lineWidth = 0.033; c.strokeStyle = TINTA; c.stroke();
    for (const d of [-1, 1]) { pipa(B.w, 0.1, [d * 0.1, 0.42], [d * 0.1, 0.2], [d * 0.1, 0.07]); bulat(d * 0.1, 0.045, 0.085, 0.05); isi(B.terang, 0.024); } kepalaKucing(k, B, 0, 0.98, o); return;
  }
  const badan = () => { c.beginPath(); c.moveTo(-0.56, 0.02); c.bezierCurveTo(-0.66, 0.44, -0.2, 0.52, 0.06, 0.48); c.bezierCurveTo(0.4, 0.46, 0.6, 0.3, 0.56, 0.02); c.closePath(); };
  badan(); isi(B.w, 0.033); c.save(); badan(); c.clip(); loreng(k, B.tua, [[-0.44, 0.44, 0.05, -0.2, 0.024], [-0.3, 0.5, 0.05, -0.22, 0.026], [-0.15, 0.52, 0.04, -0.22, 0.026], [0, 0.52, 0.03, -0.2, 0.024]]); teduh(-s * 0.4, 0.1, 0.35, 0.2); c.restore(); badan(); c.lineWidth = 0.033; c.strokeStyle = TINTA; c.stroke();
  kepalaKucing(k, B, 0.3, 0.32, { ...o, buka: o.buka ?? 0 }, -0.08); ekor([-0.5, 0.07], [-0.3, 0.0], [-0.1, 0.05], [0.02 + e * 0.05, 0.1]);
};
type Taruh = { pos: V3; arah?: number; balik?: boolean };
const Kaki4: React.FC<Taruh & { B: Bulu; o: PoseKucing }> = ({ pos, arah, balik, B, o }) => <><Bidang pos={pos} arah={arah} balik={balik} l={2.1} t={1.65} u={B.u} gambar={gambarKucing(B, o)} /><BayanganSentuh pos={[pos[0], pos[1] + 0.02, pos[2]]} uk={[1.3 * B.u, 0.42 * B.u]} kuat={0.6} /></>;
export const Lurah: React.FC<Taruh & { o: PoseKucing }> = (p) => <Kaki4 {...p} B={LURAH} />;
export const Harimau: React.FC<Taruh & { o: PoseKucing }> = (p) => <Kaki4 {...p} B={MACAN} />;

/** Ular sanca keluar dari lubang got; `naik` 0..1. */
export const Sanca: React.FC<Taruh & { naik?: number; ayun?: number; lirik?: Titik; lidah?: number; u?: number }> = ({ pos, arah, balik, naik = 1, ayun = 0, lirik = [0, 0], lidah = 1, u = 1 }) => <>
  <mesh position={[pos[0], pos[1] + 0.03, pos[2] - 0.05]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[0.4 * u, 0.56 * u, 40]} /><meshStandardMaterial color="#6f6a66" roughness={0.9} /></mesh><mesh position={[pos[0], pos[1] + 0.032, pos[2] - 0.05]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.41 * u, 40]} /><meshBasicMaterial color="#0d0a0c" /></mesh>
  <mesh position={[pos[0] + 0.95 * u, pos[1] + 0.07, pos[2] + 0.12]} rotation={[-Math.PI / 2 + 0.14, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[0.001, 0.001, 0.001]} /><meshStandardMaterial /></mesh>
  <Bidang pos={pos} arah={arah} balik={balik} l={1.7} t={1.9} u={u} dasar={0.08} gambar={(k) => {
    const { c, isi, coret, bulat, pipa, mata } = k, a = ayun * 0.06, T = 0.35 + 1.1 * naik;
    const titik = (q: number): Titik => [0.26 * Math.sin(q * 5.4 + 0.3) * (1 - 0.25 * q) + a * q, q * T], jalur = Array.from({ length: 13 }, (_, i) => titik(i / 12));
    pipa("#b98a45", 0.21, ...jalur); c.save(); k.jejak(jalur); for (let i = 0; i < 9; i++) { const [x, y] = titik((i + 0.5) / 9), [x2, y2] = titik((i + 0.6) / 9); c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x)); k.alur([-0.075, 0], [0, 0.085], [0.075, 0], [0, -0.085]); isi("#3a2617", 0); k.alur([-0.042, 0], [0, 0.05], [0.042, 0], [0, -0.05]); isi("#e9c877", 0); c.restore(); } c.restore();
    coret("rgba(255,255,255,.4)", 0.014, ...jalur.map(([x, y]): Titik => [x + k.s * 0.075, y]));
    const [hx, hy] = titik(1); if (lidah > 0.1) { coret("#d8402c", 0.016, [hx + 0.3, hy + 0.02], [hx + 0.38, hy - 0.01], [hx + 0.3 + 0.16 * lidah, hy + 0.0]); for (const d of [-1, 1]) coret("#d8402c", 0.014, [hx + 0.3 + 0.16 * lidah, hy], [hx + 0.35 + 0.16 * lidah, hy + d * 0.035]); }
    const kp = () => { c.beginPath(); c.moveTo(hx - 0.2, hy + 0.05); c.bezierCurveTo(hx - 0.2, hy + 0.26, hx + 0.12, hy + 0.27, hx + 0.27, hy + 0.1); c.bezierCurveTo(hx + 0.36, hy + 0.04, hx + 0.32, hy - 0.06, hx + 0.2, hy - 0.08); c.bezierCurveTo(hx, hy - 0.16, hx - 0.2, hy - 0.13, hx - 0.2, hy + 0.05); c.closePath(); };
    kp(); isi("#c99a50"); c.save(); kp(); c.clip(); c.beginPath(); c.moveTo(hx - 0.25, hy + 0.1); c.lineTo(hx + 0.1, hy + 0.06); c.lineTo(hx - 0.25, hy - 0.06); c.closePath(); isi("#3a2617", 0); c.restore();
    coret(TINTA, 0.018, [hx + 0.31, hy + 0.0], [hx + 0.14, hy - 0.05], [hx + 0.0, hy - 0.02]); mata(hx + 0.05, hy + 0.13, 0.072, 1, lirik); mata(hx + 0.19, hy + 0.11, 0.06, 1, lirik); bulat(hx + 0.29, hy + 0.05, 0.009, 0.009); isi(TINTA, 0);
  }} /></>;

/** Ondel-ondel: boneka arak-arakan Betawi, 2,5 meter; `angin` menggoyang rambut kertasnya. */
export const Ondel: React.FC<Taruh & { angin?: number; u?: number; wanita?: boolean }> = ({ pos, arah, balik, angin = 0, u = 1, wanita }) => <><Bidang pos={pos} arah={arah} balik={balik} l={2.3} t={3.1} u={u} gambar={(k) => {
  const { c, isi, coret, bulat, alur, pipa, s } = k, baju = wanita ? "#2f8f6e" : "#2c2730", hy = 1.98, W = ["#d8402c", "#f2c53a", "#3f8f8a", "#fff6e4", "#e07aa0"];
  for (let i = 0; i < 15; i++) { const a = 0.22 + (i / 14) * (Math.PI - 0.44), g = a + angin * 0.1 * Math.sin(i * 1.7 + angin), r = 0.62 + 0.14 * ((i * 7) % 3), p: Titik = [Math.cos(g) * r, hy + 0.12 + Math.sin(g) * r * 0.95]; coret(TINTA, 0.026, [Math.cos(a) * 0.25, hy + 0.15], [Math.cos(a) * 0.45, hy + 0.1 + Math.sin(a) * 0.5], p); for (let j = 1; j < 6; j++) { const q = 0.45 + j * 0.1, x = Math.cos(a + (g - a) * q) * (0.25 + (r - 0.25) * q), y = hy + 0.13 + Math.sin(a + (g - a) * q) * (0.2 + (r * 0.95 - 0.2) * q); for (const d of [-1, 1]) coret(W[(i + j) % 5], 0.018, [x, y], [x + Math.cos(a + d * 0.9) * 0.075, y + Math.sin(a + d * 0.9) * 0.075]); } bulat(...p, 0.03, 0.03); isi(W[i % 5], 0.014); }
  for (const d of [-1, 1]) { pipa("#fffdf8", 0.05, [d * 0.16, 0.3], [d * 0.16, 0.06]); bulat(d * 0.16 + d * 0.03, 0.035, 0.1, 0.045); isi("#2a2628", 0.022); }
  for (const d of [-1, 1]) { pipa(baju, 0.13, [d * 0.44, 1.5], [d * 0.62, 1.2], [d * 0.55, 0.86]); bulat(d * 0.55, 0.78, 0.06, 0.075); isi("#fffdf8", 0.024); coret("#f2c53a", 0.03, [d * 0.55 - 0.06, 0.88], [d * 0.55 + 0.06, 0.88]); }
  const badan = () => { c.beginPath(); c.moveTo(-0.3, 1.72); c.bezierCurveTo(-0.52, 1.6, -0.5, 1.2, -0.48, 0.9); c.lineTo(-0.44 + angin * 0.02, 0.24); c.quadraticCurveTo(0, 0.16, 0.44 + angin * 0.02, 0.24); c.lineTo(0.48, 0.9); c.bezierCurveTo(0.5, 1.2, 0.52, 1.6, 0.3, 1.72); c.closePath(); };
  badan(); isi(baju, 0.036); c.save(); badan(); c.clip(); c.fillStyle = "#a8452f"; c.fillRect(-1, 0, 2, 0.88); for (let i = -5; i < 6; i++) for (let j = 0; j < 7; j++) { c.save(); c.translate(i * 0.13 + (j % 2) * 0.065, 0.24 + j * 0.095); c.rotate(0.785); c.fillStyle = "#f3d49a"; c.fillRect(-0.022, -0.022, 0.044, 0.044); c.fillStyle = "#5a2412"; c.fillRect(-0.01, -0.01, 0.02, 0.02); c.restore(); }
  c.fillStyle = "#f2c53a"; c.fillRect(-1, 0.86, 2, 0.07); c.fillStyle = TINTA; c.fillRect(-1, 0.85, 2, 0.014); c.fillRect(-1, 0.925, 2, 0.014); alur([-0.5, 1.75], [-0.24, 1.75], [0.5, 1.0], [0.5, 0.78]); isi("#d8402c", 0.022); for (let i = 0; i < 7; i++) coret("#fff3d8", 0.014, [-0.42 + i * 0.13, 1.72 - i * 0.12], [-0.3 + i * 0.13, 1.74 - i * 0.12]); coret("#f2c53a", 0.018, [-0.17, 1.72], [0, 1.52], [0.17, 1.72]); for (const y of [1.4, 1.25, 1.1]) { bulat(0.02, y, 0.018, 0.018); isi("#f2c53a", 0.01); } c.fillStyle = UNGU; bulat(-s * 0.5, 0.9, 0.22, 0.9); c.fill(); c.restore(); badan(); c.lineWidth = 0.036; c.strokeStyle = TINTA; c.stroke();
  const m = wanita ? "#fff6ea" : "#d8402c"; c.beginPath(); c.ellipse(0, hy, 0.34, 0.36, 0, 0, 7); isi("#1f1a1c", 0.034); c.beginPath(); c.ellipse(0, hy - 0.02, 0.285, 0.31, 0, 0, 7); isi(m, 0.026); c.save(); c.clip(); c.fillStyle = UNGU; bulat(-s * 0.3, hy - 0.1, 0.13, 0.35); c.fill(); c.restore();
  for (const d of [-1, 1]) { bulat(d * 0.115, hy + 0.05, 0.082, 0.085); isi("#fff", 0.02); bulat(d * 0.115, hy + 0.045, 0.04, 0.045); isi(TINTA, 0); coret(TINTA, 0.036, [d * 0.04, hy + 0.155], [d * 0.12, hy + 0.215], [d * 0.21, hy + 0.165]); bulat(d * 0.17, hy - 0.09, 0.05, 0.035); isi(wanita ? "#f0a0a8" : "#b02c20", 0); if (!wanita) { c.beginPath(); c.moveTo(0, hy - 0.07); c.quadraticCurveTo(d * 0.12, hy - 0.05, d * 0.19, hy - 0.12); c.quadraticCurveTo(d * 0.08, hy - 0.11, 0, hy - 0.11); c.closePath(); isi("#17110f", 0.008); } }
  c.beginPath(); c.moveTo(-0.1, hy - 0.16); c.quadraticCurveTo(0, hy - 0.145, 0.1, hy - 0.16); c.quadraticCurveTo(0, hy - 0.25, -0.1, hy - 0.16); c.closePath(); isi(wanita ? "#c8283c" : "#fff", 0.018); if (!wanita) for (const q of [-0.04, 0, 0.04]) coret(TINTA, 0.009, [q, hy - 0.157], [q, hy - 0.2]);
  c.beginPath(); c.moveTo(-0.33, hy + 0.14); c.quadraticCurveTo(0, hy + 0.34, 0.33, hy + 0.14); c.lineTo(0.3, hy + 0.3); c.quadraticCurveTo(0.14, hy + 0.34, 0, hy + 0.47); c.quadraticCurveTo(-0.14, hy + 0.34, -0.3, hy + 0.3); c.closePath(); isi("#f2c53a", 0.026); for (const q of [-0.2, -0.1, 0, 0.1, 0.2]) { bulat(q, hy + 0.3 - q * q * 1.6, 0.022, 0.022); isi(q ? "#3f8f8a" : "#d8402c", 0.01); }
}} /><BayanganSentuh pos={[pos[0], pos[1] + 0.02, pos[2]]} uk={[1.3 * u, 0.5 * u]} kuat={0.7} /></>;

/** Manekin toko: tanpa wajah, sendi bulat, tangan kaku. */
export const Manekin: React.FC<Taruh & { baju: string; aksen: string; gaun?: boolean; tangan?: [Titik, Titik]; copot?: boolean; u?: number }> = ({ pos, arah, balik, baju, aksen, gaun, tangan = [[-0.34, 0.68], [0.34, 0.68]], copot, u = 1 }) => <><Bidang pos={pos} arah={arah} balik={balik} l={1.5} t={1.95} u={u} gambar={(k) => {
  const { c, isi, coret, bulat, pipa, s } = k, K = "#e9d3b4"; bulat(0, 0.03, 0.27, 0.055); isi("#8d8a92", 0.026); pipa("#b9b6bd", 0.025, [0, 0.05], [0, 0.6]);
  for (const d of [-1, 1]) pipa(K, 0.06, [d * 0.09, 0.6], [d * 0.1, 0.14]);
  const lengan = (d: number, t: Titik) => { const b: Titik = [d * 0.19, 1.04], q: Titik = [(b[0] + t[0]) / 2 + d * 0.07, (b[1] + t[1]) / 2]; pipa(K, 0.055, b, q, t); bulat(...t, 0.045, 0.05); isi(K, 0.02); bulat(...b, 0.045, 0.045); isi(K, 0.02); };
  lengan(-1, tangan[0]); if (!copot) lengan(1, tangan[1]); else { bulat(0.19, 1.04, 0.045, 0.045); isi("#8a6a4c", 0.02); }
  const b = () => { c.beginPath(); c.moveTo(-0.15, 1.15); c.bezierCurveTo(-0.24, 1.0, -0.15, 0.9, -0.19, 0.72); if (gaun) { c.quadraticCurveTo(-0.28, 0.5, -0.33, 0.33); c.quadraticCurveTo(0, 0.27, 0.33, 0.33); c.quadraticCurveTo(0.28, 0.5, 0.19, 0.72); } else { c.bezierCurveTo(-0.2, 0.52, 0.2, 0.52, 0.19, 0.72); } c.bezierCurveTo(0.15, 0.9, 0.24, 1.0, 0.15, 1.15); c.closePath(); };
  b(); isi(baju); c.save(); b(); c.clip(); c.fillStyle = aksen; if (gaun) { c.fillRect(-1, 0.72, 2, 0.06); for (let i = 0; i < 12; i++) { bulat(-0.3 + ((i * 0.19) % 0.62), 0.36 + ((i * 0.107) % 0.34), 0.02, 0.02); c.fill(); } } else { c.fillRect(-1, 0.4, 2, 0.24); for (let i = 0; i < 4; i++) c.fillRect(-1, 0.74 + i * 0.1, 2, 0.03); } c.fillStyle = UNGU; bulat(-s * 0.24, 0.8, 0.12, 0.5); c.fill(); c.restore(); b(); c.lineWidth = 0.03; c.strokeStyle = TINTA; c.stroke();
  k.alur([0.06, 0.66], [0.17, 0.66], [0.17, 0.52], [0.06, 0.52]); isi("#fffdf8", 0.014); coret("#d8402c", 0.016, [0.08, 0.61], [0.15, 0.61]); coret("#d8402c", 0.016, [0.08, 0.56], [0.13, 0.56]);
  pipa(K, 0.07, [0, 1.14], [0, 1.22]); c.beginPath(); c.ellipse(0, 1.43, 0.215, 0.27, 0, 0, 7); isi(K, 0.032); c.save(); c.clip(); c.fillStyle = UNGU; bulat(-s * 0.2, 1.4, 0.1, 0.3); c.fill(); c.restore(); coret("rgba(90,60,40,.35)", 0.013, [0, 1.52], [0.02, 1.43], [0, 1.39]); coret("rgba(255,255,255,.8)", 0.02, [s * 0.08, 1.63], [s * 0.14, 1.58], [s * 0.165, 1.5]);
}} /><BayanganSentuh pos={[pos[0], pos[1] + 0.02, pos[2]]} uk={[0.7 * u, 0.3 * u]} kuat={0.7} /></>;

/** Sikat gigi dari tangan ke mulut, lengkap dengan busanya. Titik dalam ukuran dunia, relatif terhadap tapak tokoh. */
export const SikatGigi: React.FC<{ pos: V3; arah?: number; tangan: Titik; mulut: Titik; busa?: number }> = ({ pos, arah = 0, tangan: t, mulut: m, busa = 1 }) => <Bidang pos={[pos[0] + Math.sin(arah) * 0.03, pos[1], pos[2] + Math.cos(arah) * 0.03]} arah={arah} l={1.5} t={2} gambar={(k) => { const d = Math.atan2(m[1] - t[1], m[0] - t[0]), e: Titik = [t[0] - Math.cos(d) * 0.07, t[1] - Math.sin(d) * 0.07]; k.pipa("#3fa39a", 0.026, e, m); for (const [x, y, r] of [[-0.05, 0, 0.034], [0.0, -0.03, 0.042], [0.05, 0.0, 0.036], [0.01, 0.02, 0.034], [0.02, -0.085 * busa, 0.022]]) { k.bulat(m[0] + x, m[1] + y, r, r); k.isi("#fff", 0.014); } for (const [x, y, r] of [[-0.04, 0, 0.026], [0.01, -0.02, 0.034], [0.045, 0.0, 0.026]]) { k.bulat(m[0] + x, m[1] + y, r, r); k.isi("#fff", 0); } k.bulat(t[0], t[1], 0.045, 0.045); k.isi(TINTA, 0); for (const q of [-0.024, 0, 0.024]) k.coret(TINTA, 0.02, [t[0] + q, t[1] - 0.02], [t[0] + q - 0.012, t[1] + 0.056]); }} />;
/** HP raksasa berisi pesan suara Ibu. */
export const HpIbu: React.FC<{ pos: V3; arah?: number; u?: number; pose: Pose }> = ({ pos, arah, u = 1, pose }) => {
  const foto = useMemo(() => { const e = document.createElement("canvas"); e.width = e.height = 1152; return e; }, []);
  return <Bidang pos={pos} arah={arah} l={1.25} t={2.1} u={u} gambar={(k) => { const { c, isi, coret, bulat } = k; lukis(foto.getContext("2d")!, "ibu", pose, k.s > 0);
    c.beginPath(); c.roundRect(-0.52, 0.02, 1.04, 1.86, 0.13); isi("#2a2628", 0.036); c.beginPath(); c.roundRect(-0.46, 0.1, 0.92, 1.7, 0.07); isi("#dcefe6", 0.012); c.save(); c.clip(); c.fillStyle = "#f2c9a0"; c.fillRect(-0.46, 0.72, 0.92, 1.1); bulat(0, 1.2, 0.41, 0.41); isi("#fbe7c6", 0); c.save(); c.translate(0, 1.07); c.scale(1, -1); c.drawImage(foto, -1.0, -1.17, 2.0, 2.0); c.restore();
      c.fillStyle = "#3f8f6e"; c.fillRect(-0.46, 0.1, 0.92, 0.64); c.fillRect(-0.46, 1.66, 0.92, 0.2); c.restore();
    c.beginPath(); c.roundRect(-0.38, 0.4, 0.76, 0.24, 0.08); isi("#f4fff6", 0.016); k.alur([-0.32, 0.46], [-0.32, 0.58], [-0.23, 0.52]); isi("#3f8f6e", 0.01); for (let i = 0; i < 13; i++) { const h = 0.02 + 0.045 * Math.abs(Math.sin(i * 1.9)); coret(i < 5 ? "#3f8f6e" : "#9db8aa", 0.02, [-0.16 + i * 0.038, 0.52 - h], [-0.16 + i * 0.038, 0.52 + h]); }
    c.save(); c.scale(1, -1); c.textAlign = "center"; c.fillStyle = "#fffaf0"; c.font = "0.115px Lilita"; c.fillText("IBU", 0, -1.69); c.font = "0.075px Lilita"; c.fillText("dikirim kemarin", 0, -0.24); c.restore(); coret("rgba(255,255,255,.55)", 0.02, [0.3 * k.s, 1.72], [0.4 * k.s, 1.55]);
  }} />;
};
/** Buku utang bersampul merah. */
export const BukuUtang: React.FC<{ pos: V3; arah?: number; u?: number }> = ({ pos, arah, u = 1 }) => <Bidang pos={pos} arah={arah} l={0.5} t={0.62} u={u} gambar={(k) => { const { c, isi, coret } = k; k.alur([-0.17, 0.02], [0.18, 0.0], [0.2, 0.42], [-0.15, 0.44]); isi("#fff6e4", 0.02); k.alur([-0.19, 0.03], [0.15, 0.02], [0.17, 0.42], [-0.17, 0.45]); isi("#c8352c", 0.022); c.save(); c.translate(-0.01, 0.25); c.rotate(-0.04); c.fillStyle = "#fff6e4"; c.fillRect(-0.125, -0.06, 0.25, 0.14); c.scale(1, -1); c.textAlign = "center"; c.font = "0.085px Lilita"; c.fillStyle = TINTA; c.fillText("UTANG", 0, 0.02); c.restore(); coret("#8c1f1a", 0.014, [-0.14, 0.06], [-0.125, 0.41]); }} />;
/** Sapu lidi bergagang bambu. */
export const SapuLidi: React.FC<{ pos: V3; arah?: number; miring?: number }> = ({ pos, arah, miring = 0 }) => <Bidang pos={pos} arah={arah} l={1.2} t={1.9} gambar={(k) => { const m = miring; for (let i = -6; i < 7; i++) k.coret("#17110f", 0.024, [0, 0.42], [i * 0.018, 0.2], [i * 0.032, 0.02 + 0.006 * (i % 3)]); for (let i = -6; i < 7; i++) k.coret(i % 2 ? "#d9b46a" : "#b98a45", 0.014, [0, 0.42], [i * 0.018, 0.2], [i * 0.032, 0.03 + 0.006 * (i % 3)]); k.pipa("#d8c07a", 0.032, [0, 0.4], [m, 1.62]); k.pipa("#d8402c", 0.05, [-0.03, 0.4], [0.03, 0.4]); }} />;
export { gambarKucing, LURAH, MACAN };
