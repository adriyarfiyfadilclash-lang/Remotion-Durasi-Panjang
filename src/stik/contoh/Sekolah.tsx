// Gambar uji teknik latar (aturan 29-32): halaman SMA sesudah hujan. Dunia 3D dari kode, tokoh tetap 2D.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../../LightingSystem";
import { acak, BayanganSentuh, Kabel, kanvas } from "../kampung/bahan";
import { Mangga } from "../kampung/tanaman";
import { huruf } from "../KlipStik";
import type { Kuas } from "../kosong/Hewan";
import { K, Ktx, O, Pose, V3 } from "../kosong/mesin";
import { useTungguDunia } from "../tunggu";
import { Genangan } from "./Genangan";

const MATA: V3 = [0.25, 1.5, 7.6], KE: V3 = [0.1, 0.62, -3], FOV = 38;
const KTX: K = { g: 0, n: 30, f: 24, p: 0, t: () => 0, mata: MATA, dialog: [] };
const derau = (x: number, z: number, s = 0) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), h = (m: number, n: number) => acak(m * 1.37 + n * 57.31 + s * 13.7); return (h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q; };
const fbm = (x: number, z: number, s = 0) => [1, 2.1, 4.3, 8.7].reduce((t, k, i) => t + derau(x * k, z * k, s + i) * 0.5 ** (i + 1), 0) / 0.94;
const halus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Cekungan: x, z, jari-jari x, jari-jari z, dalam
const CEKUNG: number[][] = [[0.15, 2.95, 2.75, 1.6, 0.085], [0.2, 1.85, 1.75, 0.62, 0.075], [3.5, 1.6, 1.3, 0.5, 0.06], [-3.5, 1.5, 1.35, 0.65, 0.06], [0.6, -1.9, 2.3, 0.55, 0.055], [-4.4, -2.1, 1.4, 0.4, 0.05], [4.9, -1.4, 1.2, 0.4, 0.05]];
/** Tinggi tanah. Di bawah 0 terisi air; petak bunga di depan selasar menggunung. */
const tinggi = (x: number, z: number) => {
  let h = 0.016 + (fbm(x * 0.5, z * 0.5) - 0.5) * 0.03;
  for (const [a, b, rx, rz, d] of CEKUNG) { const j = Math.hypot((x - a) / rx, (z - b) / rz) + (fbm(x * 0.9, z * 0.9, 5) - 0.5) * 0.75; h -= d * (1 - halus(0.45, 1.05, j)); }
  return h;
};
const L = 22, D = 15.2, Z0 = -5.2, NX = 500, NZ = 360;
const petak = (datar: boolean) => {
  const g = new THREE.PlaneGeometry(L, D, NX, NZ).rotateX(-Math.PI / 2).translate(0, 0, Z0 + D / 2), p = g.attributes.position, dalam = new Float32Array(p.count), uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = tinggi(x, z); dalam[i] = -h; p.setY(i, datar ? 0 : h); uv.setXY(i, x / 1.6, z / 1.6); }
  g.setAttribute("dalam", new THREE.BufferAttribute(dalam, 1)); g.computeVertexNormals(); return g;
};
const ulang = (t: THREE.Texture, x = 1, y = x) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 16; return t; };
/** Ubah gambar tinggi (abu-abu) menjadi peta normal. */
const normalDari = (w: number, gambar: (c: CanvasRenderingContext2D) => void, kuat: number) => {
  const t = kanvas(w, w, (c) => { gambar(c); const a = c.getImageData(0, 0, w, w), b = c.createImageData(w, w), h = (x: number, y: number) => a.data[(((y + w) % w) * w + ((x + w) % w)) * 4] / 255; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const dx = (h(x - 1, y) - h(x + 1, y)) * kuat, dy = (h(x, y + 1) - h(x, y - 1)) * kuat, n = Math.hypot(dx, dy, 1), o = (y * w + x) * 4; b.data.set([(dx / n) * 127 + 128, (dy / n) * 127 + 128, 127 / n + 128, 255], o); } c.putImageData(b, 0, 0); });
  t.colorSpace = THREE.NoColorSpace; return ulang(t);
};
// Paving bata: 8 baris x 4 bata per petak 1,6 m, tiap bata beda rona
const bata = (cb: (x: number, y: number, w: number, h: number, n: number) => void) => { for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) cb(k * 256 + (r % 2) * 128, r * 128, 256, 128, r * 7 + ((k + 4) % 4)); };
const Tanah: React.FC<{ g: THREE.BufferGeometry }> = ({ g }) => {
  const m = useMemo(() => {
    const warna = ["#b08b77", "#a67f6e", "#ba9a84", "#9d8378", "#b3917b"];
    const map = ulang(kanvas(1024, 1024, (c) => { c.fillStyle = "#6f625a"; c.fillRect(0, 0, 1024, 1024); bata((x, y, w, h, n) => { c.fillStyle = warna[Math.floor(acak(n * 3.3) * 5)]; for (const q of [0, 1024]) { c.beginPath(); c.roundRect(x + 5 + q, y + 5, w - 10, h - 10, 12); c.fill(); } }); for (let i = 0; i < 5200; i++) { c.fillStyle = acak(i) > 0.5 ? "rgba(60,44,40,.20)" : "rgba(255,236,214,.16)"; const r = 0.8 + acak(i * 3) ** 3 * 5; c.beginPath(); c.ellipse(acak(i * 5) * 1024, acak(i * 7) * 1024, r * 1.3, r, acak(i * 9) * 3, 0, 7); c.fill(); } }));
    const nor = normalDari(1024, (c) => { c.fillStyle = "#333"; c.fillRect(0, 0, 1024, 1024); c.filter = "blur(4px)"; bata((x, y, w, h, n) => { const v = 185 + acak(n * 5.1) * 50; c.fillStyle = `rgb(${v},${v},${v})`; for (const q of [0, 1024]) c.fillRect(x + 8 + q, y + 8, w - 16, h - 16); }); c.filter = "none"; for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(0,0,0,${0.05 + acak(i) * 0.12})`; c.beginPath(); c.arc(acak(i * 5) * 1024, acak(i * 7) * 1024, 1 + acak(i * 3) * 4, 0, 7); c.fill(); } }, 2.2);
    const b = new THREE.MeshStandardMaterial({ map, normalMap: nor, roughness: 0.9, normalScale: new THREE.Vector2(0.9, 0.9) });
    // Makin rendah makin basah: lebih gelap, lebih licin, timbulnya rata oleh air
    b.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float dalam; varying float vBasah; varying vec3 vT;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vBasah=smoothstep(-.024,-.004,dalam); vT=position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vBasah; varying vec3 vT;\nfloat hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }")
        .replace("#include <map_fragment>", "#include <map_fragment>\n float belang=nn(vT.xz*.8)*.6+nn(vT.xz*2.3)*.4; float basah=clamp(vBasah+smoothstep(.42,.7,belang)*.45,0.,1.); diffuseColor.rgb*=mix(1.06,.50,basah)*(.88+.24*nn(vT.xz*.45+7.));\n diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.86,.58),smoothstep(.62,.85,nn(vT.xz*1.1+31.))*.55);")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor=mix(.88,.24,basah);");
    };
    return b;
  }, []);
  return <><mesh name="tanah" geometry={g} material={m} receiveShadow />
    <mesh name="tanah" rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.09, -20]} receiveShadow><planeGeometry args={[140, 80]} /><meshStandardMaterial color="#7d9455" roughness={1} /></mesh></>;
};
const plester = (dasar: string, bawah: string, benih: number) => kanvas(1024, 512, (c) => {
  c.fillStyle = dasar; c.fillRect(0, 0, 1024, 512); c.fillStyle = bawah; c.fillRect(0, 350, 1024, 162); c.fillStyle = "rgba(60,40,30,.35)"; c.fillRect(0, 346, 1024, 5);
  for (let i = 0; i < 46; i++) { const x = acak(i * 3 + benih) * 1024, y = acak(i * 7 + benih) * 512, r = 30 + acak(i * 11 + benih) * 120, g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, i % 2 ? "rgba(120,96,70,.10)" : "rgba(255,250,232,.16)"); g.addColorStop(1, "rgba(120,96,70,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  // Lembap naik dari lantai dan lunturan di bawah jendela
  for (let x = 0; x < 1024; x += 5) { const t = 12 + acak(x + benih) * 26 + 24 * derau(x / 60, benih); const g = c.createLinearGradient(0, 512, 0, 512 - t * 1.8); g.addColorStop(0, "rgba(48,58,34,.55)"); g.addColorStop(1, "rgba(48,58,34,0)"); c.fillStyle = g; c.fillRect(x, 512 - t * 1.8, 5, t * 1.8); }
  for (let i = 0; i < 26; i++) { const x = acak(i * 17 + benih) * 1024, y = acak(i * 5 + benih) * 120, g = c.createLinearGradient(0, y, 0, y + 170); g.addColorStop(0, "rgba(90,74,58,.22)"); g.addColorStop(1, "rgba(90,74,58,0)"); c.fillStyle = g; c.fillRect(x, y, 2 + acak(i) * 7, 170); }
});
const Kotak: React.FC<{ p: V3; u: V3; w?: string; m?: THREE.Material; kasar?: number; r?: V3 }> = ({ p, u, w = "#fff", m, kasar = 0.8, r }) => <mesh position={p} rotation={r} material={m} castShadow receiveShadow><boxGeometry args={u} />{!m && <meshStandardMaterial color={w} roughness={kasar} />}</mesh>;
/** Atap genteng: tiap genteng satu salinan (InstancedMesh) dengan rona dan kemiringan sedikit berbeda. */
const Genteng: React.FC<{ l: number; pj: number; pos: V3; miring: number }> = ({ l, pj, pos, miring }) => {
  const m = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.135, 0.15, 0.4, 9, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, 0.42, 1), nx = Math.floor(l / 0.25), ny = Math.floor(pj / 0.3), q = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide }), nx * ny), o = new THREE.Object3D(), w = new THREE.Color(), rona = ["#b4583a", "#a54b31", "#c06a46", "#94432f", "#8b5140"];
    for (let i = 0; i < nx * ny; i++) { const x = i % nx, y = Math.floor(i / nx); o.position.set((x - nx / 2 + 0.5) * 0.25, 0.03 + acak(i * 3) * 0.012, (y - ny / 2 + 0.5) * 0.3); o.rotation.set(-0.09 + (acak(i * 7) - 0.5) * 0.03, (acak(i * 5) - 0.5) * 0.05, 0); o.updateMatrix(); q.setMatrixAt(i, o.matrix); q.setColorAt(i, w.set(rona[Math.floor(acak(i * 11) * 5)]).multiplyScalar(0.86 + acak(i * 13) * 0.24)); }
    q.castShadow = q.receiveShadow = true; return q;
  }, [l, pj]);
  return <group position={pos} rotation={[miring, 0, 0]}><Kotak p={[0, -0.05, 0]} u={[l, 0.06, pj]} w="#5d3a2a" /><primitive object={m} /></group>;
};
const Jendela: React.FC<{ x: number; z: number; nyala: number }> = ({ x, z, nyala }) => {
  const t = useMemo(() => kanvas(256, 192, (c) => { const g = c.createLinearGradient(0, 0, 0, 192); g.addColorStop(0, "#ffdf9c"); g.addColorStop(1, "#e69a52"); c.fillStyle = g; c.fillRect(0, 0, 256, 192); c.fillStyle = "rgba(90,48,26,.75)"; c.fillRect(20, 120, 92, 72); c.fillRect(140, 132, 100, 60); c.fillStyle = "rgba(60,80,60,.8)"; c.fillRect(96, 30, 120, 58); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(108, 44, 60, 4); c.fillRect(108, 58, 82, 4); }), []);
  return <group position={[x, 1.75, z]}>
    <mesh><planeGeometry args={[1.5, 1.1]} /><meshStandardMaterial color="#26343a" map={t} roughness={0.12} metalness={0.1} emissive="#ffffff" emissiveMap={t} emissiveIntensity={nyala} /></mesh>
    {[-0.76, -0.25, 0.25, 0.76].map((q) => <Kotak key={q} p={[q, 0, 0.03]} u={[0.06, 1.2, 0.07]} w="#f3ecd9" />)}{[-0.58, 0.28, 0.58].map((q) => <Kotak key={q} p={[0, q, 0.03]} u={[1.58, 0.06, 0.07]} w="#f3ecd9" />)}<Kotak p={[0, -0.65, 0.09]} u={[1.75, 0.07, 0.2]} w="#d9cfb8" />
  </group>;
};
const Gedung: React.FC = () => {
  const b = useMemo(() => ({ tembok: new THREE.MeshStandardMaterial({ map: ulang(plester("#f2e3bd", "#3f8a78", 3), 3, 1), roughness: 0.88 }), tiang: new THREE.MeshStandardMaterial({ map: plester("#f6ead0", "#3f8a78", 9), roughness: 0.8 }), lantai: new THREE.MeshStandardMaterial({ map: ulang(kanvas(256, 256, (c) => { for (let i = 0; i < 4; i++) { c.fillStyle = ["#c9b79c", "#bfa98c", "#cdbda4", "#b9a284"][i]; c.fillRect((i % 2) * 128 + 2, Math.floor(i / 2) * 128 + 2, 124, 124); } }), 16, 2), roughness: 0.22 }) }), []);
  const nama = useMemo(() => kanvas(1024, 160, (c) => { c.fillStyle = "#2f6f62"; c.fillRect(0, 0, 1024, 160); c.strokeStyle = "#ffe7a8"; c.lineWidth = 8; c.strokeRect(14, 14, 996, 132); c.fillStyle = "#fff2cf"; c.font = "96px Lilita"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SMA NUSA CERIA", 512, 86); }), []);
  const TIANG = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5];
  return <group>
    <mesh position={[0, 1.75, -7.6]} material={b.tembok} castShadow receiveShadow><boxGeometry args={[25, 3.5, 0.25]} /></mesh>
    <Kotak p={[0, 0.13, -6.3]} u={[25, 0.3, 2.5]} m={b.lantai} /><Kotak p={[0, 0.05, -4.95]} u={[18, 0.14, 0.35]} w="#a99c88" />
    {TIANG.map((x) => <group key={x}><mesh position={[x, 1.72, -5.35]} material={b.tiang} castShadow receiveShadow><boxGeometry args={[0.3, 3, 0.3]} /></mesh><Kotak p={[x, 0.36, -5.35]} u={[0.4, 0.2, 0.4]} w="#2f6f62" /><Kotak p={[x, 3.16, -5.35]} u={[0.42, 0.12, 0.42]} w="#fff3d8" /></group>)}
    <Kotak p={[0, 3.32, -5.35]} u={[25, 0.24, 0.22]} w="#f6ead0" />
    {[-6, -3, 3, 6].map((x, i) => <Jendela key={x} x={x + (i < 2 ? 0.55 : -0.55)} z={-7.45} nyala={i % 3 === 0 ? 0.35 : 0.85} />)}
    {[-4.35, 4.35].map((x) => <group key={x}><Kotak p={[x, 1.33, -7.44]} u={[1, 2.1, 0.08]} w="#8a5432" /><Kotak p={[x, 1.75, -7.39]} u={[0.72, 0.8, 0.04]} w="#9c6540" /><Kotak p={[x, 0.78, -7.39]} u={[0.72, 0.7, 0.04]} w="#9c6540" /></group>)}
    <Kotak p={[0, 1.45, -7.44]} u={[1.9, 2.3, 0.08]} w="#6f4229" /><mesh position={[0, 1.45, -7.38]}><planeGeometry args={[1.66, 2.1]} /><meshStandardMaterial color="#ffcf85" emissive="#ffb45e" emissiveIntensity={0.55} /></mesh>{[-0.83, 0, 0.83].map((q) => <Kotak key={q} p={[q, 1.45, -7.35]} u={[0.07, 2.2, 0.06]} w="#6f4229" />)}
    {[-6, -3, 0, 3, 6].map((x) => <group key={x} position={[x, 3.05, -6.3]}><Kotak p={[0, 0.06, 0]} u={[0.9, 0.05, 0.16]} w="#e9e4d8" /><mesh><boxGeometry args={[0.8, 0.06, 0.09]} /><meshStandardMaterial color="#fff6dd" emissive="#ffe3ae" emissiveIntensity={2.4} /></mesh></group>)}
    {[-3, 3].map((x) => <pointLight key={x} position={[x, 2.7, -6.2]} color="#ffc27a" intensity={7} distance={7} decay={1.8} />)}
    <Genteng l={25} pj={4.4} pos={[0, 4.15, -6.35]} miring={0.42} /><Kotak p={[0, 5.05, -8.35]} u={[25, 0.16, 0.3]} w="#8b4530" /><Kotak p={[0, 3.22, -4.35]} u={[25, 0.2, 0.06]} w="#f0e6cf" />
    <mesh position={[0, 3.86, -4.22]} rotation={[-0.05, 0, 0]} castShadow><boxGeometry args={[4.9, 0.77, 0.07]} /><meshStandardMaterial map={nama} roughness={0.5} /></mesh>
  </group>;
};
/** Semak: bidang daun berlubang (alphaTest) dipasang bersilang, digandakan dengan InstancedMesh. */
const Semak: React.FC<{ titik: number[][]; warna: string[]; bunga?: boolean }> = ({ titik, warna, bunga }) => {
  const f = useCurrentFrame() / 30, k = useCahaya();
  const m = useMemo(() => {
    const t = kanvas(512, 512, (c) => { c.clearRect(0, 0, 512, 512); for (let i = 0; i < 150; i++) { const a = (acak(i * 3 + 1) - 0.5) * 2.7, r = 60 + acak(i * 5) * 400, x = 256 + Math.sin(a) * r * 0.55, y = 505 - Math.cos(a) * r * 0.98, v = 120 + acak(i * 7) * 120; c.save(); c.translate(x, y); c.rotate(a + (acak(i * 9) - 0.5)); c.fillStyle = `rgb(${v},${v},${v})`; c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(-24, 0, 0, -40); c.quadraticCurveTo(24, 0, 0, 30); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 26); c.lineTo(0, -34); c.stroke(); c.restore(); } if (bunga) for (let i = 0; i < 11; i++) { const x = 90 + acak(i * 31) * 330, y = 60 + acak(i * 37) * 260; for (let q = 0; q < 5; q++) { c.fillStyle = "#ff5f6d"; c.beginPath(); c.arc(x + Math.cos(q * 1.257) * 13, y + Math.sin(q * 1.257) * 13, 12, 0, 7); c.fill(); } c.fillStyle = "#ffe27a"; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } });
    const g = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, g.attributes.position.getX(i) * 0.8, 0.85, 0.35);
    const b = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, alphaTest: 0.45, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.7 }), q = new THREE.InstancedMesh(g, b, titik.length * 4); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; return q;
  }, [titik, bunga]);
  (m.material as THREE.MeshStandardMaterial).emissive.set("#a8c04a").multiplyScalar(0.035 * k.utama.kuat);
  useLayoutEffect(() => { const o = new THREE.Object3D(), w = new THREE.Color(); titik.forEach(([x, y, z, s], i) => { for (let j = 0; j < 4; j++) { const n = i * 4 + j; o.position.set(x + (acak(n * 3) - 0.5) * 0.12 * s, y - 0.03, z + (acak(n * 5) - 0.5) * 0.12 * s); o.rotation.set(0, (j * Math.PI) / 4 + acak(i * 7), 0.03 * Math.sin(f * 1.6 + x * 0.8)); const u = s * (0.85 + acak(n * 11) * 0.3); o.scale.set(u * 1.15, u, 1); o.updateMatrix(); m.setMatrixAt(n, o.matrix); m.setColorAt(n, w.set(warna[i % warna.length]).multiplyScalar(0.85 + acak(n * 13) * 0.3)); } }); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  return <primitive object={m} />;
};
const Bunga: React.FC = () => {
  const g = useMemo(() => { const g = new THREE.PlaneGeometry(1, 1, 130, 14).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getZ(i), x = p.getX(i) * 2.45; p.setY(i, 0.12 + 0.13 * Math.cos(v * Math.PI) + fbm(x * 3, v * 2, 8) * 0.12); } g.computeVertexNormals(); return g; }, []);
  const titik = useMemo(() => [-6, -3, 3, 6].flatMap((a) => Array.from({ length: 9 }, (_, i) => [a + (i - 4) * 0.27, 0.16, -4.4 + (acak(i + a) - 0.5) * 0.25, 0.52 + acak(i * 3 + a) * 0.28])), []);
  return <>{[-6, -3, 3, 6].map((x) => <group key={x}><mesh geometry={g} position={[x, 0, -4.4]} scale={[2.45, 1, 0.62]} receiveShadow><meshStandardMaterial color="#6b4a34" roughness={0.95} /></mesh>{[[0, 0.36, 2.6, 0.1], [0, -0.36, 2.6, 0.1]].map(([, z, l, d], i) => <Kotak key={i} p={[x, 0.1, -4.4 + z]} u={[l, 0.24, d]} w={i ? "#d8cbb2" : "#e4d8bf"} />)}{[-1.27, 1.27].map((q) => <Kotak key={q} p={[x + q, 0.1, -4.4]} u={[0.1, 0.24, 0.72]} w="#dccfb6" />)}</group>)}<Semak titik={titik} warna={["#6fa04a", "#86b04e", "#5d9150"]} bunga /></>;
};
/** Bendera merah putih: kain bergelombang dari rumus, menembuskan sedikit cahaya. */
const Bendera: React.FC<{ pos: V3 }> = ({ pos }) => {
  const f = useCurrentFrame() / 30, g = useMemo(() => new THREE.PlaneGeometry(1.5, 1, 40, 16), []), t = useMemo(() => kanvas(64, 64, (c) => { c.fillStyle = "#e0322d"; c.fillRect(0, 0, 64, 32); c.fillStyle = "#fff9ef"; c.fillRect(0, 32, 64, 32); }), []);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = ((i % 41) / 40), v = Math.floor(i / 41) / 16; p.setXYZ(i, u * 1.42, 0.5 - v - u * u * 0.16 + 0.03 * Math.sin(u * 7 - f * 5), 0.17 * u * Math.sin(u * 8.5 - f * 5 + v)); } p.needsUpdate = true; g.computeVertexNormals();
  return <group position={pos}><mesh position={[0, 2.7, 0]} castShadow><cylinderGeometry args={[0.035, 0.055, 5.6, 12]} /><meshStandardMaterial color="#e8e6e0" metalness={0.55} roughness={0.3} /></mesh><mesh position={[0, 5.55, 0]}><sphereGeometry args={[0.08, 16, 12]} /><meshStandardMaterial color="#f0c04a" metalness={0.7} roughness={0.25} /></mesh>{[0, 1, 2].map((i) => <Kotak key={i} p={[0, 0.08 + i * 0.13, 0]} u={[1.5 - i * 0.42, 0.14, 1.5 - i * 0.42]} w={i % 2 ? "#e9dec6" : "#c9503f"} />)}
    <mesh geometry={g} position={[0.04, 4.85, 0]} castShadow><meshStandardMaterial map={t} emissiveMap={t} emissive="#ffffff" emissiveIntensity={0.16} side={THREE.DoubleSide} roughness={0.85} /></mesh></group>;
};
/** Berkas cahaya sore yang turun searah matahari, lewat sela tajuk. */
const Berkas: React.FC = () => {
  const k = useCahaya(), t = useMemo(() => kanvas(128, 256, (c) => { const a = c.createImageData(128, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) { const u = x / 127, v = y / 255, e = Math.sin(Math.PI * u) ** 1.6 * (0.55 + 0.45 * derau(u * 9, 1)) * halus(0, 0.25, v) * halus(1, 0.45, v); a.data.set([255, 255, 255, e * 255], (y * 128 + x) * 4); } c.putImageData(a, 0, 0); }), []), a = k.utama.arah, sudut = Math.atan2(a[0], a[1]);
  return <>{[[-2.9, -2.6, 1.0, 0.30], [-1.5, -3.2, 0.7, 0.24], [0.3, -3.6, 1.2, 0.2], [2.3, -3.9, 0.8, 0.16]].map(([x, z, l, o], i) => <mesh key={i} position={[x, 2.7, z]} rotation={[0, 0, -sudut]} renderOrder={4}><planeGeometry args={[l, 7.5]} /><meshBasicMaterial map={t} color="#ffd89a" transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></mesh>)}</>;
};
/** Butiran: percikan langkah, tetes dari talang, dan debu cahaya; semua dari seed dan nomor frame. */
const Butiran: React.FC<{ kaki: V3; /** Detik sesudah mendarat; tanpa ini percikannya beku (gambar diam). */ tp?: number }> = ({ kaki, tp }) => {
  const f = useCurrentFrame() / 30, N = 110, T = 70, D = 130;
  const [air, debu] = useMemo(() => [new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: "#dfeaf2", roughness: 0.05, metalness: 0.1, emissive: "#8fa3b5", emissiveIntensity: 0.25 }), N + T), new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: "#fff0c4", transparent: true, opacity: 0.55, fog: false }), D)], []);
  useLayoutEffect(() => { const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) { if (tp !== undefined || i >= 54) { const a = acak(i * 3 + 2) * 6.283, v = 0.35 + acak(i * 5) * 1.5, vy = 1.4 + acak(i * 11) ** 1.5 * 2.9, u = tp ?? -1, y = vy * u - 4.9 * u * u, r = u <= 0 || y < 0 ? 0 : 0.006 + acak(i * 13) ** 2 * 0.016; o.position.set(kaki[0] + Math.cos(a) * (0.1 + v * u), Math.max(0, y), kaki[2] + Math.sin(a) * (0.08 + v * u * 0.7)); o.rotation.set(0, 0, -Math.cos(a) * 0.5); o.scale.set(r, r * 1.7, r); o.updateMatrix(); air.setMatrixAt(i, o.matrix); continue; } const a = acak(i * 3 + 2) * 6.283, v = 0.5 + acak(i * 5) * 1.1, u = 0.1 + acak(i * 7) * 0.14, vy = 1.3 + acak(i * 11) * 1.5, y = vy * u - 4.9 * u * u; o.position.set(kaki[0] + Math.cos(a) * v * u * 1.5, Math.max(0.01, y), kaki[2] + Math.sin(a) * v * u); o.rotation.set(0, 0, -Math.cos(a) * 0.5); const r = 0.003 + acak(i * 13) ** 2 * 0.009; o.scale.set(r, r * 1.9, r); o.updateMatrix(); air.setMatrixAt(i, o.matrix); }
    for (let i = 0; i < T; i++) { const p = (acak(i * 17) + f * 1.1) % 1; o.position.set((acak(i * 19) - 0.5) * 16, 3.1 - 3.1 * p * p, -4.3 + acak(i * 23) * 0.06); o.rotation.set(0, 0, 0); o.scale.set(0.008, 0.02 + 0.06 * p, 0.008); o.updateMatrix(); air.setMatrixAt(N + i, o.matrix); }
    for (let i = 0; i < D; i++) { o.position.set((acak(i * 29) - 0.5) * 9 + Math.sin(f * 0.4 + i) * 0.1, 0.3 + acak(i * 31) * 3.3, -3.5 + acak(i * 37) * 6); o.scale.setScalar(0.004 + acak(i * 41) ** 3 * 0.011); o.updateMatrix(); debu.setMatrixAt(i, o.matrix); }
    air.instanceMatrix.needsUpdate = debu.instanceMatrix.needsUpdate = true; });
  return <><primitive object={air} frustumCulled={false} /><primitive object={debu} frustumCulled={false} /></>;
};
/** Daun gugur: di paving dan mengambang di genangan. */
const DaunGugur: React.FC = () => {
  const m = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, -1); s.quadraticCurveTo(0.55, 0, 0, 1); s.quadraticCurveTo(-0.55, 0, 0, -1); const n = 150, q = new THREE.InstancedMesh(new THREE.ShapeGeometry(s, 6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), n), o = new THREE.Object3D(), w = new THREE.Color(), r = ["#c88a2e", "#a65e26", "#8c9a3c", "#d9a441", "#7a4a26"]; for (let i = 0; i < n; i++) { const x = -5.2 + acak(i * 3) ** 1.5 * 9.5, z = -3.6 + acak(i * 5) * 9; o.position.set(x, Math.max(0.004, tinggi(x, z)) + 0.008, z); o.rotation.set((acak(i * 7) - 0.5) * 0.25, acak(i * 11) * 6.28, (acak(i * 13) - 0.5) * 0.25); o.scale.setScalar(0.035 + acak(i * 17) * 0.035); o.updateMatrix(); q.setMatrixAt(i, o.matrix); q.setColorAt(i, w.set(r[i % 5])); } q.castShadow = q.receiveShadow = true; q.frustumCulled = false; return q; }, []);
  return <primitive object={m} />;
};
const Kamera: React.FC = () => { const k = useThree((x) => x.camera) as THREE.PerspectiveCamera; k.position.set(...MATA); k.fov = FOV; k.lookAt(...KE); k.updateProjectionMatrix(); k.updateMatrixWorld(); return null; };
const Pantul: React.FC = () => <PantulanLangit k={useCahaya()} kuat={0.62} />;
const Lukis: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance); useLayoutEffect(() => { advance(f); selesai(f); }); return null; };
/** HP yang dipakai merekam, dan buku yang dipeluk. */
export const hp = (k: Kuas, p: Pose) => { const [x, y] = p.tangan[1]; k.pipa("#1d2230", 0.1, [x - 0.02, y + 0.01], [x + 0.0, y + 0.16]); k.pipa("#7fc4e8", 0.055, [x - 0.018, y + 0.03], [x - 0.002, y + 0.14]); };
export const buku = (k: Kuas) => { k.pipa("#c9503f", 0.16, [-0.07, 0.8], [0.07, 0.8]); k.pipa("#fff3d8", 0.03, [-0.05, 0.83], [0.05, 0.83]); };
const KAKI: V3 = [-0.3, 0, 1.75];
export const Dunia: React.FC<{ kaki?: V3; tp?: number; cincin?: [number, number, number][] }> = ({ kaki = [KAKI[0] + 0.24, 0, KAKI[2] + 0.02], tp, cincin = [[KAKI[0] + 0.24, KAKI[2] + 0.05, 0.3], [1.25, 3.1, 0.16], [-1.2, 2.9, 0.1]] }) => {
  const [tanah, air] = useMemo(() => [petak(false), petak(true)], []), pagar = useMemo(() => Array.from({ length: 34 }, (_, i) => [-9 + i * 0.55 + acak(i) * 0.2, 0, -14 - acak(i * 3) * 1.5, 3.4 + acak(i * 5) * 2.6]), []);
  return <><Tanah g={tanah} /><Genangan bentuk={air} cincin={cincin} /><Gedung /><Bunga /><Semak titik={pagar} warna={["#4f8044", "#5f9048", "#457448"]} />
    <Mangga pos={[-4.7, 0, -1.9]} s={0.82} benih={4} warna="#7fa63f" /><Kotak p={[-4.7, 0.16, -1.9]} u={[1.5, 0.34, 1.5]} w="#e4d8bf" /><BayanganSentuh pos={[-4.7, 0.03, -1.9]} uk={[2.3, 2.3]} kuat={0.6} /><group position={[3.55, 0, -3.3]} scale={0.7}><Bendera pos={[0, 0, 0]} /></group>
    <Kabel a={[-9, 5.4, -4]} b={[9, 5.9, -5.5]} turun={0.5} /><DaunGugur /><Berkas /><Butiran kaki={kaki} tp={tp} /></>;
};
export const ContohSekolah: React.FC = () => {
  const { width, height } = useVideoConfig(), selesai = useTungguDunia(), [h] = useState(() => delayRender("huruf")), [siap, setSiap] = useState(false);
  useLayoutEffect(() => { huruf().then(() => { setSiap(true); continueRender(h); }); }, [h]);
  if (!siap) return null;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: FOV, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Pencahayaan jam={16.3} nyata luas={9.5} pusat={[0, 0, -1]} hadap={-0.9}><Ktx.Provider value={KTX}>
        <Kamera /><Dunia />
        <O s="bayu" x={-1.85} z={-1.1} o={{ kepala: [0.5, 0], mata: [0.85, 0], senyum: -0.12, alis: 0.1, tangan: [[-0.17, 0.8], [0.17, 0.82]], kaki: [[-0.09, 0], [0.09, 0]] }} gambar={buku} />
        <O s="mira" x={-2.1} z={1.0} o={{ kepala: [0.45, 0.05], mata: [0.8, 0], alis: 1, mulut: 0.85, senyum: 0.8, tangan: [[-0.45, 0.96], [0.5, 1.12]], jari: ["buka", "genggam"], kaki: [[-0.13, 0], [0.14, 0.03]] }} gambar={hp} />
        <O s="danu" x={2.95} z={0.1} o={{ kepala: [-0.35, 0.1], mata: [-0.75, 0], alis: 0.5, alisMiring: -0.3, senyum: 0, tangan: [[-0.24, 0.62], [0.225, 1.36]], jari: ["rapat", "rapat"], kaki: [[-0.06, 0], [0.06, 0]] }} />
        <O s="kepsek" x={1.55} z={0.95} o={{ condong: -0.09, kepala: [-0.5, -0.25], mata: [-0.8, 0], alis: 1, alisMiring: 0.4, senyum: 1, mulut: 0.4, tangan: [[-0.11, 0.8], [-0.03, 0.8]], jari: ["rapat", "rapat"], kaki: [[-0.1, 0], [0.1, 0]] }} />
        <O s="arfiy" x={KAKI[0]} z={KAKI[2]} o={{ condong: 0.05, kepala: [0.28, 0], mata: [0.75, 0.1], alis: 0.7, alisMiring: 0.5, senyum: -0.1, mulut: 0.35, keringat: 0.8, kaki: [[-0.27, 0.05], [0.24, 0]], tangan: [[-0.5, 1.0], [0.53, 1.1]], jari: ["buka", "buka"] }} />
        <Pantul /><Olah fokus={4.9} kabur={3.2} ao={0.75} pendar={0.34} warnaKuat={1.08} rinci={1} /><Lukis selesai={selesai} />
      </Ktx.Provider></Pencahayaan>
    </ThreeCanvas>
  </AbsoluteFill>;
};
