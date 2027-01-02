// Gerak badan dari aturan 31 dan 32. Semua dihitung langsung dari detik `t`, jadi hasil tiap potongan render selalu sama.
import { campur, halus, jalan, jepit, Ubah } from "./stikAlat";
import type { Titik } from "./tipe";

/** Pegas teredam: 1 saat kejadian, lalu berayun menuju 0. */
export const ayunan = (t: number, hz: number, redam: number) => (t < 0 ? 0 : Math.exp(-redam * t) * Math.cos(2 * Math.PI * hz * t));
/** Nilai berpindah menurut kunci [detik mulai, nilai, lama]; berangkat dari nilai sebelumnya. */
export const alir = (t: number, k: [number, number, number?][]) => k.reduce((v, [a, x, l = 0.3]) => campur(v, x, halus(a, a + l, t)), k[0][1]);
/** Kedua tangan menurut kunci [detik mulai, kiri, kanan, lama]. Naik-turun berangkat sedikit lebih dulu daripada kiri-kanan (lintasan melengkung); kanan menyusul kiri. */
export const tanganAlir = (t: number, k: [number, Titik, Titik, number?][]): [Titik, Titik] => [1, 2].map((s) => { const d = s === 2 ? 0.05 : 0; return [alir(t - d - 0.06, k.map((x) => [x[0], (x[s] as Titik)[0], x[3]])), alir(t - d, k.map((x) => [x[0], (x[s] as Titik)[1], x[3]]))]; }) as [Titik, Titik];

export type Lompatan = { x: number; y: number; o: Ubah; /** Detik sesudah mendarat (negatif = belum). */ mendarat: number };
/** Berjalan, mengerem, mengambil ancang-ancang, melompat, lalu mendarat dengan lutut menekuk. */
export const jalanLaluLompat = (t: number, p: { dari: number; tolak: number; jatuh: number; z: number; u: number; tJalan: number; tAncang: number; tLompat: number; tDarat: number; tinggi: number }): Lompatan => {
  const jl = (s: number) => jalan(s, 0, p.tJalan, [p.dari, p.z], [p.tolak, p.z], p.u, 0.42), e = 0.04, v = (s: number) => (jl(s + e).x - jl(s - e).x) / (2 * e), rem = (jl(t + e).x - 2 * jl(t).x + jl(t - e).x) / (e * e);
  const udara = jepit((t - p.tLompat) / (p.tDarat - p.tLompat)), d = t - p.tDarat, melayang = t >= p.tLompat && d < 0;
  // Puncak ditahan: pangkat di atas 2 membuat lengkungnya datar di tengah
  const y = melayang ? p.tinggi * (1 - Math.abs(2 * udara - 1) ** 2.5) : 0, x = t < p.tLompat ? jl(t).x : campur(p.tolak, p.jatuh, udara);
  const jongkok = halus(p.tAncang, p.tAncang + 0.34, t) * (1 - halus(p.tLompat - 0.1, p.tLompat + 0.02, t)), serap = d >= 0 ? jepit(d / 0.07) * ayunan(Math.max(0, d - 0.07), 1.5, 5.2) : 0;
  const j = jl(t), ay = j.ayun * 0.17, k = Math.sin(Math.PI * udara), turun = halus(0.62, 1, udara);
  const kaki: [Titik, Titik] = t < p.tJalan ? (j.kaki as [Titik, Titik]) : melayang ? [[campur(-0.13, -0.36, k) + 0.03 * turun, 0.2 * k], [campur(0.13, 0.34, k), 0.15 * k * (1 - turun * 0.5)]] : [[-0.13, 0], [0.15, 0]];
  const tangan: [Titik, Titik] = t < p.tJalan - 0.05 ? [[-0.3 + ay, 0.7 + Math.abs(ay) * 0.3], [0.3 + ay, 0.7 + Math.abs(ay) * 0.3]] : tanganAlir(t, [[0, [-0.3, 0.68], [0.3, 0.68]], [p.tAncang, [-0.5, 0.72], [-0.02, 0.68], 0.34], [p.tLompat - 0.1, [-0.36, 1.36], [0.5, 1.34], 0.2], [p.tDarat - 0.02, [-0.5, 1.0], [0.52, 1.0], 0.2], [p.tDarat + 0.3, [-0.34, 0.68], [0.34, 0.68], 0.4]]);
  return { x, y, mendarat: d, o: { kaki, tangan, jari: melayang || (d >= 0 && d < 0.5) ? ["buka", "buka"] : ["genggam", "genggam"],
    naik: (t < p.tJalan ? j.naik * 1.6 : 0) - 0.17 * jongkok - 0.2 * serap + (melayang ? 0.03 * k : 0),
    condong: (t < p.tJalan + 0.1 ? 0.045 * Math.min(1, v(t)) + jepit(rem * 0.018, -0.09, 0.09) : 0) + 0.1 * jongkok + (melayang ? campur(0.1, -0.05, udara) : 0) + 0.09 * serap,
    // Rambut dan ujung baju menyusul badan
    angin: 0.03 - 0.045 * (t < p.tJalan + 0.2 ? v(t - 0.12) : 0) * 0.6 - (melayang ? 0.07 * (1 - udara * 2) : 0) + 0.09 * ayunan(d - 0.05, 2.2, 4) } };
};
