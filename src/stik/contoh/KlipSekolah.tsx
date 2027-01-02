// Klip uji 10 detik (aturan 29-34): Arfiy berjalan, melompati genangan, malah mendarat di air, tetapi semua orang tetap hormat.
// Komposisi 15 gambar per detik; dirender dengan KOMPOSISI=KlipSekolah node scripts/render-film.mjs.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Freeze, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../../LightingSystem";
import { alir, ayunan, jalanLaluLompat, tanganAlir } from "../gerak";
import { BayanganSentuh } from "../kampung/bahan";
import { huruf } from "../KlipStik";
import { campur, halus, K, Ktx, O, V3 } from "../kosong/mesin";
import { useTungguDunia } from "../tunggu";
import { buku, Dunia, hp } from "./Sekolah";

const FPS = 15; export const KLIP = { fps: FPS, n: 10 * FPS };
const LOMPAT = { dari: -4.5, tolak: -1.9, jatuh: 0.3, z: 1.75, u: 1, tJalan: 1.7, tAncang: 2.1, tLompat: 2.72, tDarat: 3.44, tinggi: 0.6 }, B = 4.5, C = 7.1;
type Kam = { dari: V3; ke: V3; fov: number; kabur: number };
/** Alasan gerak kamera: mengikuti Arfiy; diam untuk hormat; mendekat ke wajah bingung. */
const kamera = (t: number): Kam => {
  if (t < B) { const x = campur(-1.15, 0.2, halus(0.3, 3.5, t)), g = 0.035 * ayunan(t - LOMPAT.tDarat, 9, 9); return { dari: [x + 0.15, 1.5 + g, 7.7], ke: [x, 0.72 + g, -3], fov: 37, kabur: 2.2 }; }
  if (t < C) return { dari: [1.5, 1.45, 6.1], ke: [1.47, 1.22, 0.9], fov: 27, kabur: 3.5 };
  const p = halus(C, 10, t); return { dari: [0.12, 1.36, campur(5.75, 5.2, p)], ke: [0.1, 1.22, 1.75], fov: 25, kabur: 5 };
};
const Orang: React.FC<{ t: number }> = ({ t }) => {
  const a = jalanLaluLompat(t, LOMPAT), d = a.mendarat, arahA = 0.02, ikut = (x: number, z: number) => Math.max(-0.6, Math.min(0.6, (a.x - x) * 0.32 + (1.75 - z) * 0)), b = t - B, c = t - C;
  // Arfiy: mata dulu, baru kepala
  const lirik = alir(t, [[0, 0.45], [1.55, 0.75, 0.12], [2.72, 0.5, 0.2], [3.75, 0.1, 0.15], [4.25, 0.9, 0.15], [C + 0.25, -0.95, 0.12], [C + 0.95, 0.95, 0.15], [C + 1.7, 0, 0.14]]), lirikY = alir(t, [[0, 0], [1.55, -0.75, 0.12], [2.72, 0.1, 0.2], [3.75, -0.95, 0.15], [4.25, 0.1, 0.15]]), toleh = alir(t - 0.1, [[0, 0.5], [3.75, 0.2, 0.2], [4.25, 0.5, 0.25], [C + 0.25, -0.5, 0.25], [C + 0.95, 0.5, 0.3], [C + 1.7, 0, 0.25]]), angguk = alir(t - 0.1, [[0, 0], [1.55, -0.4, 0.2], [2.5, 0.1, 0.2], [3.75, -0.5, 0.2], [4.25, 0, 0.25]]);
  const tenang = c > 0 ? { tangan: tanganAlir(c, [[0, [-0.34, 0.68], [0.34, 0.68]], [1.6, [-0.4, 0.58], [0.4, 0.58], 0.14], [1.76, [-0.47, 1.05], [0.49, 1.07], 0.26]]), jari: (c > 1.72 ? ["buka", "buka"] : ["genggam", "genggam"]) as ["buka", "buka"], naik: -0.03 * halus(1.6, 1.74, c) + 0.045 * halus(1.76, 1.98, c) - 0.015 * halus(2, 2.2, c) } : {};
  const kedip = [C + 2.35, C + 2.6].reduce((v, m) => Math.min(v, Math.abs(t - m) < 0.07 ? 0.08 : 1), 1), sadar = halus(3.7, 3.95, t);
  const arfiy = { ...a.o, ...tenang, kepala: [toleh, angguk] as [number, number], mata: [lirik, lirikY] as [number, number], buka: kedip * (t > 2.72 && d < 0 ? 1.15 : 1), alis: alir(t, [[0, 0.2], [1.55, 0.7, 0.2], [2.2, -0.2, 0.2], [2.75, 1, 0.1], [3.7, 0.5, 0.2], [C + 0.25, 1, 0.2]]), alisMiring: alir(t, [[0, 0], [2.15, -0.7, 0.2], [2.75, 0, 0.1], [3.7, 0.6, 0.2]]), senyum: alir(t, [[0, 0.7], [1.55, 0.1, 0.2], [2.15, 0.3, 0.2], [2.8, 1, 0.1], [3.5, -0.5, 0.15], [C + 1.75, 0.35, 0.2]]), mulut: alir(t, [[0, 0], [2.78, 0.85, 0.1], [3.5, 0.25, 0.1], [3.95, 0, 0.2], [C + 0.3, 0.3, 0.15], [C + 1.6, 0, 0.2]]), keringat: sadar * 0.85, kaget: 0.9 * halus(3.46, 3.52, t) * (1 - halus(3.8, 4, t)) };
  // Hormat Ketua OSIS: ancang turun sedikit, naik cepat, berhenti dengan getar kecil
  const h = b - 0.3, hormat = halus(0, 0.24, h), getar = 0.03 * ayunan(h - 0.26, 3.4, 8);
  const tunduk = halus(0.75, 1.15, b) * (1 - halus(1.95, 2.3, b)), lompatM = b > 0 ? Math.abs(Math.sin(b * 6.2)) * 0.05 : 0, kenaM = halus(3.5, 3.6, t) * (1 - halus(4.1, 4.4, t));
  return <>
    <O s="arfiySma" x={a.x} y={a.y} z={LOMPAT.z} arahTetap={arahA} bayang={false} o={arfiy} />
    {(arfiy.kaki ?? []).map(([q, y], i) => <BayanganSentuh key={i} pos={[a.x + q, 0.024, LOMPAT.z]} uk={[0.36, 0.27]} kuat={(a.x > -1.5 ? 0.3 : 0.65) * Math.max(0.12, 1 - (y + a.y) * 2.2)} />)}
    <O s="bayu" x={-1.25} z={-1.2} arahTetap={0} o={{ kepala: [ikut(-1.25, 0), -0.1], mata: [ikut(-1.25, 0) * 1.5, 0], senyum: c > 1 ? 0.25 * halus(1, 1.6, c) : -0.12, alis: 0.1, tangan: [[-0.17, 0.8], [0.17, 0.82]], kaki: [[-0.09, 0], [0.09, 0]] }} gambar={buku} />
    <O s="mira" x={-2.95} z={0.35} arahTetap={-0.04} o={{ kepala: [ikut(-2.95, 0), 0], mata: [ikut(-2.95, 0) * 1.5, 0], alis: 0.8, mulut: alir(t, [[0, 0.15], [2.7, 0.8, 0.15], [4.2, 0.45, 0.3]]), senyum: 0.9, naik: lompatM, tangan: tanganAlir(t, [[0, [-0.32, 0.66], [0.34, 0.72]], [0.7, [-0.34, 0.7], [0.5, 1.12], 0.35], [2.8, [-0.5, 1.15], [0.5, 1.14], 0.2], [4, [-0.34, 0.74], [0.5, 1.12], 0.4]]), jari: ["buka", "genggam"], kaki: [[-0.13, 0], [0.13, 0]] }} gambar={hp} />
    <O s="danu" x={2.72} z={0.35} arahTetap={-0.08} o={{ kepala: [campur(ikut(2.72, 0), -0.3, halus(0, 0.3, b)), 0.1 * hormat], mata: [-0.75, 0], alis: 0.3 + 0.3 * hormat, alisMiring: -0.4, senyum: 0, naik: 0.025 * hormat - 0.03 * halus(-0.12, 0, h) * (1 - hormat), tangan: [[-0.24, 0.62], [campur(0.27, 0.225, hormat) + 0.22 * Math.sin(Math.PI * hormat), campur(0.6, 1.36, hormat) + getar]], jari: ["rapat", "rapat"], kaki: [[campur(-0.14, -0.06, hormat), 0], [campur(0.14, 0.06, hormat), 0]] }} />
    <O s="kepsek" x={1.55} z={0.85} arahTetap={0} o={{ condong: -0.03 * kenaM - 0.1 * tunduk, naik: -0.055 * tunduk, kepala: [-0.5, -0.1 - 0.75 * tunduk], mata: [-0.8, -0.3 * tunduk], buka: 1 - 0.85 * tunduk, alis: 0.6 + 0.4 * kenaM, alisMiring: 0.3, senyum: alir(t, [[0, 0.2], [3.5, -0.3, 0.1], [B + 0.2, 1, 0.35]]), mulut: alir(t, [[0, 0], [3.5, 0.6, 0.1], [4.2, 0.1, 0.2], [B + 0.35, 0.45, 0.2], [B + 1.2, 0, 0.3]]), kaget: 0.8 * kenaM, tangan: tanganAlir(t, [[0, [-0.3, 0.68], [0.3, 0.68]], [3.48, [-0.42, 1.0], [0.42, 1.02], 0.14], [B + 0.1, [-0.07, 0.84], [0.05, 0.84], 0.35]]), jari: kenaM > 0.5 ? ["buka", "buka"] : ["rapat", "rapat"], kaki: [[-0.1, 0], [0.1, 0]] }} />
  </>;
};
const Kamera: React.FC<{ k: Kam }> = ({ k }) => { const c = useThree((x) => x.camera) as THREE.PerspectiveCamera; c.position.set(...k.dari); c.fov = k.fov; c.lookAt(...k.ke); c.updateProjectionMatrix(); c.updateMatrixWorld(); return null; };
const Pantul: React.FC = () => <PantulanLangit k={useCahaya()} kuat={0.62} />;
const Lukis: React.FC<{ selesai: (f: number) => void; ekspor?: number }> = ({ selesai, ekspor }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance), gl = useThree((s) => s.gl);
  useLayoutEffect(() => { advance(f / FPS); if (!ekspor) { selesai(f); return; } const c = gl.getContext(), [w, t] = [c.drawingBufferWidth, c.drawingBufferHeight], P = new Uint8Array(w * t * 4); c.readPixels(0, 0, w, t, c.RGBA, c.UNSIGNED_BYTE, P); fetch(`http://localhost:${ekspor}/${f}`, { method: "POST", mode: "no-cors", body: P }).then(() => selesai(f)); }); return null; };
const Isi: React.FC<{ ekspor?: number }> = ({ ekspor }) => {
  const f = useCurrentFrame(), t = f / FPS, { width, height } = useVideoConfig(), selesai = useTungguDunia(), k = kamera(t), d = t - LOMPAT.tDarat, fokusKe = t < B ? LOMPAT.z : t < C ? 0.85 : LOMPAT.z;
  const ktx: K = { g: f * 2, n: 300, f: f * 2, p: f / 150, t: () => 0, mata: k.dari, dialog: [] }, tetes = (m: number, lama: number) => { const q = ((t + m) % lama) * 0.5; return q < 1 ? 0.05 + q : 0; };
  return <AbsoluteFill style={{ background: "#000", visibility: ekspor ? "hidden" : "visible" }}><ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 37, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
    <Pencahayaan jam={16.3} nyata luas={9.5} pusat={[0, 0, -1]} hadap={-0.9}><Ktx.Provider value={ktx}>
      <Kamera k={k} /><Freeze frame={f * 2}><Dunia kaki={[LOMPAT.jatuh, 0, LOMPAT.z]} tp={d} cincin={[[LOMPAT.jatuh, LOMPAT.z, d > 0 && d < 2.4 ? 0.1 + d * 0.95 : 0], [1.35, 3.1, tetes(0.6, 2.9)], [-1.2, 3.2, tetes(1.9, 3.3)]]} /></Freeze>
      <Orang t={t} /><Pantul /><Olah fokus={k.dari[2] - fokusKe} kabur={k.kabur} ao={0.75} pendar={0.34} warnaKuat={1.08} rinci={0.85} /><Lukis selesai={selesai} ekspor={ekspor} />
    </Ktx.Provider></Pencahayaan></ThreeCanvas></AbsoluteFill>;
};
export const KlipSekolah: React.FC<{ ekspor?: number }> = (p) => { const [siap, setSiap] = useState(false), [h] = useState(() => delayRender("huruf")); useLayoutEffect(() => { huruf().then(() => { setSiap(true); continueRender(h); }); }, [h]); return siap ? <Isi {...p} /> : null; };
