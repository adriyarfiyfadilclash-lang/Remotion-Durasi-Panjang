// TOKOH TETAP channel (dipilih pengguna 31 Des 2026): remaja pria 17 tahun. Wajah, rambut, dan badan tidak boleh berubah; hanya `busana` yang mengikuti tema.
// Ciri yang selalu ada: rambut cokelat acak, sentuhan merah bata (#c9503f), dan tas selempang hijau bila keluar rumah. "Raka" masih nama usulan.


import type { Busana } from "../tokoh3d/TokohBaju";
import type { Pose, Rupa } from "../tokoh3d/Tokoh3D";
import { kulit, TINTA } from "../tokoh3d/tinta";
import { C, garis, jalur, kancing, kawung, kelim, lipatan, P, saku, Tokoh } from "./pemeran";
import { DASAR_P, PA, tas } from "./utama";

export const BATA = "#c9503f";
const tasHijau = tas(1, "#3f7f77", "#2c5d57");
/** Dasi segitiga menempel di dada. */
const dasi = (warna: string) => (q: P) => [{ g: kulit((u, v) => { const l = v < 0.12 ? 0.1 : 0.07 + 0.13 * Math.min(1, (v - 0.12) / 0.66) * (v > 0.82 ? 1 - (v - 0.82) / 0.18 : 1); return q((u - 0.5) * 2 * l, 0.84 - 0.48 * v, 0.05); }, 8, 28), w: warna, t: 0, tepi: [8, 28] as [number, number] }];
/** Kaus olahraga dengan nomor. */
const jersi = (c: C, w: number, h: number) => { c.fillStyle = "#fff6e4"; for (const x of [300, 690]) c.fillRect(x, 0, 34, h); c.fillRect(0, h * 0.76, w, 14); c.font = `900 ${h * 0.3}px Poppins, sans-serif`; c.textAlign = "center"; garis(c, TINTA, 10); c.strokeText("17", 512, h * 0.6); c.fillText("17", 512, h * 0.6); lipatan(c, h, 0.68, "rgba(23,17,15,.3)"); };

export const BAJU = {
  utama: PA,
  sekolah: { atas: { warna: "#fffaf0", bawah: 0.26, masuk: true, lengan: 0.42, lebar: 0.19, kerah: "kemeja", corak: (c, _w, h) => { kancing(c, h, 0.24, 1, 5, "#e7d9bd", "#d8ccb2"); saku(c, 608, h * 0.33, 88, 90, "#fffaf0", "#cbbfa5"); c.fillStyle = BATA; garis(c, TINTA, 4); c.beginPath(); c.arc(652, h * 0.42, 15, 0, 7); c.fill(); c.stroke(); lipatan(c, h, 0.62); } }, celana: { warna: "#7d8696", panjang: 0.97, lebar: 0.185 }, sabuk: "#2a2326", sepatu: { jenis: "sepatu", warna: "#2a2a30", sol: "#fffaf0" }, hias: (q, r) => [...dasi("#7d8696")(q), ...tasHijau(q, r)] },
  acara: { atas: { warna: "#a83f31", bawah: 0.12, lengan: 0.93, lebar: 0.185, ujung: "#54201a", kerah: "kemeja", warnaKerah: "#54201a", corak: (c, w, h) => { kawung(c, h, "#f0c583", "#fff0cf", 102.4); c.fillStyle = "#54201a"; c.fillRect(480, 0, 68, h); c.fillRect(0, h * 0.83, w, h * 0.05); kancing(c, h, 0.24, 0.86, 5, "#f0c583", "#b97b4a"); } }, celana: { warna: "#2c2a33", panjang: 0.98, lebar: 0.185 }, sepatu: { jenis: "sepatu", warna: "#33241f", sol: "#1c1412" } },
  rumah: { atas: { warna: "#f3e3c3", bawah: 0.15, lengan: 0.44, lebar: 0.2, ujung: BATA, kerah: "bulat", warnaKerah: BATA, corak: (c, _w, h) => { c.fillStyle = BATA; garis(c, TINTA, 6); c.beginPath(); c.arc(512, h * 0.44, 52, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillRect(446, h * 0.47, 132, 12); c.fillRect(468, h * 0.505, 88, 12); lipatan(c, h, 0.66, "rgba(23,17,15,.3)"); kelim(c, h * 0.82, "#c9a877"); } }, celana: { warna: "#5c7391", panjang: 0.6, lebar: 0.23, lipat: "#8aa3c2" }, sepatu: { jenis: "sandal", warna: BATA } },
  hujan: { atas: { warna: "#f3e3c3", bawah: 0.2, lengan: 0, kerah: "tudung", warnaKerah: "#e9a93c" }, luar: { warna: "#e9a93c", bawah: 0.03, buka: 0.07, lengan: 0.94, ujung: BATA, corak: (c, w, h) => { garis(c, "#fff0cf", 4, [12, 9]); for (const x of [470, 556]) jalur(c, [[x, h * 0.14], [x, h]]); c.setLineDash([]); c.fillStyle = BATA; c.fillRect(0, h * 0.34, w, 26); for (const x of [340, 590]) saku(c, x, h * 0.58, 100, 96, "#f2ba58", "#fff0cf", true); for (let i = 0; i < 4; i++) { c.fillStyle = "#fff6e4"; garis(c, TINTA, 4); c.beginPath(); c.arc(548, h * (0.27 + i * 0.17), 12, 0, 7); c.fill(); c.stroke(); } } }, celana: { warna: "#2f3f5c", panjang: 0.84, lebar: 0.18 }, sepatu: { jenis: "sepatu", warna: BATA, sol: "#6d2a20" }, hias: tasHijau },
  olahraga: { atas: { warna: BATA, bawah: 0.15, lengan: 0.44, lebar: 0.2, ujung: "#fff6e4", kerah: "v", warnaKerah: "#fff6e4", corak: jersi }, celana: { warna: "#2f3f5c", panjang: 0.58, lebar: 0.225, lipat: "#5a6f92" }, sepatu: { jenis: "sepatu", warna: "#fffaf0", sol: BATA } },
} satisfies Record<string, Busana>;

/** Satu rupa per baju; wajah dan badan selalu sama. */
const rupa = (busana: Busana): Rupa => ({ ...DASAR_P, busana });
export const RAKA = Object.fromEntries(Object.entries(BAJU).map(([k, b]) => [k, rupa(b)])) as Record<keyof typeof BAJU, Rupa>;
const biasa: Partial<Pose> = { senyum: 0.8, alis: 0.2, mata: [0.4, 0.05] };
export const raka = (baju: keyof typeof BAJU, nama: string, peran: string, wajah: Partial<Pose> = biasa): Tokoh => ({ nama, peran, umur: 17, rupa: RAKA[baju], wajah });

export const EKSPRESI: [string, Partial<Pose>][] = [
  ["Senang", { senyum: 1, mulut: 0.55, alis: 0.4, mata: [0.2, 0] }], ["Tertawa", { senyum: 1, mulut: 1, kedip: 0.93, alis: 0.7 }], ["Kaget", { senyum: 0, mulut: 1, bibir: 0.6, alis: 1.4, mata: [0, 0] }], ["Curiga", { senyum: -0.25, alis: -0.45, kedip: 0.45, mata: [0.95, 0] }],
  ["Marah", { senyum: -0.9, alis: -1.1, mulut: 0.35, mata: [0, -0.1] }], ["Sedih", { senyum: -1, alis: 1, mata: [-0.2, -0.8], kedip: 0.2 }], ["Takut", { senyum: -0.7, mulut: 0.5, bibir: 1.25, alis: 1.3, mata: [-0.95, 0.1] }], ["Bangga", { senyum: 1, kedip: 0.95, alis: 0.5 }],
];
