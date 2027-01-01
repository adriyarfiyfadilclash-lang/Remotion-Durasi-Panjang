// Jalan raya Jakarta film "kosong": enam lajur, halte, papan iklan ARFIY WORLD, gedung kaca, jalan layang, dan tugu di kejauhan. Jalan memanjang ke -z.
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { useCahaya, warna as keWarna } from "../../LightingSystem";
import { acak, kanvas, V3 } from "../kampung/bahan";
import { Bayang, Pohon, useLukis } from "../lukisan";
import { tulisan } from "../PantaiDunia";

const REBAH: V3 = [-Math.PI / 2, 0, 0];
/** Muka gedung: pita jendela yang memantulkan langit, tiap jendela sedikit berbeda. */
const muka = (benih: number, dinding: string, kaca: [string, string], lajur: number, lantai: number, sirip: boolean) => { const t = kanvas(512, 1024, (c) => {
  c.fillStyle = dinding; c.fillRect(0, 0, 512, 1024); const w = 512 / lajur, h = 1024 / lantai;
  for (let j = 0; j < lantai; j++) for (let i = 0; i < lajur; i++) { const a = acak(i * 7 + j * 31 + benih), g = c.createLinearGradient(0, j * h, 0, (j + 1) * h); g.addColorStop(0, kaca[0]); g.addColorStop(1, kaca[1]); c.fillStyle = g; const s = sirip ? 0.1 : 0.17; c.fillRect(i * w + w * s, j * h + h * 0.14, w * (1 - 2 * s), h * 0.66); c.globalAlpha = a * 0.28; c.fillStyle = a > 0.5 ? "#fff6dc" : "#14202c"; c.fillRect(i * w + w * s, j * h + h * 0.14, w * (1 - 2 * s), h * 0.66); c.globalAlpha = 1; if (a > 0.9) { c.fillStyle = "#e9dcc0"; c.fillRect(i * w + w * s, j * h + h * 0.14, w * (1 - 2 * s), h * 0.3); } c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(i * w, j * h + h * 0.8, w, h * 0.05); }
  }); t.anisotropy = 4; return t; };
export type G = { x: number; z: number; l: number; d: number; t: number; b: number; dinding: string; kaca: [string, string]; sirip?: boolean; puncak?: "antena" | "miring" | "tangki" };
export const Gedung: React.FC<{ g: G }> = ({ g }) => {
  const m = useMemo(() => { const k = muka(g.b, g.dinding, g.kaca, Math.max(4, Math.round(g.l / 1.9)), Math.max(5, Math.round(g.t / 2.7)), !!g.sirip), depan = new THREE.MeshStandardMaterial({ map: k, roughness: 0.42, metalness: 0.08 }), atas = new THREE.MeshStandardMaterial({ color: g.dinding, roughness: 0.95 }); return [depan, depan, atas, atas, depan, depan]; }, [g]);
  const polos = m[2];
  return <group position={[g.x, 0, g.z]}><mesh position={[0, g.t / 2, 0]} material={m} castShadow receiveShadow><boxGeometry args={[g.l, g.t, g.d]} /></mesh><mesh position={[0, 2, 0]} material={polos} castShadow receiveShadow><boxGeometry args={[g.l + 1.4, 4, g.d + 1.4]} /></mesh><mesh position={[0, 1.6, g.d / 2 + 0.72]}><planeGeometry args={[g.l * 0.86, 2.4]} /><meshStandardMaterial color="#3a5260" roughness={0.25} /></mesh>
    <mesh position={[0, g.t + 0.5, 0]} material={polos} castShadow><boxGeometry args={[g.l * 0.72, 1.4, g.d * 0.72]} /></mesh>
    {g.puncak === "antena" && <mesh position={[0, g.t + 5, 0]} castShadow><cylinderGeometry args={[0.06, 0.28, 9, 8]} /><meshStandardMaterial color="#c8503c" roughness={0.7} /></mesh>}
    {g.puncak === "miring" && <mesh position={[0, g.t + 2.4, 0]} rotation={[0, Math.PI / 4, 0]} material={polos} castShadow><coneGeometry args={[g.l * 0.62, 6, 4]} /></mesh>}
    {g.puncak === "tangki" && [-1, 1].map((q) => <mesh key={q} position={[q * g.l * 0.18, g.t + 2, 0]} castShadow><cylinderGeometry args={[0.9, 0.9, 2, 16]} /><meshStandardMaterial color="#e08a3c" roughness={0.7} /></mesh>)}</group>;
};
const B1: [string, string] = ["#8fb8c8", "#5b8799"], B2: [string, string] = ["#a9cbd2", "#6d98a4"], B3: [string, string] = ["#7f9fb5", "#486a82"];
export const GEDUNG: G[] = [
  { x: -20, z: -14, l: 11, d: 12, t: 15, b: 1, dinding: "#e8d9bd", kaca: B1, puncak: "tangki" }, { x: -22, z: -33, l: 13, d: 13, t: 34, b: 2, dinding: "#c9dadc", kaca: B2, sirip: true, puncak: "antena" }, { x: -20, z: -52, l: 11, d: 12, t: 24, b: 3, dinding: "#d9a482", kaca: B3 }, { x: -24, z: -74, l: 14, d: 14, t: 48, b: 4, dinding: "#dfe5e2", kaca: B1, sirip: true, puncak: "miring" }, { x: -21, z: -98, l: 12, d: 12, t: 30, b: 5, dinding: "#cbb79a", kaca: B2 },
  { x: 22, z: -19, l: 13, d: 13, t: 26, b: 6, dinding: "#d4e0e0", kaca: B3, sirip: true }, { x: 20, z: -38, l: 11, d: 12, t: 18, b: 7, dinding: "#e6c49c", kaca: B1, puncak: "tangki" }, { x: 24, z: -58, l: 14, d: 14, t: 42, b: 8, dinding: "#b9cfd6", kaca: B2, sirip: true, puncak: "antena" }, { x: 21, z: -82, l: 12, d: 12, t: 33, b: 9, dinding: "#dccbb0", kaca: B3, puncak: "miring" }, { x: 22, z: -106, l: 13, d: 12, t: 25, b: 10, dinding: "#cad6d2", kaca: B1 },
  { x: -42, z: -44, l: 15, d: 14, t: 40, b: 11, dinding: "#cfd8d2", kaca: B3 }, { x: 43, z: -40, l: 15, d: 14, t: 37, b: 12, dinding: "#d8c6a8", kaca: B2 }, { x: -46, z: -90, l: 18, d: 14, t: 58, b: 13, dinding: "#c6d3d6", kaca: B1, sirip: true }, { x: 48, z: -88, l: 18, d: 14, t: 54, b: 14, dinding: "#cdd8d8", kaca: B3, sirip: true },
];
/** Tugu dengan nyala emas di ujung jalan. */
const Tugu: React.FC<{ pos: V3 }> = ({ pos }) => <group position={pos}><mesh position={[0, 26, 0]} castShadow><cylinderGeometry args={[0.9, 2.3, 46, 4]} /><meshStandardMaterial color="#f2ead8" roughness={0.8} /></mesh><mesh position={[0, 5.4, 0]}><cylinderGeometry args={[11, 5, 4.6, 4]} /><meshStandardMaterial color="#e9dfca" roughness={0.9} /></mesh><mesh position={[0, 49.4, 0]}><cylinderGeometry args={[2.3, 1.5, 1, 4]} /><meshStandardMaterial color="#d9cfba" /></mesh><mesh position={[0, 52.2, 0]} scale={[1.3, 2.3, 1.3]}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color="#f0b93c" roughness={0.35} metalness={0.5} emissive="#7a4c0c" /></mesh></group>;
const LampuJalan: React.FC<{ x: number; z: number }> = ({ x, z }) => { const d = x < 0 ? 1 : -1, m = <meshStandardMaterial color="#5d6a6e" roughness={0.6} />; return <group position={[x, 0, z]}><mesh position={[0, 3.6, 0]} castShadow><cylinderGeometry args={[0.06, 0.1, 7.2, 10]} />{m}</mesh><mesh position={[d * 0.9, 7.2, 0]} rotation={[0, 0, Math.PI / 2 - d * 0.12]} castShadow><cylinderGeometry args={[0.045, 0.045, 1.9, 8]} />{m}</mesh><mesh position={[d * 1.8, 7.25, 0]}><boxGeometry args={[0.7, 0.12, 0.26]} /><meshStandardMaterial color="#f4ecd2" /></mesh></group>; };
export const LampuMerah: React.FC<{ pos: V3; nyala?: "merah" | "hijau" | "mati" }> = ({ pos, nyala = "merah" }) => <group position={pos}><mesh position={[0, 1.7, 0]} castShadow><cylinderGeometry args={[0.055, 0.075, 3.4, 10]} /><meshStandardMaterial color="#4d5558" roughness={0.6} /></mesh><mesh position={[0, 3.5, 0]} castShadow><boxGeometry args={[0.44, 1.2, 0.3]} /><meshStandardMaterial color="#2b2e30" roughness={0.7} /></mesh>{([["merah", "#ff4a36"], ["kuning", "#ffc23a"], ["hijau", "#45d67a"]] as [string, string][]).map(([n, w], i) => <mesh key={n} position={[0, 3.87 - i * 0.37, 0.16]}><circleGeometry args={[0.135, 24]} /><meshBasicMaterial color={nyala === n ? w : new THREE.Color(w).multiplyScalar(0.16)} toneMapped={false} /></mesh>)}</group>;
/** Papan iklan raksasa; di film pertama kali menyala saat Arfiy memperkenalkan channel. */
export const PapanIklan: React.FC<{ pos: V3; arah?: number; nyala?: number }> = ({ pos, arah = 0, nyala = 1 }) => {
  const t = useMemo(() => tulisan(1024, 512, "#c9503f", (c) => { const g = c.createRadialGradient(512, 240, 40, 512, 240, 620); g.addColorStop(0, "#f2784f"); g.addColorStop(1, "#b23e30"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); c.fillStyle = "rgba(255,225,74,.22)"; for (let i = 0; i < 18; i++) { c.save(); c.translate(512, 256); c.rotate((i / 18) * 6.283); c.fillRect(0, -16, 900, 32); c.restore(); } c.strokeStyle = "#ffe14a"; c.lineWidth = 16; c.strokeRect(22, 22, 980, 468); c.lineJoin = "round"; c.font = "210px Lilita"; c.lineWidth = 34; c.strokeStyle = "#17110f"; c.strokeText("ARFIY", 512, 170); c.fillStyle = "#fffaf0"; c.fillText("ARFIY", 512, 170); c.strokeText("WORLD", 512, 360); c.fillStyle = "#ffe14a"; c.fillText("WORLD", 512, 360); }), []);
  return <group position={pos} rotation={[0, arah, 0]}>{[-2.6, 2.6].map((x) => <mesh key={x} position={[x, 2.9, -0.2]} castShadow><cylinderGeometry args={[0.13, 0.16, 5.8, 12]} /><meshStandardMaterial color="#59656a" roughness={0.6} /></mesh>)}<mesh position={[0, 7.3, -0.12]} castShadow receiveShadow><boxGeometry args={[9, 4.7, 0.3]} /><meshStandardMaterial color="#2b2e30" roughness={0.7} /></mesh><mesh position={[0, 7.3, 0.05]}><planeGeometry args={[8.7, 4.35]} /><meshStandardMaterial map={t} emissiveMap={t} emissive="#ffffff" emissiveIntensity={0.42 * nyala} color={new THREE.Color("#1c2126").lerp(new THREE.Color("#fff"), nyala)} roughness={0.5} /></mesh></group>;
};
/** Halte kaca: nanti tempat Arfiy berlindung dari harimau. */
export const Halte: React.FC<{ pos: V3; arah?: number }> = ({ pos, arah = 0 }) => {
  const nama = useMemo(() => tulisan(1024, 128, "#1f6f8c", (c) => { c.font = "84px Lilita"; c.fillStyle = "#fff"; c.fillText("HALTE KOSONG", 512, 68); }), []), besi = <meshStandardMaterial color="#45545c" roughness={0.55} />, kaca = <meshStandardMaterial color="#bfe3ea" transparent opacity={0.3} roughness={0.1} />;
  return <group position={pos} rotation={[0, arah, 0]}><mesh position={[0, 0.1, 0]} receiveShadow castShadow><boxGeometry args={[6.4, 0.2, 2.4]} /><meshStandardMaterial color="#b9b2a6" roughness={0.95} /></mesh>{[-3, -1, 1, 3].flatMap((x) => [-1, 1].map((z) => <mesh key={`${x}${z}`} position={[x, 1.5, z]} castShadow><boxGeometry args={[0.1, 2.7, 0.1]} />{besi}</mesh>))}<mesh position={[0, 2.95, 0]} castShadow receiveShadow><boxGeometry args={[6.9, 0.18, 2.9]} /><meshStandardMaterial color="#1f6f8c" roughness={0.6} /></mesh><mesh position={[0, 2.66, 1.1]}><planeGeometry args={[4.6, 0.5]} /><meshStandardMaterial map={nama} roughness={0.7} /></mesh><mesh position={[0, 1.4, -1]}><boxGeometry args={[6, 2.3, 0.03]} />{kaca}</mesh>{[-3, 3].map((x) => <mesh key={x} position={[x, 1.4, 0]}><boxGeometry args={[0.03, 2.3, 2]} />{kaca}</mesh>)}<mesh position={[0, 0.62, -0.5]} castShadow><boxGeometry args={[4.4, 0.09, 0.5]} /><meshStandardMaterial color="#e0a24a" roughness={0.7} /></mesh>{[-1.8, 1.8].map((x) => <mesh key={x} position={[x, 0.4, -0.5]}><boxGeometry args={[0.1, 0.42, 0.4]} />{besi}</mesh>)}</group>;
};
/** Daun kering dan plastik yang menggelinding di jalan. */
const Serpih: React.FC = () => { const t = useCurrentFrame() / 15; return <>{Array.from({ length: 34 }, (_, i) => { const x = ((acak(i * 3) * 22 + t * (0.3 + acak(i) * 0.5)) % 22) - 11, z = 1.5 - acak(i * 7) * 32; return <mesh key={i} position={[x, 0.03 + 0.05 * Math.abs(Math.sin(t * 3 + i)), z]} rotation={[-1.4 + 0.3 * Math.sin(t * 4 + i), 0, acak(i * 5) * 6 + t]} scale={0.7 + acak(i * 11) * 0.8} castShadow><circleGeometry args={[0.11, 5]} /><meshStandardMaterial color={["#c98a3c", "#a8622c", "#d9b45a", "#f4f1e6"][i % 4]} side={THREE.DoubleSide} roughness={0.9} /></mesh>; })}</>; };

export const KotaDunia: React.FC<{ iklan?: number; lampu?: "merah" | "hijau" | "mati"; kabut?: [number, number] }> = ({ iklan = 1, lampu = "merah", kabut = [45, 210] }) => {
  const k = useCahaya(), aspal = useLukis("#6c6f78", ["#5b5e67", "#7e818a", "#64676f"], 81, { ulang: [7, 40], bintik: 2600 }), paving = useLukis("#c9b99c", ["#b3a184", "#dccdb2"], 82, { ulang: [3, 60], bintik: 700, garis: (c) => { c.strokeStyle = "rgba(90,70,50,.35)"; c.lineWidth = 5; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(0, i * 128); c.lineTo(512, i * 128); c.stroke(); c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, 512); c.stroke(); } } }), tanah = useLukis("#9fae7a", ["#8a9a66", "#b4bf8e"], 83, { ulang: [30, 30] });
  const putih = <meshStandardMaterial color="#f6f1e2" roughness={0.9} transparent opacity={0.92} />, kuning = <meshStandardMaterial color="#f0c04a" roughness={0.9} />;
  const beton = <meshStandardMaterial color="#c4bdb0" roughness={0.95} />;
  return <>
    <mesh rotation={REBAH} position={[0, -0.05, -80]} material={tanah} receiveShadow><planeGeometry args={[320, 320]} /></mesh>
    <mesh rotation={REBAH} position={[0, 0, -70]} material={aspal} receiveShadow><planeGeometry args={[20, 190]} /></mesh>
    {[-1, 1].map((d) => <React.Fragment key={d}><mesh position={[d * 12.4, 0.09, -70]} material={paving} receiveShadow castShadow><boxGeometry args={[4.8, 0.18, 190]} /></mesh>{Array.from({ length: 48 }, (_, i) => <mesh key={i} position={[d * 10.05, 0.1, 20 - i * 2]} receiveShadow><boxGeometry args={[0.18, 0.22, 1.98]} /><meshStandardMaterial color={i % 2 ? "#2f3136" : "#f4efe2"} roughness={0.85} /></mesh>)}<mesh rotation={REBAH} position={[d * 9.5, 0.012, -70]}><planeGeometry args={[0.12, 190]} />{putih}</mesh></React.Fragment>)}
    {[-0.16, 0.16].map((x) => <mesh key={x} rotation={REBAH} position={[x, 0.012, -70]}><planeGeometry args={[0.11, 190]} />{kuning}</mesh>)}
    {[-6.4, -3.2, 3.2, 6.4].map((x) => Array.from({ length: 30 }, (_, i) => { const z = 18 - i * 4.4; return z > -8.6 && z < -3 ? null : <mesh key={`${x}-${i}`} rotation={REBAH} position={[x, 0.011, z]}><planeGeometry args={[0.13, 2.1]} />{putih}</mesh>; }))}
    {/* Zebra cross dan garis henti */}
    {Array.from({ length: 16 }, (_, i) => <mesh key={i} rotation={REBAH} position={[-9 + i * 1.2, 0.014, -6]} receiveShadow><planeGeometry args={[0.66, 3.2]} />{putih}</mesh>)}
    <mesh rotation={REBAH} position={[-4.9, 0.013, -3.3]}><planeGeometry args={[9, 0.3]} />{putih}</mesh>
    <LampuMerah pos={[-10.7, 0.18, -3.9]} nyala={lampu} /><LampuMerah pos={[10.7, 0.18, -8]} nyala={lampu} />
    <Halte pos={[12.5, 0.18, -13.5]} arah={-0.42} />
    <PapanIklan pos={[-12.6, 0.18, -16]} arah={0.28} nyala={iklan} />
    {GEDUNG.map((g) => <Gedung key={g.b} g={g} />)}
    {/* Jalan layang */}
    <group position={[0, 0, -66]}><mesh position={[0, 8.6, 0]} castShadow receiveShadow><boxGeometry args={[150, 1.1, 7]} />{beton}</mesh><mesh position={[0, 9.5, 3.4]} castShadow><boxGeometry args={[150, 0.8, 0.25]} /><meshStandardMaterial color="#dcd5c6" roughness={0.9} /></mesh>{[-32, -11.6, 11.6, 32].map((x) => <mesh key={x} position={[x, 4, 0]} castShadow><cylinderGeometry args={[0.9, 0.9, 8.2, 18]} />{beton}</mesh>)}</group>
    <Tugu pos={[0, 0, -165]} />
    {[-1, 1].flatMap((d) => [3, -22, -29, -40, -50, -60].map((z, i) => <React.Fragment key={`${d}${z}`}><Pohon pos={[d * (13.2 + (i % 2) * 0.5), 0.15, z - (d > 0 ? 2.5 : 0)]} s={1.5 + acak(i * 3 + d) * 0.4} benih={i * 5 + d + 60} /><Bayang x={d * 13} z={z} l={5} d={3.4} k={0.35} y={0.2} /></React.Fragment>))}
    {[-1, 1].flatMap((d) => [-9.5, -25, -41, -57].filter((z) => d > 0 || z < -10).map((z) => <LampuJalan key={`${d}${z}`} x={d * 10.6} z={z} />))}
    <Serpih />
    <fog attach="fog" args={["#fff", ...kabut]} color={keWarna(k.ufuk)} />
  </>;
};
