// Film utuh "Kenapa Semua Jam di Kampung Ini Telat 10 Menit?". Komposisi 15 gambar per detik; garis waktu cerita tetap 30 per detik, jadi satu gambar = dua langkah.
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import kata from "../cerita/jamKata.json";
import { ANGIN } from "../dunia/bahanLukis";
import { bukaMuka } from "../dunia/bidik";
import { BayanganSentuh } from "../dunia/dasar";
import { Olah, PantulanLangit, Pencahayaan, useCahaya, warna as W } from "../LightingSystem";
import type { Kam, Orang3 } from "../tokoh3d/panggung";
import { suasanaTinta } from "../tokoh3d/tinta";
import { TokohBaju } from "../tokoh3d/TokohBaju";
import { huruf } from "./alat";
import { FILM } from "./jamFilm";
import { Kampung, Keadaan } from "./Kampung";

export const LANGKAH = 2, FPS_GAMBAR = 15;
export const Isi: React.FC<{ f: number; k: Kam; orang: Orang3[]; malam: number; lantai: string; angin: number; kabur: boolean; children: React.ReactNode }> = ({ f, k, orang, malam, lantai, angin, children }) => {
  const c = useCahaya(), kam = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  suasanaTinta(c, malam, lantai);
  ANGIN.uT.value = f / 30; ANGIN.uKuat.value = angin; ANGIN.uAir.value = 0; ANGIN.uSinar.value.set(...c.utama.arah); ANGIN.uWarnaSinar.value.copy(W(c.utama.warna)).multiplyScalar(0.25 + 0.2 * c.utama.kuat); ANGIN.uLangit.value.copy(W(c.tengah)).multiplyScalar(malam ? 1.5 : 0.42); ANGIN.uTanah.value.copy(W(c.langit.tanah)).multiplyScalar(malam ? 0.9 : 0.3);
  kam.position.set(...k.dari); kam.fov = k.fov; kam.lookAt(...k.ke); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  return <>{children}{orang.map((o) => <TokohBaju key={o.id} rupa={o.rupa} pose={o.pose} pos={o.pos} arah={o.arah} />)}
    {orang.flatMap((o) => o.kaki.map((t, i) => <BayanganSentuh key={o.id + i} pos={[t.p[0], o.pos[1] + 0.008, t.p[2]]} uk={[0.95 * o.rupa.r, 1.3 * o.rupa.r]} kuat={0.5 * Math.max(0, 1 - Math.max(0, t.p[1] - o.pos[1]) / 0.2)} />))}
    <PantulanLangit k={c} kuat={malam ? 0.3 : 0.5} /><Olah fokus={new THREE.Vector3(...k.dari).distanceTo(new THREE.Vector3(...(k.fokus ?? k.ke)))} kabur={k.kabur ?? 0} ao={0} pendar={malam ? 0.5 : 0.22} garis={0.55} garisLembut warnaKuat={1.05} rinci={0.75} /></>;
};
/** Menggambar satu frame. Saat ekspor, piksel dikirim langsung ke perekam (scripts/render-film.mjs); memotret layar dua kali lebih lambat. */
export const Lukis: React.FC<{ selesai: (f: number) => void; ekspor?: number }> = ({ selesai, ekspor }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance), gl = useThree((s) => s.gl);
  useLayoutEffect(() => { advance(f / FPS_GAMBAR); if (!ekspor) { selesai(f); return; } const c = gl.getContext(), [w, t] = [c.drawingBufferWidth, c.drawingBufferHeight], P = new Uint8Array(w * t * 4); c.readPixels(0, 0, w, t, c.RGBA, c.UNSIGNED_BYTE, P); fetch(`http://localhost:${ekspor}/${f}`, { method: "POST", mode: "no-cors", body: P }).then(() => selesai(f)); }); return null; };
/** Tulisan di atas gambar akhir: dilukis ke kanvas biasa sekali per teks, lalu ditempel sebagai bidang. */
const Tulisan: React.FC<{ kunci: string; skala: number; gambar: (c: CanvasRenderingContext2D) => void }> = ({ kunci, skala, gambar }) => { const a = useMemo(() => { const k = document.createElement("canvas"); k.width = 1920; k.height = 1080; const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false, premultipliedAlpha: true })); m.frustumCulled = false; (m.material as THREE.MeshBasicMaterial).onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace("#include <colorspace_fragment>", ""); }; const s = new THREE.Scene(); s.add(m); return { c: k.getContext("2d", { willReadFrequently: true })!, t, m, s, kam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), kunci: "" }; }, []);
  useFrame(({ gl }) => { if (!kunci) return; if (a.kunci !== kunci) { a.c.clearRect(0, 0, 1920, 1080); a.c.save(); gambar(a.c); a.c.restore(); a.t.needsUpdate = true; a.kunci = kunci; } const y = -0.684; a.m.scale.setScalar(skala); a.m.position.y = y * (1 - skala); const b = gl.autoClear; gl.autoClear = false; gl.setRenderTarget(null); gl.render(a.s, a.kam); gl.autoClear = b; }, 2); return null; };
/** Menahan pengambilan gambar sampai dunia 3D selesai digambar untuk frame ini. */
export const useTunggu = () => { const frame = useCurrentFrame(), t = useRef<{ f: number; h: number } | null>(null), sudah = useRef(-1);
  useLayoutEffect(() => { if (sudah.current === frame) return; const h = delayRender(`dunia ${frame}`); t.current = { f: frame, h }; return () => { if (t.current?.h === h) { continueRender(h); t.current = null; } }; }, [frame]);
  return useCallback((f: number) => { sudah.current = f; if (t.current && t.current.f === f) { continueRender(t.current.h); t.current = null; } }, []); };

type Potong = { siapa: string; dari: number; sampai: number; teks: string; W: number[] };
const SUB: Potong[] = FILM.dialog.flatMap((d) => { const w = (kata as unknown as Record<string, [string, number][]>)[d.id], o: Potong[] = []; let b: [string, number][] = []; const tutup = (sampai: number) => { if (b.length) o.push({ siapa: d.siapa, dari: d.f + Math.round(b[0][1] * 30), sampai, teks: b.map((x) => x[0]).join(" "), W: b.map((x) => d.f + Math.round(x[1] * 30)) }); b = []; };
  w.forEach((x, i) => { b.push(x); const n = w[i + 1], p = b.map((q) => q[0]).join(" ").length; if (!n) tutup(d.f + d.n + 6); else if (b.length === 3 || /[.,!?]$/.test(x[0]) || p + n[0].length > 19) tutup(d.f + Math.round(n[1] * 30)); }); return o; });
const WARNA: Record<string, string> = { narator: "#ffe27a", arfiy: "#ffffff", nunu: "#ffc4dc", "bibi wening": "#ffcf9c", "pak jaya": "#b9f0c4", "bu endah": "#d5cbff", "bang rojali": "#b5e6ff", "mbah giman": "#ffe9c2", seno: "#c5efe6", petugas: "#f6d2ff" };
export const DASAR: Omit<Keadaan, "f" | "jam" | "malam" | "tempat"> = { ayunLonceng: 0, putarPapan: 0, garis: 0, dua: false, lampuMbah: 0, kapurSisa: 1 };
export const Film: React.FC<{ tanpaTeks?: boolean; ekspor?: number }> = ({ tanpaTeks, ekspor }) => {
  const f = useCurrentFrame() * LANGKAH, { width, height } = useVideoConfig(), selesai = useTunggu(), [h] = useState(() => delayRender("huruf")), [siap, setSiap] = useState(false);
  useLayoutEffect(() => { const F = new FontFace("Lilita", `url(${staticFile("font/lilita-one.woff2")})`); F.load().then((x) => { document.fonts.add(x); setSiap(true); continueRender(h); }); }, [h]);
  const a = FILM.di(f), d = a.def, K0 = FILM.kameraDi(f), malam = d.malam ?? 0, gs = d.geser?.(f, a.T), mentah = a.orang(f).map((x) => { const g = gs?.[x.id]; return g ? { ...x, pos: [x.pos[0] + g[0], x.pos[1] + g[1], x.pos[2] + g[2]] as typeof x.pos, kaki: x.kaki.map((q) => ({ ...q, menapak: false })) } : x; }), orang = d.di === "bus" ? mentah : bukaMuka(mentah, K0), o = Object.fromEntries(orang.map((x) => [x.id, x]));
  if (!siap) return <AbsoluteFill style={{ background: "#000" }} />;
  const P = typeof d.pusat === "function" ? d.pusat(f, a.T) : d.pusat ?? 0, k: Keadaan = { ...DASAR, f, malam, tempat: d.id, jam: () => d.jam - 1 / 6, ...d.k?.(f, a.T) };
  const sub = tanpaTeks ? undefined : SUB.find((x) => f >= x.dari && f < x.sampai), lp = d.lapis?.(f, a.T), us = sub ? f - sub.dari : 9;
  const dalam = d.di === "kamar" || d.di === "kasur" || d.di === "kantor", pusat: [number, number, number] = d.di === "kampung" ? [Math.round(K0.ke[0] * 2) / 2, 0, 1.5] : [0, 0, 0];
  return <AbsoluteFill style={{ background: "#000", visibility: ekspor ? "hidden" : "visible" }}><ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.08, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
    <Pencahayaan jam={d.jamLangit ?? (malam ? 20.4 : d.jam)} cuaca={d.cuaca} nyata hadap={d.hadapSurya ?? 0.55} kabut={d.kabut} luas={dalam ? 5 : 10} pusat={pusat}><Isi f={f} k={K0} orang={orang} malam={malam} lantai={malam ? "#8d8aa0" : dalam ? "#c9b08f" : "#c9b48a"} angin={dalam ? 0 : 0.38} kabur>
      {d.di === "kampung" && <Kampung k={k} pusat={P} />}{d.benda?.(f, o, a.T)}</Isi>{lp && <Tulisan kunci={lp.kunci} skala={lp.skala ?? 1} gambar={lp.gambar} />}<Tulisan kunci={sub ? `${sub.dari}${sub.teks}` : ""} skala={us < 2 ? 0.92 : us < 4 ? 1.04 : 1} gambar={(c) => huruf(c, sub!.teks, 960, 908, 84, WARNA[sub!.siapa])} /><Lukis selesai={selesai} ekspor={ekspor} /></Pencahayaan></ThreeCanvas></AbsoluteFill>;
};
