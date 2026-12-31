// Delapan tokoh acuan (docs/ATURAN-VIDEO.md bagian 26.3 dan 26.4): bentuk badan, umur, dan pakaian. Tinggi dihitung terhadap pria dewasa.
import * as THREE from "three";
import { bulat, gabung, hiasan, ikal, jabrik, kacamata, kumisTurun, peci, pitaRambut, rambut, sisir, sisiUban, terurai, untai } from "../tokoh3d/hiasan";
import type { Busana } from "../tokoh3d/TokohBaju";
import type { Pose, Rupa } from "../tokoh3d/Tokoh3D";
import { kulit, TINTA, V3 } from "../tokoh3d/tinta";

export type C = CanvasRenderingContext2D;
export type P = (az: number, t: number, luar?: number) => V3;

// ---- Rincian jahitan
export const garis = (c: C, w: string, t: number, putus: number[] = []) => { c.strokeStyle = w; c.lineWidth = t; c.lineCap = c.lineJoin = "round"; c.setLineDash(putus); };
export const jalur = (c: C, p: [number, number][]) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
/** Saku tempel dengan jahitan putus-putus dan tutup. */
export const saku = (c: C, x: number, y: number, w: number, h: number, a: string, benang: string, tutup = false) => { c.fillStyle = a; garis(c, TINTA, 6); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h * 0.78); c.lineTo(x + w / 2, y + h); c.lineTo(x, y + h * 0.78); c.closePath(); c.fill(); c.stroke(); garis(c, benang, 3, [9, 8]); jalur(c, [[x + 9, y + 12], [x + 9, y + h * 0.72], [x + w / 2, y + h - 13], [x + w - 9, y + h * 0.72], [x + w - 9, y + 12]]); c.setLineDash([]); if (tutup) { garis(c, TINTA, 5); jalur(c, [[x, y + h * 0.24], [x + w, y + h * 0.24]]); } };
export const kancing = (c: C, h: number, dari: number, sampai: number, n: number, a: string, benang: string) => { garis(c, TINTA, 6); jalur(c, [[490, h * dari], [490, h * sampai]]); garis(c, benang, 3, [9, 8]); jalur(c, [[536, h * dari], [536, h * sampai]]); c.setLineDash([]); for (let i = 0; i < n; i++) { c.fillStyle = a; garis(c, TINTA, 4); c.beginPath(); c.arc(513, h * (dari + ((i + 0.6) / n) * (sampai - dari)), 10, 0, 7); c.fill(); c.stroke(); } };
/** Lipatan kain di pinggang. */
export const lipatan = (c: C, h: number, y: number, a = "rgba(23,17,15,.42)") => { garis(c, a, 6); for (const [x, p, b] of [[322, 46, -12], [344, 32, 16], [702, -46, -12], [680, -32, 16]]) { c.beginPath(); c.moveTo(x, h * y + b); c.quadraticCurveTo(x + p * 0.5, h * y + b + 10, x + p, h * y + b + 4); c.stroke(); } };
/** Jahitan sejajar tepi bawah. */
export const kelim = (c: C, y: number, a: string) => { garis(c, a, 4, [12, 9]); jalur(c, [[0, y], [1024, y]]); c.setLineDash([]); };
const bunga = (c: C, x: number, y: number, u: number, a: string, inti: string) => { c.fillStyle = a; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257 - 0.3) * u * 0.55, y + Math.sin(k * 1.257 - 0.3) * u * 0.55, u * 0.4, 0, 7); c.fill(); } c.fillStyle = inti; c.beginPath(); c.arc(x, y, u * 0.28, 0, 7); c.fill(); };
const kebun = (c: C, h: number, kolom: number, u: number, a: string[], inti: string) => { const l = 1024 / kolom, n = Math.round(h / l); for (let j = 0; j < n; j++) for (let i = 0; i < kolom; i++) bunga(c, (i + (j % 2 ? 0.75 : 0.25)) * l, (j + 0.5) * (h / n), u * (0.85 + 0.25 * ((i + j) % 2)), a[(i + j) % a.length], inti); };
/** Batik kawung: empat kelopak bersilang. */
export const kawung = (c: C, h: number, a: string, titik: string, l = 85.33) => { for (let j = 0; j * l < h + l; j++) for (let i = 0; i < 1024 / l; i++) { const x = (i + 0.5) * l, y = (j + 0.5) * l; c.fillStyle = a; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * Math.PI / 2 + 0.785) * l * 0.29, y + Math.sin(k * Math.PI / 2 + 0.785) * l * 0.29, l * 0.24, l * 0.12, k * Math.PI / 2 + 0.785, 0, 7); c.fill(); } c.fillStyle = titik; c.beginPath(); c.arc(x, y, l * 0.06, 0, 7); c.fill(); } };
export const pita = (p: V3[], l: number, tutup = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), tutup), p.length * 5, l, 8, tutup);
const kalung = (q: P, r: number, turun: number, w: string) => [{ g: pita(Array.from({ length: 15 }, (_, i) => { const x = (i / 14 - 0.5) * 2; return q(x * 0.95, 0.9 - turun * (1 - x * x), 0.045); }), 0.02 * r), w, t: 0.018 }, { g: new THREE.SphereGeometry(0.062 * r, 14, 12), w, t: 0.022, pos: q(0, 0.9 - turun - 0.02, 0.07) }];
/** Kerah bulat lebar untuk gaun anak. */
const kerahPeter = (q: P, w: string) => [-1, 1].map((s) => ({ g: kulit((u, v) => q(s * (0.05 + 1.5 * u), 0.93 - v * (0.05 + 0.12 * Math.sin(Math.min(1, u * 1.6 + 0.12) * Math.PI) ** 0.6), 0.04), 24, 6, s < 0), w, t: 0, tepi: [24, 6] as [number, number] }));

// ---- Pakaian
const kemejaLinen: Busana = {
  atas: { warna: "#3f7cac", bawah: 0.26, masuk: true, lengan: 0.6, lebar: 0.175, ujung: "#2f6590", kerah: "kemeja", warnaKerah: "#5b97c4", corak: (c, _w, h) => { kancing(c, h, 0.24, 1, 5, "#fff6e4", "#b9d9ee"); saku(c, 612, h * 0.3, 96, 104, "#4a89b9", "#b9d9ee", true); garis(c, "#b9d9ee", 4, [12, 9]); jalur(c, [[300, h * 0.17], [420, h * 0.13]]); jalur(c, [[724, h * 0.17], [604, h * 0.13]]); c.setLineDash([]); lipatan(c, h, 0.6); } },
  celana: { warna: "#d8bd8c", panjang: 0.97, lebar: 0.19 }, sabuk: "#6b3f26", sepatu: { jenis: "sepatu", warna: "#7b4a2d", sol: "#33211a" } };
const blusRokLipit: Busana = {
  atas: { warna: "#fff3df", bawah: 0.43, lengan: 0.93, lebar: 0.165, ujung: "#f3dcb8", kerah: "v", warnaKerah: "#f3dcb8", corak: (c, _w, h) => { garis(c, "#e6c795", 5); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) jalur(c, [[512 + s * (70 + i * 26), h * 0.2], [512 + s * (52 + i * 22), h * 0.52]]); lipatan(c, h, 0.52); } },
  rok: { warna: "#b5503c", atas: 0.44, panjang: 1.42, mekar: 0.36, luar: true, corak: (c, w, h) => { for (let i = 0; i < 22; i++) { c.fillStyle = i % 2 ? "rgba(92,24,20,.3)" : "rgba(255,196,150,.14)"; c.fillRect((i * w) / 22, 0, w / 22, h); } c.fillStyle = "#8f3a2b"; c.fillRect(0, 0, w, h * 0.05); kelim(c, h * 0.95, "#f0b28c"); } },
  sepatu: { jenis: "sepatu", warna: "#8a4a35", sol: "#4a271d" },
  hias: (q, r) => [{ g: pita(Array.from({ length: 28 }, (_, i) => q((i / 28) * 2 * Math.PI, 0.455, 0.03)), 0.075 * r, true), w: "#6d3a29", t: 0.045 }, { g: new THREE.TorusGeometry(0.1 * r, 0.032 * r, 8, 22), w: "#f0c65a", t: 0.022, pos: q(0, 0.455, 0.13) }, ...kalung(q, r, 0.17, "#f0c65a")] };
const jaketVarsity: Busana = {
  atas: { warna: "#fffaf0", bawah: 0.18, lengan: 0.3, kerah: "bulat", warnaKerah: "#cfd6df", corak: (c, w, h) => { c.fillStyle = "#24467a"; for (let i = 0; i < 6; i++) c.fillRect(0, h * (0.26 + i * 0.1), w, 17); } },
  luar: { warna: "#2c3f63", bawah: 0.17, buka: 0.42, lengan: 0.93, ujung: "#d9483b", kerah: false, corak: (c, w, h) => { c.fillStyle = "#d9483b"; c.fillRect(0, h * 0.76, w, h * 0.08); c.fillStyle = "#fffaf0"; c.fillRect(0, h * 0.785, w, 9); garis(c, TINTA, 6); jalur(c, [[330, h * 0.6], [385, h * 0.7]]); jalur(c, [[694, h * 0.6], [639, h * 0.7]]); c.fillStyle = "#f4b93c"; garis(c, "#fffaf0", 5); c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * 0.6283 - 1.5708, q = k % 2 ? 17 : 40; c.lineTo(655 + Math.cos(a) * q, h * 0.36 + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); } },
  celana: { warna: "#6f93b8", panjang: 0.9, lebar: 0.18, lipat: "#a9c6df" }, sepatu: { jenis: "sepatu", warna: "#d9483b", sol: "#fffaf0" } };
const kardiganRok: Busana = {
  atas: { warna: "#fffaf0", bawah: 0.3, lengan: 0.3, kerah: "bulat", warnaKerah: "#f3d9e2", corak: (c, _w, h) => { bunga(c, 512, h * 0.42, 34, "#ef7f9b", "#f4b93c"); garis(c, "#5f9b72", 6); jalur(c, [[512, h * 0.47], [512, h * 0.56]]); } },
  luar: { warna: "#8f7ac2", bawah: 0.26, buka: 0.5, lengan: 0.93, ujung: "#6f5aa6", corak: (c, w, h) => { garis(c, "rgba(60,40,110,.28)", 4); for (let i = 0; i < 52; i++) jalur(c, [[i * 20, 0], [i * 20, h]]); c.fillStyle = "#6f5aa6"; c.fillRect(0, h * 0.68, w, h * 0.07); for (const x of [402, 622]) for (let i = 0; i < 3; i++) { c.fillStyle = "#f4d27a"; garis(c, TINTA, 4); c.beginPath(); c.arc(x, h * (0.36 + i * 0.12), 11, 0, 7); c.fill(); c.stroke(); } } },
  rok: { warna: "#d95f76", atas: 0.36, panjang: 0.62, mekar: 0.34, corak: (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "rgba(90,20,50,.35)" : "rgba(255,240,225,.5)"; c.fillRect(i * 64, 0, i % 2 ? 26 : 9, h); } for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? "rgba(90,20,50,.35)" : "rgba(255,240,225,.5)"; c.fillRect(0, j * 108 + 30, w, j % 2 ? 26 : 9); } } },
  sepatu: { jenis: "sepatu", warna: "#fffaf0", sol: "#ef7f9b" } };
const poloKargo: Busana = {
  atas: { warna: "#f4b93c", bawah: 0.2, lengan: 0.42, lebar: 0.2, ujung: "#2f7f77", kerah: "kemeja", warnaKerah: "#2f7f77", corak: (c, w, h) => { c.fillStyle = "#2f7f77"; for (let i = 0; i < 2; i++) c.fillRect(0, h * (0.46 + i * 0.15), w, 34); c.fillStyle = "#fffaf0"; c.fillRect(0, h * 0.55, w, 12); garis(c, TINTA, 5); jalur(c, [[512, h * 0.22], [512, h * 0.42]]); for (const y of [0.28, 0.37]) { c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(532, h * y, 9, 0, 7); c.fill(); c.stroke(); } kelim(c, h * 0.77, "#8a5a12"); } },
  celana: { warna: "#5a6b4a", panjang: 0.6, lebar: 0.23, lipat: "#6f8159" }, sepatu: { jenis: "sepatu", warna: "#3b7fc4", sol: "#fffaf0" } };
const gaunAnak: Busana = {
  atas: { warna: "#2fa39a", bawah: 0.49, lengan: 0.3, lebar: 0.21, ujung: "#fff6e4", kerah: "bulat", warnaKerah: "#fff6e4", corak: (c, _w, h) => { for (const y of [0.36, 0.48]) { c.fillStyle = "#fff6e4"; garis(c, TINTA, 4); c.beginPath(); c.arc(512, h * y, 11, 0, 7); c.fill(); c.stroke(); } } },
  rok: { warna: "#2fa39a", atas: 0.5, panjang: 0.5, mekar: 0.42, luar: true, corak: (c, w, h) => { kebun(c, h * 0.84, 9, 30, ["#fff6e4", "#ffd1c2"], "#f4b93c"); c.fillStyle = "#fff6e4"; c.fillRect(0, h * 0.88, w, h * 0.12); for (let i = 0; i < 32; i++) { c.beginPath(); c.arc(i * 32 + 16, h * 0.88, 16, Math.PI, 0); c.fill(); } } },
  sepatu: { jenis: "sepatu", warna: "#d8445a", sol: "#7c1f33" }, hias: (q, r) => [...kerahPeter(q, "#fff6e4"), { g: pita(Array.from({ length: 28 }, (_, i) => q((i / 28) * 2 * Math.PI, 0.5, 0.05)), 0.07 * r, true), w: "#d8445a", t: 0.04 }, ...[-1, 1].map((s) => ({ g: new THREE.SphereGeometry(0.17 * r, 14, 10).scale(1, 0.7, 0.5).translate(s * 0.16 * r, 0, 0).rotateZ(s * 0.35), w: "#d8445a", t: 0.035, pos: q(0, 0.5, 0.13) }))] };
const batikKakek: Busana = {
  atas: { warna: "#6b3a22", bawah: 0.12, lengan: 0.44, lebar: 0.2, ujung: "#3d2115", kerah: "kemeja", warnaKerah: "#3d2115", corak: (c, w, h) => { kawung(c, h, "#e2b56a", "#fff0cf"); c.fillStyle = "#3d2115"; c.fillRect(478, 0, 72, h); c.fillRect(0, h * 0.83, w, h * 0.05); kancing(c, h, 0.24, 0.86, 5, "#e2b56a", "#a9763d"); saku(c, 618, h * 0.32, 92, 92, "#8a4f2f", "#e2b56a"); } },
  celana: { warna: "#3c4248", panjang: 0.96, lebar: 0.2 }, sepatu: { jenis: "sandal", warna: "#8a5a35" } };
const kebayaNenek: Busana = {
  atas: { warna: "#3f8f7b", bawah: 0.2, lengan: 0.92, lebar: 0.175, ujung: "#d9efe2", kerah: "v", warnaKerah: "#d9efe2", corak: (c, _w, h) => { kebun(c, h * 0.72, 11, 19, ["#cfe9da", "#a9d6c2"], "#f0c65a"); garis(c, TINTA, 5); jalur(c, [[512, h * 0.4], [512, h * 0.8]]); for (let i = 0; i < 3; i++) { c.fillStyle = "#f0c65a"; garis(c, TINTA, 4); c.beginPath(); c.arc(512, h * (0.46 + i * 0.12), 12, 0, 7); c.fill(); c.stroke(); } c.fillStyle = "#d9efe2"; for (let i = 0; i < 28; i++) { c.beginPath(); c.arc(i * 37 + 18, h * 0.8, 20, Math.PI, 0); c.fill(); } } },
  rok: { warna: "#7a3b2e", atas: 0.36, panjang: 1.66, mekar: 0.03, corak: (c, w, h) => { kawung(c, h, "#e6b877", "#fff0cf", 102.4); c.fillStyle = "#4b211a"; c.fillRect(0, h * 0.92, w, h * 0.08); } }, sepatu: { jenis: "sandal", warna: "#b98042" },
  hias: (q, r) => [{ g: pita(Array.from({ length: 11 }, (_, i) => q(1.3 - (i / 10) * 0.6, 0.9 - (i / 10) * 0.7, 0.1)), 0.11 * r), w: "#e0a53c", t: 0.04 }, { g: pita(Array.from({ length: 11 }, (_, i) => q(1.45 + (i / 10) * 0.65, 0.9 - (i / 10) * 0.5, 0.1)), 0.11 * r), w: "#e0a53c", t: 0.04 }] };

export type Tokoh = { nama: string; peran: string; umur: number; rupa: Rupa; wajah: Partial<Pose>; tongkat?: boolean };
export const PRIA: Rupa = { siluet: "pria", r: 0.28, kepala: [0.95, 1.06, 0.16], badan: [0.84, 2.3, 0], kaki: 2.3, lengan: 2.25, alis: 0.135, mata: [0.165, 0.22], busana: kemejaLinen, hias: hiasan(sisir("#2a1c17", 1)) };
export const WANITA: Rupa = { siluet: "wanita", r: 0.268, kepala: [0.94, 1.02, -0.02], badan: [0.76, 2.2, 0], kaki: 2.4, lengan: 2.1, alis: 0.065, mata: [0.185, 0.245], pipi: true, lentik: true, busana: blusRokLipit, hias: hiasan(gabung(terurai("#4a2a20", 1.95, { buka: 1.0, ombak: 0.07 }), rambut("#4a2a20", { dahi: 0.6, bawah: -0.1, buka: 1.0, tebal: 0.12, poni: 0.03 }))) };
export const REMAJA_PRIA: Rupa = { siluet: "pria", r: 0.265, kepala: [0.94, 1.03, 0.04], badan: [0.67, 1.95, 0], kaki: 2.45, lengan: 2.25, alis: 0.095, mata: [0.18, 0.24], busana: jaketVarsity, hias: hiasan(gabung(rambut("#1d1614", { dahi: 0.62, bawah: -0.8, buka: 1.35, tebal: 0.06 }), ikal("#1d1614", 0.25))) };
export const REMAJA_WANITA: Rupa = { siluet: "wanita", r: 0.262, kepala: [0.95, 1.0, 0], badan: [0.69, 2.0, 0], kaki: 2.4, lengan: 2.05, alis: 0.065, mata: [0.195, 0.255], pipi: true, lentik: true, busana: kardiganRok, hias: hiasan(gabung(rambut("#2b1a22", { dahi: 0.52, bawah: -0.8, buka: 1.1, tebal: 0.1, poni: 0.07 }), untai("#2b1a22", 2.6, 0.95, [0.85, -1.5, -0.55], 0.33), pitaRambut("#f4b93c", 2.6, 0.95, 0.2))) };
export const ANAK_PRIA: Rupa = { siluet: "anak", r: 0.258, kepala: [1.06, 0.99, 0.12], badan: [0.7, 1.5, 0.05], kaki: 1.38, lengan: 1.55, alis: 0.08, mata: [0.215, 0.275], mataY: -0.04, pipi: true, busana: poloKargo, hias: hiasan(gabung(rambut("#33211a", { dahi: 0.5, bawah: -0.8, buka: 1.3, tebal: 0.11, poni: 0.06 }), jabrik("#33211a", 4, 0.34))) };
export const ANAK_WANITA: Rupa = { siluet: "anak", r: 0.252, kepala: [1.07, 0.97, 0.12], badan: [0.68, 1.4, 0.04], kaki: 1.25, lengan: 1.45, alis: 0.055, mata: [0.22, 0.28], mataY: -0.05, pipi: true, lentik: true, busana: gaunAnak, hias: hiasan(gabung(rambut("#3a221b", { dahi: 0.44, bawah: -0.8, buka: 1.12, tebal: 0.11, poni: 0.05 }), untai("#3a221b", 1.75, 0.6, [0.62, -0.95, -0.1], 0.27), untai("#3a221b", -1.75, 0.6, [-0.62, -0.95, -0.1], 0.27), pitaRambut("#d8445a", 1.6, 0.62, 0.17), pitaRambut("#d8445a", -1.6, 0.62, 0.17))) };
export const KAKEK: Rupa = { siluet: "pria", r: 0.275, kepala: [0.98, 1.04, 0.24], badan: [0.76, 2.05, 0.12], kaki: 1.95, lengan: 2.1, bungkuk: 0.24, keriput: true, warnaAlis: "#b9b4b0", alis: 0.15, mata: [0.145, 0.185], busana: batikKakek, hias: hiasan(gabung(sisiUban("#eeeae4", 0.16), peci("#1f1c24"), kumisTurun("#eeeae4", 0.12))) };
export const NENEK: Rupa = { siluet: "wanita", r: 0.27, kepala: [1.0, 0.98, 0.14], badan: [0.78, 1.95, 0.08], kaki: 2.1, lengan: 1.95, bungkuk: 0.2, keriput: true, warnaAlis: "#a39da0", alis: 0.06, mata: [0.15, 0.19], pipi: true, lentik: true, busana: kebayaNenek, hias: hiasan(gabung(rambut("#e4e0dc", { dahi: 0.6, bawah: -0.8, buka: 1.3, tebal: 0.08, poni: 0 }), bulat("#e4e0dc", Math.PI, 1.12, 0.24, 0.44), bulat("#f0c65a", 1.9, 1.12, 0.5, 0.11), kacamata("#8a4b38", 0.27))) };

export const TOKOH: Tokoh[] = [
  { nama: "Kakek", peran: "70 tahun", umur: 70, rupa: KAKEK, wajah: { senyum: 0.3, mata: [0.5, -0.1] }, tongkat: true },
  { nama: "Nenek", peran: "68 tahun", umur: 68, rupa: NENEK, wajah: { senyum: 0.8, mata: [-0.5, -0.1] } },
  { nama: "Pria dewasa", peran: "35 tahun", umur: 35, rupa: PRIA, wajah: { senyum: 0.6, mata: [0.5, 0] } },
  { nama: "Wanita dewasa", peran: "33 tahun", umur: 33, rupa: WANITA, wajah: { senyum: 0.8, mata: [-0.4, 0] } },
  { nama: "Remaja pria", peran: "16 tahun", umur: 16, rupa: REMAJA_PRIA, wajah: { senyum: 0.2, alis: 0.4, mata: [0.7, 0.1] } },
  { nama: "Remaja wanita", peran: "15 tahun", umur: 15, rupa: REMAJA_WANITA, wajah: { senyum: 0.9, mulut: 0.5, mata: [-0.5, 0.1] } },
  { nama: "Anak pria", peran: "9 tahun", umur: 9, rupa: ANAK_PRIA, wajah: { senyum: 1, mulut: 0.7, mata: [0.4, 0.4] } },
  { nama: "Anak wanita", peran: "7 tahun", umur: 7, rupa: ANAK_WANITA, wajah: { senyum: 1, mata: [-0.4, 0.5] } },
];
/** Tinggi kepala ke lantai, tanpa rambut. */
export const tinggi = (R: Rupa) => (R.kaki + R.badan[1] + 2 * R.kepala[1] - 0.17) * R.r;
