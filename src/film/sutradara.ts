// Sutradara: mengubah daftar adegan ringkas menjadi waktu, gerak tokoh, arah mata, raut, dan pergantian kamera. Semuanya fungsi murni dari nomor frame.
import type React from "react";
import bicara from "../cerita/jamMulut.json";
import detik from "../cerita/jamDetik.json";
import kata from "../cerita/jamKata.json";
import nada from "../cerita/jamNada.json";
import naskah from "../cerita/jamNaskah.json";
import type { Cuaca } from "../LightingSystem";
import { pembidik } from "../dunia/bidik";
import { buatPanggung, campurPose, diam, DUDUK_KURSI, Gaya, gayaBiasa, halus, jln, Kam, kamera, KunciTangan, Orang3, Peran, TEGAK } from "../tokoh3d/panggung";
import type { Rupa } from "../tokoh3d/Tokoh3D";
import type { V3 } from "../tokoh3d/tinta";
import type { Keadaan } from "./Kampung";

export type T2 = [number, number];
export type Bidik = (n: number) => (g: number) => Kam;
/** Nama tokoh, titik dunia, atau "depan" (menatap penonton). */
export type Tuju = string | V3;
export type Tempat = "kampung" | "bus" | "kamar" | "kasur" | "kantor";
export type Waktu = { M: (id: string) => number; E: (id: string) => number; K: (id: string, i: number) => number; /** Frame awal dan akhir adegan. */ A: number; Z: number };
export type PeranR = { rupa: Rupa | ((f: number) => Rupa); di: T2; hadap: string | T2; pindah?: [number, T2, number?][]; muncul?: [number, T2][]; hadapLain?: [number, string | T2][]; lihat?: [number, Tuju][]; /** Raut dasar [alis, senyum]. */ rasa?: [number, number]; rasaLain?: [number, number, number][]; tangan?: KunciTangan[]; duduk?: number | ((f: number) => number); alasKursi?: number; alas?: number | ((f: number) => number); lain?: (f: number, G: Gaya) => Partial<Gaya>; tampak?: (f: number) => boolean; rupaUkur?: Rupa };
export type Bunyi = [frame: number, nama: string, db?: number, lama?: number, opsi?: { lambat?: number; awal?: number; masuk?: number; keluar?: number }];
export type AlatBidik = { muka: (s: string, f: number, sudut?: number, jauh?: number, o?: Record<string, unknown>) => Bidik; berdua: (a: string, b: string, f: number, sisi?: number, dekat?: number, serong?: number, o?: Record<string, unknown>) => Bidik; kam: (a: V3, b: V3, ka: V3, kb: V3, fov: number, o?: Parameters<typeof kamera>[6]) => Bidik; mata: (s: string, f: number) => V3 };
export type Def = { id: string; di: Tempat; /** Jam cerita (jam yang benar). */ jam: number; /** Jam matahari bila berbeda dari jam cerita. */ jamLangit?: number; cuaca?: Cuaca; malam?: number; hadapSurya?: number; /** Pusat bagian kampung yang terlihat (x). */ pusat?: number | ((f: number, T: Waktu) => number); musik: string; /** Detik sebelum ucapan pertama dan sesudah ucapan terakhir. */ awal: number; ekor: number; baris: (string | [string, number])[]; boleh?: (x: number, z: number) => boolean; pemeran: (T: Waktu) => Record<string, PeranR>; /** [frame, bidikan, tahan sampai]; null = jangan ganti kamera otomatis. */ bidikan?: (B: AlatBidik, T: Waktu) => [number, Bidik | null, number?][]; k?: (f: number, T: Waktu) => Partial<Keadaan>; benda?: (f: number, o: Record<string, Orang3>, T: Waktu) => React.ReactNode; /** Tulisan atau gambar datar di atas film. */ lapis?: (f: number, T: Waktu) => { kunci: string; skala?: number; gambar: (c: CanvasRenderingContext2D) => void } | null; /** Geseran tambahan tokoh, misalnya ikut bus yang berjalan. */ geser?: (f: number, T: Waktu) => Record<string, V3>; /** Jarak pandang kabut dalam meter. */ kabut?: number; bunyi?: (T: Waktu) => Bunyi[]; tanpaSubtitel?: string[] };

const NADA: [string, [number, number]][] = [["crying", [1.2, -0.7]], ["tearful", [0.9, 0.4]], ["trembling", [1.1, -0.5]], ["sad", [1, -0.6]], ["regret", [1, -0.5]], ["guilty", [1, -0.4]], ["teasing", [0.1, 0.8]], ["happy", [0.7, 0.9]], ["shouting warmly", [0.6, 1]], ["shouting", [-0.5, -0.3]], ["softly warmly", [0.5, 0.6]], ["warm", [0.3, 0.7]], ["tender", [0.6, 0.5]], ["gentl", [0.4, 0.5]], ["softly", [0.6, 0]], ["curious", [0.6, 0.3]], ["suspicious", [-0.5, -0.1]], ["dry humor", [-0.1, 0.2]], ["deadpan", [0, -0.05]], ["calm", [0.1, 0.4]], ["whisper", [0.5, 0.2]], ["proud", [0.3, 0.9]], ["pompous", [0.4, 0.6]], ["hesitant", [0.9, -0.2]], ["flat", [0, 0]], ["thoughtful", [0.3, 0]], ["serious", [-0.3, -0.2]], ["quiet", [0.6, -0.2]], ["matter", [0.1, 0.3]], ["excited", [0.7, 1]], ["dramatic", [-0.4, 0.3]], ["confident", [0.1, 0.8]], ["annoyed", [-0.7, -0.5]], ["upset", [-0.7, -0.5]], ["surpris", [1.2, 0.1]], ["stunned", [1.3, -0.1]], ["strict", [-0.6, -0.3]], ["sincere", [0.5, 0.3]], ["relaxed", [0.1, 0.7]], ["nervous", [1, -0.3]], ["uneasy", [1, -0.3]], ["hopeful", [0.8, 0.5]], ["friendly", [0.3, 0.8]], ["earnest", [0.5, 0.2]], ["disbelief", [1.1, -0.2]], ["defensive", [-0.2, -0.3]], ["confused", [0.9, -0.1]], ["cheerful", [0.5, 1]], ["careful", [0.4, 0]], ["amazed", [1.1, 0.5]], ["triumph", [0.5, 1]], ["sleepy", [0.1, 0.1]], ["tired", [0.5, -0.1]], ["worried", [1, -0.4]]];
const raut = (id: string): [number, number] => { const n = (nada as Record<string, string>)[id] ?? ""; return NADA.find(([k]) => n.includes(k))?.[1] ?? [0.3, 0.3]; };
const acakN = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
const DT = detik as Record<string, number>, SIAPA = Object.fromEntries(naskah.baris.map((b) => [b.id, b.siapa === "pak sopir" ? "seno" : b.siapa]));
const urutkan = <X extends [number, ...unknown[]]>(a: X[]) => a.sort((x, y) => x[0] - y[0]);

export type Adegan3 = { def: Def; T: Waktu; mulai: number; akhir: number; orang: (f: number) => Orang3[]; bidikan: [number, Bidik][]; dialog: { id: string; siapa: string; f: number; n: number }[] };
export const sutradara = (DEF: Def[]) => {
  const urut: [string, number][] = [], MULAI: number[] = [], AKHIR: number[] = []; let t = 0;
  const nFrame = (id: string) => Math.ceil(DT[id] * 30);
  for (const d of DEF) { MULAI.push(t); let gap = Math.round(d.awal * 30), awalUcap = true; const s0 = t; t = s0; const sisa = AKHIR.length ? t - (urut.length ? ujung : 0) : 0; d.baris.forEach((b) => { const [id, jd] = typeof b === "string" ? [b, 0.32] : b; const g = awalUcap ? sisa + gap : Math.round(jd * 30); gap = 0; awalUcap = false; urut.push([id, g]); t = ujung + g + nFrame(id); ujung = t; }); if (!d.baris.length) t += Math.round(d.awal * 30); t += Math.round(d.ekor * 30); AKHIR.push(t); }
  const total = t, P = buatPanggung({ baris: naskah.baris.map((b) => ({ id: b.id, siapa: SIAPA[b.id], teks: b.teks, detik: DT[b.id] })) }, bicara as Record<string, number[]>, kata, urut, 0), SEMUA = P.dialog();
  const adegan = DEF.map((d, i): Adegan3 => {
    const T: Waktu = { M: (id) => P.M[id], E: P.E, K: P.K, A: MULAI[i], Z: AKHIR[i] }, ids = d.baris.map((b) => (typeof b === "string" ? b : b[0])), DLG = SEMUA.filter((x) => ids.includes(x.id)), PR = d.pemeran(T), nama = Object.keys(PR), ada = (s: string, f: number) => PR[s]?.tampak?.(f) ?? !!PR[s];
    const ukur = (q: PeranR) => q.rupaUkur ?? (typeof q.rupa === "function" ? q.rupa(T.A) : q.rupa);
    const tuju = (s: string, q: Tuju) => (f: number): V3 => { if (typeof q !== "string") return q; if (q === "depan") { const e = A.mata(s, f), a = A.dasar(s, f).arah; return [e[0] + Math.sin(a) * 4, e[1] + 0.05, e[2] + Math.cos(a) * 4]; } return A.mata(q, f); };
    const lawan = (k: number) => { const s = DLG[k].siapa; for (let j = k - 1; j >= 0; j--) if (DLG[j].siapa !== s && ada(DLG[j].siapa, DLG[k].f)) return DLG[j].siapa; for (let j = k + 1; j < DLG.length; j++) if (DLG[j].siapa !== s && ada(DLG[j].siapa, DLG[k].f)) return DLG[j].siapa; return nama.find((x) => x !== s && ada(x, DLG[k].f)); };
    const PERAN = Object.fromEntries(nama.map((s): [string, Peran] => {
      const q = PR[s], R = ukur(q), r = R.r, alasK = q.alasKursi ?? 0.52, dd = (f: number) => (typeof q.duduk === "function" ? q.duduk(f) : q.duduk ?? 0), TG = TEGAK(R), DK = DUDUK_KURSI(R, alasK, 0.03), dasar = q.rasa ?? [0.2, 0.3];
      const jalan: Peran["jalan"] = [diam(q.di, -99)]; let p = q.di, tiba = -1e9; for (const [f, ke, c, lompat] of urutkan([...(q.pindah ?? []).map((x): [number, T2, number | undefined, boolean] => [x[0], x[1], x[2], false]), ...(q.muncul ?? []).map((x): [number, T2, number | undefined, boolean] => [x[0], x[1], undefined, true])])) { if (lompat) tiba = f; jalan.push(lompat ? diam(ke, f) : jln(p, ke, f, tiba > f - 5 ? tiba : undefined, c ?? 10)); p = ke; }
      const titik = (x: string | T2): T2 => (typeof x === "string" ? PR[x].di : x), khusus = q.lihat ?? [], oto: [number, (f: number) => V3][] = [];
      DLG.forEach((x, k) => { if (x.siapa === "narator") return; if (x.siapa === s) { const l = lawan(k); if (l) oto.push([x.f - 3, tuju(s, l)]); } else if (ada(x.siapa, x.f)) oto.push([x.f + 2 + (acakN(s + x.id) % 7), tuju(s, x.siapa)]); });
      const lihat = urutkan<[number, (f: number) => V3]>([...oto.filter(([f]) => !khusus.some(([c]) => f > c - 14 && f < c + 26)), ...khusus.map(([f, x]): [number, (f: number) => V3] => [f, tuju(s, x)])]);
      const rs = urutkan<[number, number, number]>([[T.A - 1, ...dasar] as [number, number, number], ...DLG.filter((x) => x.siapa === s).flatMap((x): [number, number, number][] => { const [a, b] = raut(x.id); return [[x.f - 1, a, b], [x.f + x.n + 18, (a + dasar[0]) / 2, (b + dasar[1]) / 2]]; }).filter(([f]) => !(q.rasaLain ?? []).some(([c]) => Math.abs(c - f) < 8)), ...(q.rasaLain ?? [])]);
      const awalHadap = titik(q.hadap), ke0: V3 = typeof q.hadap === "string" ? [0, 0, 0] : [awalHadap[0], 1.3, awalHadap[1]];
      return [s, { rupa: R, benih: acakN(s) % 61, jalan, hadap: [[0, awalHadap], ...(q.hadapLain ?? []).map(([f, x]): [number, T2] => [f, titik(x)])], lihat: [[0, typeof q.hadap === "string" ? tuju(s, q.hadap) : () => ke0], ...lihat], alas: q.alas === undefined ? undefined : (f) => (typeof q.alas === "function" ? q.alas(f) : q.alas!), turun: (f) => halus(dd(f)) * (R.kaki * r - alasK),
        gaya: (f, b) => { const u = halus(dd(f)), D = u > 0 ? campurPose(TG, DK, u) : undefined, tr = u * (R.kaki * r - alasK), G = gayaBiasa(DLG, s, R, f, D ? { bahu: (i) => { const x = b.bahu(i); return [x[0], x[1] - tr, x[2]]; }, lepas: D.tangan! } : b, q.tangan ?? [], rs), H = D ? { ...D, ...G } : G; return { ...H, ...q.lain?.(f, H) }; } }];
    }));
    const A = P.buatOrang(PERAN, true), BD = pembidik(A, d.boleh), lainnya = (f: number, ...k: string[]) => nama.filter((x) => !k.includes(x) && ada(x, f));
    const B: AlatBidik = { muka: (s, f, sudut = 0.28, jauh = 1.75, o = {}) => BD.muka(s, f, sudut, jauh, { lain: lainnya(f + 12, s), kabur: 9, ...o }), berdua: (a, b, f, sisi = 1, dekat = 1.9, serong = 0.35, o = {}) => BD.berdua(a, b, f, sisi, dekat, serong, { lain: lainnya(f + 12, a, b), kabur: 5, ...o }), kam: (a, b, ka, kb, fov, o) => (n) => kamera(a, b, ka, kb, fov, n, o), mata: A.mata };
    const kh = urutkan(d.bidikan?.(B, T) ?? []), S: [number, Bidik][] = kh.filter((x) => x[1]).map((x) => [x[0], x[1]!]);
    let sisi = 1, putar = 0, terakhir = T.A - 99, isi: string[] = [];
    DLG.forEach((x, k) => { const f = Math.max(T.A, x.f - 5), s = x.siapa; if (s === "narator" || !ada(s, x.f)) return; if (kh.some((c) => f > c[0] - 16 && f < (c[2] ?? c[0] + 26))) { isi = []; return; } const sblm = S.filter((c) => c[0] <= f).reduce((a, c) => Math.max(a, c[0]), terakhir), kunci = isi.includes(s) && (x.n < 42 || f - sblm < 30); if (kunci || f - sblm < 20 && S.length) return; const l = lawan(k); putar++; if (l && putar % 3 === 1) { S.push([f, B.berdua(s, l, f, sisi, 1.9, 0.3)]); isi = [s, l]; } else { S.push([f, B.muka(s, f, sisi * (putar % 3 ? 0.3 : 0.16), putar % 3 ? 1.75 : 1.5)]); isi = [s]; } terakhir = f; if (putar % 3 === 0) sisi = -sisi; });
    urutkan(S); if (!S.length || S[0][0] > T.A) S.unshift([T.A, S[0]?.[1] ?? B.muka(nama[0], T.A)]);
    return { def: d, T, mulai: T.A, akhir: T.Z, dialog: DLG, bidikan: S, orang: (f) => nama.filter((s) => ada(s, f)).map((s) => { const o = A.orang(s, f), q = PR[s]; return typeof q.rupa === "function" ? { ...o, rupa: q.rupa(f) } : o; }) };
  });
  const di = (f: number) => adegan.find((a) => f < a.akhir) ?? adegan[adegan.length - 1];
  const kameraDi = (f: number): Kam => { const a = di(f); let i = 0; while (i + 1 < a.bidikan.length && a.bidikan[i + 1][0] <= f) i++; const [m, b] = a.bidikan[i], n = (a.bidikan[i + 1]?.[0] ?? a.akhir) - m; return b(n)(f - m); };
  return { total, adegan, di, kameraDi, dialog: SEMUA };
};
let ujung = 0;
