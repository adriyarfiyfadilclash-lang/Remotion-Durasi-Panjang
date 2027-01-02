// Mesin film "kosong": susunan gambar, tokoh 2D yang otomatis menggerakkan mulut, kamera, dan alat gambar kecil.
import React, { createContext, useContext, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import NASKAH from "../../cerita/kosongNaskah.json";
import DETIK from "../../cerita/kosongDetik.json";
import MULUT from "../../cerita/kosongMulut.json";
import KATA from "../../cerita/kosongKata.json";
import { bahanTokoh, perbaruiTokoh, useCahaya } from "../../LightingSystem";
import type { Cuaca } from "../../LightingSystem";
import { BayanganSentuh } from "../kampung/bahan";
import { buatAlat, campur, halus, jalan, Ubah } from "../stikAlat";
import { lukis, Pose, RUPA, Siapa } from "../TokohKampung";
import type { Titik, V3 } from "../tipe";
import { Bidang, Kuas, kuas } from "./Hewan";

export { campur, halus, jepit, kunci, pegas } from "../stikAlat";
export type { Ubah, V3, Titik, Pose };
type Baris = { id: string; siapa: string; teks: string; jedaSebelum?: number };
const BARIS = NASKAH.baris as Baris[], detik = DETIK as Record<string, number>, kata = KATA as unknown as Record<string, [string, number][]>;
const A = buatAlat({ baris: BARIS.map((b) => ({ ...b, detik: detik[b.id] })) }, MULUT as Record<string, number[]>, kata);
export type T = (id: string, kata?: number) => number;
/** Kamera menurut sasaran: `d` jarak mendatar, `a` sudut (derajat, 0 = dari depan/+z), `t` tinggi di atas sasaran; angka 2 = keadaan akhir. */
export type Kam = { ke: V3; d: number; a?: number; t?: number; fov?: number; ke2?: V3; d2?: number; a2?: number; t2?: number; rata?: boolean };
export type K = { g: number; n: number; f: number; p: number; t: T; mata: V3; dialog: D[] };
export type D = { id: string; siapa: string; f: number; n: number };
export type Bunyi = [number, string, number?, number?, { awal?: number; masuk?: number; keluar?: number }?];
export type Tempat = "kota" | "gang" | "kamar" | "mini" | "ragunan" | "kendali" | "menara" | "tangga" | "layang" | "atap" | "pipa" | "laut" | "lapang";
export type Gambar = { /** id kalimat, dipisah spasi; jedanya dari naskah. */ u?: string; sisa?: number; min?: number; /** Berakhir saat kata ke-n kalimat itu mulai. */ potong?: [string, number];
  di?: Tempat; jam?: number; /** Jam yang berjalan di dalam gambar. */ jamG?: (k: K) => number; cuaca?: Cuaca; hari?: number | ((k: K) => number); musik?: string; suasana?: Record<string, number>; kam: Kam; guncang?: (k: K) => number; kabur?: number;
  dunia?: object | ((k: K) => object); bunyi?: Bunyi[] | ((t: T, n: number) => Bunyi[]); isi?: (k: K) => React.ReactNode; gelap?: (k: K) => number; teks?: (k: K) => Teks[] };
export type Teks = { t: string; x: number; y: number; uk: number; w?: string };
export type Jadi = Gambar & { i: number; babak: number; mulai: number; akhir: number; n: number; jamJadi: number; T: T };

/** Merangkai gambar jadi garis waktu 30 langkah per detik. Tempat, jam, cuaca, hari, musik, dan suasana berlanjut sampai diganti. */
export const susun = (babak: Gambar[][]) => {
  const abs: Record<string, number> = {}, jadi: Jadi[] = []; let mulai = 0, akhirUcap = 0, lalu: Partial<Gambar> = {};
  babak.forEach((B, b) => B.forEach((g0) => {
    const g: Gambar = { ...Object.fromEntries((["di", "jam", "cuaca", "hari", "musik", "suasana"] as const).map((k) => [k, lalu[k]])), ...g0 }, pindah = g0.di && g0.di !== lalu.di; if (pindah && !("cuaca" in g0)) g.cuaca = "cerah"; if (pindah && !("suasana" in g0)) g.suasana = undefined; lalu = g;
    const awal = mulai; let q = Math.max(0, akhirUcap - awal);
    for (const id of g.u?.split(" ") ?? []) { if (abs[id] !== undefined || !A.UCAP[id]) throw new Error(`kalimat ${id} ganda atau tidak ada`); q += Math.round((BARIS.find((x) => x.id === id)!.jedaSebelum ?? 0) * 30 * (b === 0 && id < "b1-20" ? 0.6 : 1)); abs[id] = awal + q; q += A.UCAP[id].n; akhirUcap = awal + q; }
    const ke = (id: string, i = 0) => (i ? Math.round(kata[id][i][1] * 30) : 0);
    let n = g.potong ? abs[g.potong[0]] + ke(...g.potong) - 1 - awal : Math.max(g.min ?? 0, akhirUcap - awal + (g.sisa ?? 3)); n += (awal + n) % 2;
    if (!(n >= 16)) throw new Error(`gambar ${jadi.length} (${g.u ?? "-"}) terlalu pendek: ${n}`);
    mulai += n; jadi.push({ ...g, i: jadi.length, babak: b, mulai: awal, akhir: mulai, n, jamJadi: g.jam ?? 9, T: (id, i) => { if (abs[id] === undefined) throw new Error("kalimat belum lewat: " + id); return abs[id] - awal + ke(id, i); } });
  }));
  const lupa = BARIS.filter((b) => abs[b.id] === undefined).map((b) => b.id), dialog: D[] = Object.entries(abs).map(([id, f]) => ({ id, siapa: A.UCAP[id].siapa as string, f, n: A.UCAP[id].n }));
  return { jadi, total: mulai, dialog, lupa, di: (f: number) => jadi.find((x) => f < x.akhir) ?? jadi[jadi.length - 1] };
};
const lp = (a: V3, b: V3, p: number) => a.map((v, i) => campur(v, b[i], p)) as V3;
export const kameraDi = (k: Kam, x: number, f: number) => {
  const p = k.rata ? x : campur(x, halus(0, 1, x), 0.6), ke = lp(k.ke, k.ke2 ?? k.ke, p), d = campur(k.d, k.d2 ?? k.d * 0.95, p), a = (campur(k.a ?? 0, k.a2 ?? (k.a ?? 0) + 1.5, p) * Math.PI) / 180, t = campur(k.t ?? 0.3, k.t2 ?? k.t ?? 0.3, p);
  return { ke, fov: k.fov ?? 32, dari: [ke[0] + Math.sin(a) * d + 0.01 * Math.sin(f / 23), ke[1] + t + 0.008 * Math.sin(f / 17), ke[2] + Math.cos(a) * d] as V3 };
};
export const Ktx = createContext<K>(null as unknown as K);
export const useK = () => useContext(Ktx);
const PERAN: Partial<Record<Siapa, string>> = { arfiyTidur: "arfiy", arfiyLusuh: "arfiy" };
/** Berjalan: [mulai, selesai, dari, ke, panjang langkah, lari 0..1]. */
export type Jln = [number, number, Titik, Titik, number?, number?];
const PX = 1152, LUAS = 2.5, BAWAH = -0.15;
/** Tokoh 2D menghadap kamera. `gambar` melukis benda di tangan dalam ukuran tokoh (kaki di 0,0; dagu di y 1,1; kepala sampai 1,7). */
export const O: React.FC<{ s: Siapa; x?: number; y?: number; z?: number; o?: Ubah; jln?: Jln; putar?: number; /** Arah bidang gambar yang dikunci, supaya telapak tidak bergeser saat tokoh pindah. */ arahTetap?: number; kecil?: number; bayang?: boolean; balik?: boolean; gambar?: (k: Kuas, p: Pose) => void; belakang?: (k: Kuas, p: Pose) => void }> = ({ s, x = 0, y = 0, z = 0, o = {}, jln, putar = 0, arahTetap, kecil = 1, bayang = true, gambar, belakang }) => {
  const k = useK(), c = useCahaya(), peran = (PERAN[s] ?? s) as Siapa, u = RUPA[s].u * kecil; let P: V3 = [x, y, z], U = o;
  const tengah: Titik = jln ? [(jln[2][0] + jln[3][0]) / 2, (jln[2][1] + jln[3][1]) / 2] : [x, z], arah = arahTetap ?? Math.atan2(k.mata[0] - tengah[0], k.mata[2] - tengah[1]);
  if (jln) { const j = jalan(k.g, jln[0], jln[1], jln[2], jln[3], u, jln[4] ?? 0.42, [Math.cos(arah), -Math.sin(arah)], jln[5] ?? 0), L = jln[5] ?? 0, ay = j.ayun * (0.16 + 0.1 * L) || Math.sin(k.g / 4) * 0.1 * j.bergerak; P = [j.x, y, j.z]; U = { condong: 0.06 * (1 + L) * j.arah * j.bergerak, kepala: [0.5 * (Math.abs(j.arah) ? j.arah : 0) * j.bergerak, 0], tangan: [[-0.3 + ay, 0.7 + 0.28 * L * j.bergerak], [0.3 + ay, 0.7 + 0.28 * L * j.bergerak]], ...o, kaki: j.bergerak > 0 ? j.kaki : o.kaki ?? j.kaki, naik: (o.naik ?? 0) + j.naik }; }
  const ucap = k.dialog.filter((d) => d.siapa === peran && k.f >= d.f && k.f < d.f + d.n).map((d) => [d.id, d.f] as [string, number]), p = A.orang(peran, k.f, 0, 0, { ...U, ucap }).s as Pose;
  const a = useMemo(() => { const e = document.createElement("canvas"); e.width = e.height = PX; const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c: e.getContext("2d", { willReadFrequently: false })!, t, b: bahanTokoh(t, 1), belakang: undefined as HTMLCanvasElement | undefined }; }, []);
  useLayoutEffect(() => () => { a.t.dispose(); a.b.dispose(); }, [a]);
  const m = c.utama.arah, kanan = m[0] * Math.cos(arah) - m[2] * Math.sin(arah) > 0;
  useLayoutEffect(() => { lukis(a.c, s, p, kanan); a.c.lineCap = a.c.lineJoin = "round"; if (belakang) { const b = a.belakang ?? (a.belakang = Object.assign(document.createElement("canvas"), { width: PX, height: PX })), q = b.getContext("2d")!; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, PX, PX); q.setTransform(a.c.getTransform()); q.lineCap = q.lineJoin = "round"; belakang(kuas(q, kanan ? 1 : -1), p); a.c.save(); a.c.setTransform(1, 0, 0, 1, 0, 0); a.c.globalCompositeOperation = "destination-over"; a.c.drawImage(b, 0, 0); a.c.restore(); } if (gambar) { a.c.save(); gambar(kuas(a.c, kanan ? 1 : -1), p); a.c.restore(); } a.t.needsUpdate = true; });
  perbaruiTokoh(a.b, a.t, m, c);
  return <><group position={P} rotation={[0, arah, 0]}><mesh rotation={[0, 0, putar]} position={[-Math.sin(putar) * (BAWAH + LUAS / 2) * u, Math.cos(putar) * (BAWAH + LUAS / 2) * u, 0]} scale={u} material={a.b} castShadow receiveShadow><planeGeometry args={[LUAS, LUAS]} /></mesh></group>
    {bayang && !putar && p.kaki.map(([q, h], j) => <BayanganSentuh key={j} pos={[P[0] + Math.cos(arah) * q * u, P[1] + 0.022, P[2] - Math.sin(arah) * q * u]} uk={[0.32 * u + 0.05, 0.24 * u + 0.05]} kuat={0.7 * Math.max(0.15, 1 - h * 5)} />)}</>;
};
/** Papan gambar 2D yang selalu menghadap kamera gambar ini. */
export const B2: React.FC<{ pos: V3; l: number; t: number; u?: number; balik?: boolean; dasar?: number; bayang?: [number, number]; gambar: (k: Kuas) => void }> = ({ bayang, ...p }) => { const k = useK(); return <><Bidang {...p} arah={Math.atan2(k.mata[0] - p.pos[0], k.mata[2] - p.pos[2])} />{bayang && <BayanganSentuh pos={[p.pos[0], p.pos[1] + 0.02, p.pos[2]]} uk={bayang} kuat={0.6} />}</>; };
export const hadap = (k: K, x: number, z: number) => Math.atan2(k.mata[0] - x, k.mata[2] - z);
// Raut dan gerak siap pakai
export const ATAS: Ubah = { kepala: [0.15, 0.55], mata: [0.2, 0.9] }, SENANG: Ubah = { senyum: 1, alis: 0.4 }, BINGUNG: Ubah = { senyum: -0.15, alis: 0.6, alisMiring: 0.35 }, TAKUT: Ubah = { senyum: -0.7, alis: 0.9, alisMiring: 0.9, keringat: 0.9 }, KESAL: Ubah = { senyum: -0.5, alisMiring: -0.9 }, LELAH: Ubah = { buka: 0.55, senyum: -0.2, alisMiring: 0.5 };
export const PINGGANG: [Titik, Titik] = [[-0.24, 0.78], [0.24, 0.78]];
/** Sikat gigi dan busa di mulut. */
export const sikatGigi = (g: number, busa = 1, pegang = true) => (k: Kuas, p: Pose) => { const t = p.tangan[1], m: Titik = [p.kepala[0] * 0.14 + 0.005 * Math.sin(g * 0.9), 1.205 + p.naik]; if (pegang) { const d = Math.atan2(m[1] - t[1], m[0] - t[0]); k.pipa("#3fa39a", 0.026, [t[0] - Math.cos(d) * 0.07, t[1] - Math.sin(d) * 0.07], m); } for (const q of [0.014, 0]) for (const [x, y, r] of [[-0.05, 0, 0.034], [0, -0.03, 0.042], [0.05, 0, 0.036], [0.01, 0.02, 0.034], [0.02, -0.085, 0.022]]) { k.bulat(m[0] + x * busa, m[1] + y * busa, r * busa - (q ? 0 : 0.008), r * busa - (q ? 0 : 0.008)); k.isi("#fff", q); } if (pegang) { k.bulat(t[0], t[1], 0.045, 0.045); k.isi("#17110f", 0); } };

/** Pose lengkap (mulut ikut suara) untuk gambar di luar komponen O, misalnya foto Ibu di HP. */
export const poseOrang = (k: K, s: Siapa, o: Ubah): Pose => { const ucap = k.dialog.filter((d) => d.siapa === (PERAN[s] ?? s) && k.f >= d.f && k.f < d.f + d.n).map((d) => [d.id, d.f] as [string, number]); return A.orang((PERAN[s] ?? s) as Siapa, k.f, 0, 0, { ...o, ucap }).s as Pose; };
