// Film "Besok Pagi, Jakarta Cuma Ada Kamu". Komposisi 15 gambar per detik; garis waktu cerita 30 langkah per detik.
import React, { useLayoutEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import kata from "../../cerita/kosongKata.json";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../../LightingSystem";
import { huruf } from "../KlipStik";
import { useTungguDunia } from "../tunggu";
import { Atap, Gang, Kamar, Kendali, Lapang, Layang, LautPotong, Menara, Mini, Pipa, Ragunan, Tangga } from "./Dunia";
import { FILM } from "./film";
import { KotaDunia } from "./KotaDunia";
import { kameraDi, Ktx, K, Tempat, Teks } from "./mesin";

export const LANGKAH = 2, FPS_GAMBAR = 15;
const DUNIA: Record<Tempat, React.FC<object>> = { kota: KotaDunia, gang: Gang, kamar: Kamar, mini: Mini, ragunan: Ragunan, kendali: Kendali, menara: Menara, tangga: Tangga, layang: Layang, atap: Atap, pipa: Pipa, laut: LautPotong, lapang: Lapang };
const Kamera: React.FC<{ s: ReturnType<typeof kameraDi>; y: number }> = ({ s, y }) => { const k = useThree((x) => x.camera) as THREE.PerspectiveCamera; k.position.set(s.dari[0], s.dari[1] + y, s.dari[2]); k.fov = s.fov; k.lookAt(s.ke[0], s.ke[1] + y * 0.6, s.ke[2]); k.updateProjectionMatrix(); k.updateMatrixWorld(); return null; };
const Suasana: React.FC<{ kuat: number }> = ({ kuat }) => <PantulanLangit k={useCahaya()} kuat={kuat} />;
/** Saat ekspor, piksel dikirim langsung ke perekam (scripts/render-film.mjs). */
const Lukis: React.FC<{ selesai: (f: number) => void; ekspor?: number }> = ({ selesai, ekspor }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance), gl = useThree((s) => s.gl);
  useLayoutEffect(() => { advance(f / FPS_GAMBAR); if (!ekspor) { selesai(f); return; } const c = gl.getContext(), [w, t] = [c.drawingBufferWidth, c.drawingBufferHeight], P = new Uint8Array(w * t * 4); c.readPixels(0, 0, w, t, c.RGBA, c.UNSIGNED_BYTE, P); fetch(`http://localhost:${ekspor}/${f}`, { method: "POST", mode: "no-cors", body: P }).then(() => selesai(f)); }); return null; };
/** Tulisan layar: satu kanvas yang ditempel sesudah gambar akhir. */
const Tulisan: React.FC<{ kunci: string; gambar: (c: CanvasRenderingContext2D) => void }> = ({ kunci, gambar }) => { const a = useMemo(() => { const k = document.createElement("canvas"); k.width = 1920; k.height = 1080; const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false, premultipliedAlpha: true })); m.frustumCulled = false; (m.material as THREE.MeshBasicMaterial).onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace("#include <colorspace_fragment>", ""); }; const s = new THREE.Scene(); s.add(m); return { c: k.getContext("2d")!, t, s, kam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), kunci: "" }; }, []);
  useFrame(({ gl }) => { if (!kunci) return; if (a.kunci !== kunci) { a.c.clearRect(0, 0, 1920, 1080); a.c.save(); gambar(a.c); a.c.restore(); a.t.needsUpdate = true; a.kunci = kunci; } const b = gl.autoClear; gl.autoClear = false; gl.setRenderTarget(null); gl.render(a.s, a.kam); gl.autoClear = b; }, 2); return null; };
type Potong = { siapa: string; dari: number; sampai: number; teks: string };
const SUB: Potong[] = FILM.dialog.flatMap((d) => { const w = (kata as unknown as Record<string, [string, number][]>)[d.id], o: Potong[] = []; let b: [string, number][] = []; const tutup = (sampai: number) => { if (b.length) o.push({ siapa: d.siapa, dari: d.f + Math.round(b[0][1] * 30), sampai, teks: b.map((x) => x[0]).join(" ").replace(/[.,]$/, "") }); b = []; };
  w.forEach((x, i) => { b.push(x); const n = w[i + 1], p = b.map((q) => q[0]).join(" ").length; if (!n) tutup(d.f + d.n + 5); else if (b.length === 3 || /[.,!?]$/.test(x[0]) || p + n[0].length > 19) tutup(d.f + Math.round(n[1] * 30)); }); return o; });
const WARNA: Record<string, string> = { narator: "#ffe27a", arfiy: "#ffffff", ratmi: "#c9f2c0", satpam: "#bfe2ff", ibu: "#ffc9c0" };
const tulis = (c: CanvasRenderingContext2D, t: string, x: number, y: number, uk: number, w = "#fff", s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); c.font = `${uk}px Lilita`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.shadowColor = "rgba(0,0,0,.4)"; c.shadowOffsetY = 7; c.lineWidth = uk * 0.24; c.strokeStyle = "#17110f"; c.strokeText(t, 0, 0); c.shadowColor = "transparent"; c.fillStyle = w; c.fillText(t, 0, 0); c.restore(); };

const Isi: React.FC<{ ekspor?: number; tanpaTeks?: boolean }> = ({ ekspor, tanpaTeks }) => {
  const f = useCurrentFrame() * LANGKAH, { width, height } = useVideoConfig(), selesai = useTungguDunia(), s = FILM.di(f), g = f - s.mulai, kam = kameraDi(s.kam, g / s.n, f), tengah = kameraDi(s.kam, 0.5, s.mulai + s.n / 2);
  const k: K = { g, n: s.n, f, p: g / s.n, t: s.T, mata: tengah.dari, dialog: FILM.dialog }, W = DUNIA[s.di!], jam = s.jamG?.(k) ?? s.jamJadi, malam = jam < 5 || jam > 18.6, dunia = typeof s.dunia === "function" ? s.dunia(k) : s.dunia ?? {}, fokus = Math.hypot(...kam.dari.map((v, i) => v - kam.ke[i]));
  // Tulisan layar
  const hari = typeof s.hari === "function" ? s.hari(k) : s.hari, sub = tanpaTeks ? undefined : SUB.find((x) => f >= x.dari && f < x.sampai), us = sub ? f - sub.dari : 9, gelap = s.gelap?.(k) ?? 0, teks: Teks[] = s.teks?.(k) ?? [];
  let awalHari = s.i; while (awalHari > 0 && typeof s.hari === "number" && FILM.jadi[awalHari - 1].hari === s.hari) awalHari--; const uh = typeof s.hari === "number" && s.hari > 0 && awalHari > 0 ? f - FILM.jadi[awalHari].mulai : 999, besar = uh < 8 ? 1.15 - 0.02 * uh : uh < 34 ? 1 : uh < 46 ? 1 - (uh - 34) / 12 : 0;
  const kunci = [sub ? sub.dari : "", Math.min(us, 6), hari, besar.toFixed(2), gelap.toFixed(2), teks.map((t) => `${t.t}${t.x | 0}${t.y | 0}${t.uk | 0}`).join()].join("|");
  return <AbsoluteFill style={{ background: "#000", visibility: ekspor ? "hidden" : "visible" }}><ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
    <Pencahayaan jam={jam} cuaca={s.cuaca} nyata luas={Math.max(7, Math.min(16, s.kam.d * 1.5))} pusat={[Math.round(tengah.ke[0]), 0, Math.round(tengah.ke[2]) - 1]}><Ktx.Provider value={k}>
      <Kamera s={kam} y={s.guncang?.(k) ?? 0} /><W key={s.di} {...dunia} /><React.Fragment key={"i" + s.i}>{s.isi?.(k)}</React.Fragment>
      <Suasana kuat={malam ? 0.8 : 0.55} /><Olah fokus={fokus} kabur={fokus < 9 ? s.kabur ?? 5 : 0} ao={0.7} pendar={malam ? 0.35 : 0.22} warnaKuat={1.04} rinci={0.8} />
      <Tulisan kunci={kunci} gambar={(c) => { if (gelap > 0) { c.fillStyle = `rgba(5,5,10,${gelap})`; c.fillRect(0, 0, 1920, 1080); } if (hari !== undefined) { const q = besar; tulis(c, `HARI ${hari}`, 175 + (960 - 175) * q, 82 + 110 * q, 62 + 104 * q, "#ffe14a"); } teks.forEach((t) => tulis(c, t.t, t.x, t.y, t.uk, t.w)); if (sub) tulis(c, sub.teks, 960, 915, 86, WARNA[sub.siapa], us < 2 ? 0.9 : us < 5 ? 1.05 : 1); }} />
      <Lukis selesai={selesai} ekspor={ekspor} /></Ktx.Provider></Pencahayaan></ThreeCanvas></AbsoluteFill>;
};
export const FilmKosong: React.FC<{ ekspor?: number; tanpaTeks?: boolean }> = (p) => { const [siap, setSiap] = useState(false), [h] = useState(() => delayRender("huruf")); useLayoutEffect(() => { huruf().then(() => { setSiap(true); continueRender(h); }); }, [h]); return siap ? <Isi {...p} /> : null; };
