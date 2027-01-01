// Bentuk dasar dunia 3D: balok, tiang, pohon, asap, bukit, dan bayangan sentuh. Semua dari kode, gerak dari nomor frame.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useCahaya, warna as W } from "../LightingSystem";
import { daunan, Jenis, lukisan, petaPelepah, petaRanting } from "./bahanLukis";
import { acak, kanvas, V3 } from "./kanvas";

const n2 = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), h = (p: number, q: number) => acak(p * 57.3 + q * 131.7); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
export const fbm = (x: number, y: number) => n2(x, y) * 0.55 + n2(x * 2.1 + 5, y * 2.1) * 0.28 + n2(x * 4.3, y * 4.3 + 9) * 0.17;
/** Banyak benda serupa sekaligus; letak dan ukurannya dari `isi`. */
export const Banyak: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; isi: { p: V3; r?: V3; s?: V3 | number }[]; bayang?: boolean; arah?: V3[] }> = ({ g, m, isi, bayang = true, arah }) => {
  const o = useMemo(() => { const geo = arah ? g.clone() : g; if (arah) geo.setAttribute("arahTajuk", new THREE.InstancedBufferAttribute(new Float32Array(arah.flat()), 3)); const k = new THREE.InstancedMesh(geo, m, isi.length), d = new THREE.Object3D(); isi.forEach((b, i) => { d.position.set(...b.p); d.rotation.set(...(b.r ?? [0, 0, 0])); if (typeof b.s === "number") d.scale.setScalar(b.s); else d.scale.set(...(b.s ?? [1, 1, 1])); d.updateMatrix(); k.setMatrixAt(i, d.matrix); }); k.castShadow = bayang; k.receiveShadow = true; k.frustumCulled = false; return k; }, [g, m, isi, arah, bayang]);
  return <primitive object={o} />;
};
const KUBUS = new Map<string, THREE.BufferGeometry>();
/** Balok bersudut tumpul; serat kayu mengikuti sumbu x setempat. */
export const Balok: React.FC<{ p: V3; uk: V3; r?: V3; jenis?: Jenis; warna: string; bergerak?: boolean }> = ({ p, uk, r, jenis = "kayu", warna, bergerak = false }) => { const k = uk.join(); if (!KUBUS.has(k)) KUBUS.set(k, new RoundedBoxGeometry(...uk, 2, Math.min(0.02, Math.min(...uk) * 0.3))); return <mesh position={p} rotation={r} geometry={KUBUS.get(k)} material={lukisan(jenis, warna, 1, false, bergerak)} castShadow receiveShadow />; };
export const Tiang: React.FC<{ a: V3; b: V3; r?: number; warna?: string }> = ({ a, b, r = 0.07, warna = "#7b6350" }) => { const { p, q, g } = useMemo(() => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g0 = new THREE.CylinderGeometry(r * 0.88, r, d.length(), 12, 6).rotateZ(-Math.PI / 2), v = g0.getAttribute("position"); for (let i = 0; i < v.count; i++) { const f = 1 + (acak(Math.round(v.getX(i) * 9) + r * 77) - 0.5) * 0.14; v.setY(i, v.getY(i) * f); v.setZ(i, v.getZ(i) * f); } return { p: A.clone().lerp(B, 0.5), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()), g: g0 }; }, [JSON.stringify([a, b, r])]); return <mesh position={p} quaternion={q} geometry={g} material={lukisan("kayu", warna)} castShadow receiveShadow />; };
export const Asap: React.FC<{ p: V3; t: number; angin: number }> = ({ p, t, angin }) => { const peta = useMemo(() => kanvas(128, 128, (c) => { for (let i = 0; i < 14; i++) { const x = 64 + (acak(i) - 0.5) * 50, y = 64 + (acak(i + 5) - 0.5) * 50, g = c.createRadialGradient(x, y, 2, x, y, 32); g.addColorStop(0, "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } }), []); return <>{Array.from({ length: 20 }, (_, i) => { const u = (i / 20 + t * 0.09) % 1; return <sprite key={i} position={[p[0] + 2.6 * angin * u ** 1.4 + 0.15 * Math.sin(i * 3 + t), p[1] + 3.1 * u, p[2]]} scale={0.5 + 2.2 * u}><spriteMaterial map={peta} color="#efe6df" transparent opacity={0.55 * Math.min(1, u * 8) * (1 - u) ** 1.2} rotation={i * 2.1 + t * 0.2} depthWrite={false} /></sprite>; })}</>; };

export const Pohon: React.FC<{ p: V3; t: number; lebar: number; benih: number; warna: string; daun?: number; condong?: number }> = ({ p, t, lebar, benih, warna, daun = 1500, condong = 0 }) => {
  const b = useMemo(() => {
    const R = (n: number) => acak(n + benih * 61.7), pucuk: V3[] = [], dahan: { a: V3; b: V3; r: number }[] = [], tengah: V3 = [condong * 0.5, t * 0.5, 0];
    dahan.push({ a: [0, -0.3, 0], b: [condong * 0.18, t * 0.26, 0.05], r: 0.058 * t ** 0.8 }, { a: [condong * 0.18, t * 0.25, 0.05], b: tengah, r: 0.045 * t ** 0.8 });
    for (let i = 0; i < 8; i++) { const a = i * 2.4 + R(i), l = lebar * (0.45 + 0.6 * R(i + 9)), u: V3 = [condong + Math.cos(a) * l, t * (0.6 + 0.36 * R(i + 20)), Math.sin(a) * l * 0.85]; dahan.push({ a: tengah, b: tengah.map((q, j) => q + (u[j] - q) * 0.78) as V3, r: 0.017 * t ** 0.8 }); pucuk.push(u); }
    pucuk.push([condong, t * 0.98, 0]);
    const isi: { p: V3; r: V3; s: number }[] = [], arah: V3[] = [], v = new THREE.Vector3();
    for (let i = 0; i < daun; i++) { const c = pucuk[i % pucuk.length], f = R(i + 100) * 6.283, z = R(i + 2100) * 2 - 1, q = Math.sqrt(1 - z * z), rr = lebar * (0.37 + 0.18 * R((i % pucuk.length) + 44)) * (0.72 + 0.34 * R(i + 4100)); v.set(Math.cos(f) * q, z * 0.72, Math.sin(f) * q); isi.push({ p: [c[0] + v.x * rr, c[1] + v.y * rr, c[2] + v.z * rr], r: [(R(i + 6000) - 0.5) * 2.2, R(i + 7000) * 6.28, (R(i + 8000) - 0.5) * 2.4], s: 0.42 + 0.3 * R(i + 9000) }); v.y += 0.25; arah.push(v.normalize().toArray() as V3); }
    return { dahan, isi, arah, g: new THREE.PlaneGeometry(1, 1).translate(0, 0.35, 0), m: daunan(petaRanting(), warna, 0.07, true) };
  }, [benih]);
  return <group position={p}>{b.dahan.map((d, i) => <Tiang key={i} {...d} warna="#7a6654" />)}<Banyak {...b} /></group>;
};
export const Palem: React.FC<{ p: V3; t: number; benih: number; condong?: number }> = ({ p, t, benih, condong = 0.6 }) => {
  const b = useMemo(() => { const g = new THREE.PlaneGeometry(2.5, 0.72, 16, 2).translate(1.25, 0, 0), q = g.getAttribute("position"), uv = g.getAttribute("uv"); for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setXYZ(i, x * (1 - 0.05 * x), 0.5 * x - 0.36 * x * x - Math.abs(y) * 0.42, y); uv.setXY(i, x / 2.5, uv.getY(i)); } g.computeVertexNormals(); return { g, m: daunan(petaPelepah(), "#7f9b4a", 0.12), isi: Array.from({ length: 19 }, (_, i) => ({ p: [condong, t, 0] as V3, r: [0, i * 2.4 + acak(i + benih), (acak(i + benih * 5) - 0.6) * 1.0] as V3, s: 0.85 + 0.35 * acak(i + 7) })) }; }, []);
  return <group position={p}><Tiang a={[0, -0.3, 0]} b={[condong * 0.35, t * 0.5, 0]} r={0.13} warna="#8d7c69" /><Tiang a={[condong * 0.35, t * 0.48, 0]} b={[condong, t, 0]} r={0.11} warna="#8d7c69" /><Banyak {...b} />{[0, 1, 2, 3].map((i) => <mesh key={i} position={[condong + Math.cos(i * 1.6) * 0.17, t - 0.14, Math.sin(i * 1.6) * 0.17]} material={lukisan("polos", "#8a7a3a")} castShadow><sphereGeometry args={[0.13, 14, 12]} /></mesh>)}</group>;
};
export const Bukit: React.FC<{ /** Terang bukit; kecil saat malam. */ terang?: number }> = ({ terang = 1 }) => { const k = useCahaya(); return <>{[[-42, 7.5, "#6f8f86", 0.25, 1], [-60, 12, "#86a0a6", 0.45, 7], [-84, 19, "#9bafbd", 0.6, 13]].map(([z, t, w, kb, s]) => <Lereng key={s as number} z={z as number} t={t as number} s={s as number} warna={new THREE.Color(w as string).lerp(W(k.kabut.warna), kb as number).multiplyScalar(terang)} />)}</>; };
const Lereng: React.FC<{ z: number; t: number; s: number; warna: THREE.Color }> = ({ z, t, s, warna }) => { const g = useMemo(() => { const g0 = new THREE.PlaneGeometry(170, 1, 220, 10), p = g0.getAttribute("position"); for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) + 0.5; p.setXYZ(i, x, -1 + v * t * (0.4 + 1.1 * fbm(x * 0.045 + s, s) + 0.10 * n2(x * 0.9, s)), v * -7); } g0.computeVertexNormals(); return g0; }, []); return <mesh position={[0, 0, z]} geometry={g}><meshBasicMaterial color={warna} fog={false} /></mesh>; };

/** Gelap lembut tempat benda menempel ke tanah, supaya benda di area teduh tidak tampak melayang. */
export const BayanganSentuh: React.FC<{ pos: V3; uk: [number, number]; kuat: number }> = ({ pos, uk, kuat }) => {
  const t = useMemo(() => kanvas(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, "rgba(22,16,26,1)"); g.addColorStop(0.55, "rgba(22,16,26,.75)"); g.addColorStop(1, "rgba(22,16,26,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), []);
  return <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]} scale={[uk[0], uk[1], 1]}><planeGeometry /><meshBasicMaterial map={t} transparent opacity={kuat} depthWrite={false} toneMapped={false} /></mesh>;
};
