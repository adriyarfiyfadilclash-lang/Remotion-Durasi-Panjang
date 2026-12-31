// Calon tokoh utama: remaja 17 tahun, pria dan wanita, tiga pilihan pakaian serbaguna. Menunggu pilihan pengguna.
import * as THREE from "three";
import { acak, bulat, gabung, hiasan, rambut, terurai } from "../tokoh3d/hiasan";
import type { Busana } from "../tokoh3d/TokohBaju";
import type { Pose, Rupa } from "../tokoh3d/Tokoh3D";
import { TINTA } from "../tokoh3d/tinta";
import { C, garis, jalur, kelim, lipatan, P, pita, saku, Tokoh } from "./pemeran";

/** Tas selempang kecil: ciri khas yang selalu dibawa, apa pun bajunya. */
export const tas = (s: number, warna: string, tali: string) => (q: P, r: number): { g: THREE.BufferGeometry; w: string; t: number }[] => {
  const az = s * 0.72, p = q(az, 0.19, 0.17), kotak = new THREE.CapsuleGeometry(0.2 * r, 0.3 * r, 8, 20).rotateZ(Math.PI / 2).scale(1, 1.15, 0.55).rotateY(az);
  const tali2: { g: THREE.BufferGeometry; w: string; t: number }[] = [1.35, -4.93].map((dari) => ({ g: pita(Array.from({ length: 13 }, (_, i) => q(-s * (dari - (i / 12) * (dari > 0 ? 2.3 : -3.98)), 0.9 - (i / 12) * 0.62, 0.12)), 0.045 * r), w: tali, t: 0.03 }));
  return [...tali2, { g: kotak.translate(...p), w: warna, t: 0.045 }, { g: pita([-0.2, 0, 0.2].map((x) => q(az + x, 0.225, 0.31)), 0.018 * r), w: TINTA, t: 0 }];
};
const kausPolos = (c: C, _w: number, h: number) => { lipatan(c, h, 0.6, "rgba(23,17,15,.28)"); kelim(c, h * 0.8, "rgba(120,95,60,.55)"); };
/** Kemeja luaran: saku dada dobel, kancing, jahitan tepi. */
const luaran = (benang: string, gelap: string) => (c: C, w: number, h: number) => { for (const x of [330, 618]) saku(c, x, h * 0.34, 82, 88, gelap, benang, true); garis(c, benang, 4, [12, 9]); for (const x of [438, 586]) jalur(c, [[x, h * 0.12], [x, h]]); c.setLineDash([]); for (let i = 0; i < 4; i++) { c.fillStyle = "#fff6e4"; garis(c, TINTA, 4); c.beginPath(); c.arc(604, h * (0.26 + i * 0.16), 10, 0, 7); c.fill(); c.stroke(); } kelim(c, h * 0.84, benang); garis(c, benang, 4); jalur(c, [[0, h * 0.24], [250, h * 0.24]]); jalur(c, [[774, h * 0.24], [w, h * 0.24]]); };
const hudi = (strip: string, tepi: string) => (c: C, w: number, h: number) => { c.fillStyle = strip; c.fillRect(0, h * 0.4, w, 46); c.fillStyle = "#fff6e4"; c.fillRect(0, h * 0.4 + 46, w, 12); c.fillStyle = tepi; garis(c, TINTA, 6); c.beginPath(); c.moveTo(420, h * 0.58); c.lineTo(604, h * 0.58); c.lineTo(650, h * 0.74); c.lineTo(374, h * 0.74); c.closePath(); c.fill(); c.stroke(); c.fillStyle = tepi; c.fillRect(0, h * 0.77, w, h * 0.07); garis(c, "rgba(23,17,15,.3)", 3); for (let i = 0; i < 70; i++) jalur(c, [[i * 15, h * 0.775], [i * 15, h * 0.835]]); };

const sepatuPutih = (sol: string): Busana["sepatu"] => ({ jenis: "sepatu", warna: "#fffaf0", sol });
export const PA: Busana = { atas: { warna: "#fff6e4", bawah: 0.17, lengan: 0.3, kerah: "bulat", warnaKerah: "#e9d7b4", corak: kausPolos }, luar: { warna: "#c9503f", bawah: 0.12, buka: 0.42, lengan: 0.62, ujung: "#a53d30", kerah: true, corak: luaran("#ffc9a8", "#d65f4b") }, celana: { warna: "#2f3f5c", panjang: 0.93, lebar: 0.185, lipat: "#5a6f92" }, sepatu: sepatuPutih("#c9503f"), hias: tas(1, "#3f7f77", "#2c5d57") };
const PB: Busana = { atas: { warna: "#2f8f95", bawah: 0.16, lengan: 0.94, lebar: 0.19, ujung: "#247277", kerah: "tudung", corak: hudi("#f4b93c", "#247277") }, celana: { warna: "#4c5262", panjang: 0.95, lebar: 0.185 }, sepatu: sepatuPutih("#2f8f95"), hias: tas(1, "#d9783a", "#8c4a22") };
const PC: Busana = { atas: { warna: "#fff3df", bawah: 0.17, lengan: 0.93, lebar: 0.18, ujung: "#2f6b53", kerah: "kemeja", warnaKerah: "#fffaf0", corak: (c, w, h) => { c.fillStyle = "#2f6b53"; for (let i = 0; i < 4; i++) c.fillRect(0, h * (0.26 + i * 0.16), w, 46); garis(c, TINTA, 5); jalur(c, [[512, h * 0.18], [512, h * 0.4]]); for (const y of [0.24, 0.32]) { c.fillStyle = "#f4b93c"; c.beginPath(); c.arc(530, h * y, 9, 0, 7); c.fill(); c.stroke(); } kelim(c, h * 0.8, "#2f6b53"); } }, celana: { warna: "#b98d5a", panjang: 0.96, lebar: 0.185 }, sepatu: sepatuPutih("#2f6b53"), hias: tas(1, "#3b4a6b", "#27334d") };
const WA: Busana = { atas: { warna: "#fffaf0", bawah: 0.2, lengan: 0.3, kerah: "bulat", warnaKerah: "#e9d7b4", corak: kausPolos }, luar: { warna: "#e9a93c", bawah: 0.04, buka: 0.44, lengan: 0.9, ujung: "#c98722", kerah: true, corak: luaran("#fff0cf", "#f2ba58") }, celana: { warna: "#2f3f5c", panjang: 0.93, lebar: 0.2, lipat: "#5a6f92" }, sepatu: sepatuPutih("#e9a93c"), hias: tas(1, "#c9503f", "#8f3a2b") };
const WB: Busana = { atas: { warna: "#e2758a", bawah: 0.14, lengan: 0.94, lebar: 0.185, ujung: "#c25a70", kerah: "tudung", corak: hudi("#fff6e4", "#c25a70") }, celana: { warna: "#5f86ad", panjang: 0.92, lebar: 0.2, lipat: "#a9c6df" }, sepatu: sepatuPutih("#e2758a"), hias: tas(1, "#3f7f77", "#2c5d57") };
const WC: Busana = { atas: { warna: "#2f8f86", bawah: 0.16, lengan: 0.3, kerah: "bulat", warnaKerah: "#23716a", corak: kausPolos }, luar: { warna: "#f0dfc0", bawah: 0.0, buka: 0.5, lengan: 0.93, ujung: "#cfae7c", corak: (c, w, h) => { garis(c, "rgba(150,110,60,.32)", 5); for (let i = 0; i < 44; i++) jalur(c, [[i * 24, 0], [i * 24, h]]); for (const x of [380, 575]) saku(c, x - 20, h * 0.62, 96, 100, "#e2cba2", "#b98d5a"); kelim(c, h * 0.93, "#b98d5a"); } }, celana: { warna: "#7a4a35", panjang: 0.95, lebar: 0.2 }, sepatu: sepatuPutih("#2f8f86"), hias: tas(1, "#c9503f", "#8f3a2b") };

export const DASAR_P: Omit<Rupa, "busana"> = { siluet: "pria", r: 0.268, kepala: [0.93, 1.03, 0.02], badan: [0.7, 2.05, 0], kaki: 2.36, lengan: 2.2, alis: 0.11, mata: [0.18, 0.24], mataY: 0.03, hias: hiasan(acak("#3a231a", 1)) };
const DASAR_W: Omit<Rupa, "busana"> = { siluet: "wanita", r: 0.264, kepala: [0.95, 1.01, 0], badan: [0.72, 2.05, 0], kaki: 2.34, lengan: 2.05, alis: 0.07, mata: [0.19, 0.25], pipi: true, lentik: true, hias: hiasan(gabung(terurai("#2b1a1c", 1.12, { buka: 1.0, lebar: 0.18, ombak: 0.03 }), rambut("#2b1a1c", { dahi: 0.56, bawah: -0.2, buka: 1.0, tebal: 0.12, poni: 0.06 }), bulat("#f4b93c", 0.86, 0.5, 0.15, 0.13, [1.3, 0.7, 0.7]))) };
const wajahP: Partial<Pose> = { senyum: 0.8, alis: 0.2, mata: [0.4, 0.05] }, wajahW: Partial<Pose> = { senyum: 0.9, alis: 0.2, mata: [0.4, 0.05] };
const orang = (d: Omit<Rupa, "busana">, w: Partial<Pose>) => (nama: string, peran: string, busana: Busana): Tokoh => ({ nama, peran, umur: 17, rupa: { ...d, busana }, wajah: w });
const p = orang(DASAR_P, wajahP), w = orang(DASAR_W, wajahW);
export const UTAMA = {
  pria: [p("1. Kemeja luaran", "kaus krem, celana biru tua", PA), p("2. Hoodie", "celana abu gelap", PB), p("3. Kaus kerah garis", "celana cokelat muda", PC)],
  wanita: [w("4. Kemeja luaran", "kaus putih, celana biru tua", WA), w("5. Hoodie", "celana jin", WB), w("6. Kardigan", "kaus hijau, celana cokelat", WC)],
};
