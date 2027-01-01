// Lapangan bola kampung: rumput, gawang bambu, pohon tunggal, kebun kelapa, gunung, dan awan badai di kejauhan. Gawang di -z, penonton di sisi.
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { useCahaya, warna as keWarna } from "../LightingSystem";
import { acak, V3 } from "./kampung/bahan";
import { Kelapa, Pisang } from "./kampung/tanaman";
import { Bayang, Pohon, RumahLukis, RumputTepi, useLukis } from "./lukisan";
import { Papan, useKayu } from "./PantaiDunia";

const Gunung: React.FC<{ pos: V3; r: number; h: number; benih: number; warna: [string, string] }> = ({ pos, r, h, benih, warna }) => {
  const g = useMemo(() => { const q = new THREE.PlaneGeometry(2, 2, 90, 60); q.rotateX(-Math.PI / 2); const p = q.attributes.position, w = new Float32Array(p.count * 3), A = new THREE.Color(warna[0]), B = new THREE.Color(warna[1]), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), d = Math.min(1, Math.hypot(x, z * 1.1)), lipat = Math.abs(Math.sin(a * 7 + benih + d * 2.4)) * 0.16 * d + Math.abs(Math.sin(a * 15 + benih * 3)) * 0.05 * d, y = Math.max(0, (1 - d) ** 1.35 * 1.06 - lipat * (1 - d) * 1.7); p.setXYZ(i, x * r, y * h, z * r * 0.6); c.copy(A).lerp(B, Math.min(1, y * 1.3 + lipat * 2.4)); w.set([c.r, c.g, c.b], i * 3); }
    q.setAttribute("color", new THREE.BufferAttribute(w, 3)); q.computeVertexNormals(); return q; }, [r, h, benih, warna]);
  return <mesh geometry={g} position={pos}><meshStandardMaterial vertexColors roughness={1} /></mesh>;
};
/** Awan cumulonimbus: puncak putih melebar, dasar gelap; `kilat` 0..1 menyalakannya dari dalam. */
export const AwanBadai: React.FC<{ pos: V3; s?: number; kilat?: number }> = ({ pos, s = 1, kilat = 0 }) => {
  const t = useCurrentFrame() / 30;
  const isi = useMemo(() => Array.from({ length: 210 }, (_, i) => { const q = acak(i * 3 + 1), y = q ** 0.9, l = y > 0.82 ? 1.35 : 0.95 - 0.45 * y + 0.2 * Math.sin(y * 9); return { p: [(acak(i * 7) - 0.5) * 2 * l * 13, y * 24, (acak(i * 11) - 0.5) * 8] as V3, r: 1.5 + acak(i * 13) * 2.7 * (1 - 0.3 * y), y }; }), []);
  const m = useMemo(() => new THREE.ShaderMaterial({ fog: false, toneMapped: false, uniforms: { kilat: { value: 0 } }, vertexShader: "varying vec3 n; varying float y; void main(){ n=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); w.xyz+=n*(.5*sin(w.x*1.7+w.y*.9)*sin(w.y*1.5+1.)+.28*sin(w.x*3.7+2.)*sin(w.y*3.3)); y=w.y; gl_Position=projectionMatrix*viewMatrix*w; }", fragmentShader: `varying vec3 n; varying float y; uniform float kilat; void main(){ float h=smoothstep(9.,${(26 * s).toFixed(1)},y); float c=dot(normalize(n),normalize(vec3(-.55,.75,.35)))*.5+.5; c=smoothstep(.25,.85,c); vec3 gelap=mix(vec3(.20,.24,.34),vec3(.50,.56,.68),h), terang=mix(vec3(.36,.41,.52),vec3(.98,.94,.88),h); vec3 w=mix(gelap,terang,c); w+=vec3(.9,.85,.5)*kilat*(1.-h)*.35; gl_FragColor=vec4(w,1.); }` }), [s]);
  m.uniforms.kilat.value = kilat;
  return <group position={[pos[0] + t * 0.08, pos[1], pos[2]]} scale={s}>{isi.map((o, i) => <mesh key={i} position={o.p} scale={[o.r * 1.25, o.r * (o.y > 0.82 ? 0.55 : 0.95), o.r]} material={m}><icosahedronGeometry args={[1, 4]} /></mesh>)}</group>;
};
export const Bola: React.FC<{ pos: V3; putar?: number }> = ({ pos, putar = 0 }) => {
  const g = useMemo(() => new THREE.IcosahedronGeometry(0.15, 5), []), titik = useMemo(() => { const p = new THREE.IcosahedronGeometry(1, 0).attributes.position, s = new Set<string>(), o: THREE.Vector3[] = []; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i).normalize(), k = v.toArray().map((q) => q.toFixed(2)).join(); if (!s.has(k)) { s.add(k); o.push(v); } } return o; }, []);
  return <><group position={pos} rotation={[putar, 0.4, putar * 0.3]}><mesh geometry={g} castShadow><meshStandardMaterial color="#fffaf0" roughness={0.55} /></mesh><mesh geometry={g} scale={1.09}><meshBasicMaterial color="#17110f" side={THREE.BackSide} /></mesh>
    {titik.map((v, i) => <mesh key={i} position={v.clone().multiplyScalar(0.1505)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v)}><circleGeometry args={[0.055, 5]} /><meshStandardMaterial color="#221c22" roughness={0.6} side={THREE.DoubleSide} /></mesh>)}</group><Bayang x={pos[0]} z={pos[2]} l={0.5} d={0.34} k={0.7} y={0.02} /></>;
};
const Gawang: React.FC<{ z: number }> = ({ z }) => {
  const t = useCurrentFrame() / 30, bambu = useKayu("#d8c07a", "#8a7434", 9), L = 2.75, T = 2.15;
  const jala = useMemo(() => { const p: number[] = [], q = (x: number, v: number): V3 => { const u = v < 0.35 ? v / 0.35 : 1, w = v < 0.35 ? 0 : (v - 0.35) / 0.65, s = 1 - (x / L) ** 2; return [x, T - 0.05 - w * (T - 0.05), -0.9 * u - 0.45 * w - 0.12 * s * Math.sin(v * 3.1)]; };
    for (let i = 0; i <= 26; i++) for (let j = 0; j < 20; j++) { const x = -L + (i / 26) * 2 * L; p.push(...q(x, j / 20), ...q(x, (j + 1) / 20)); } for (let j = 0; j <= 20; j++) for (let i = 0; i < 26; i++) p.push(...q(-L + (i / 26) * 2 * L, j / 20), ...q(-L + ((i + 1) / 26) * 2 * L, j / 20));
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return g; }, []);
  return <group position={[0, 0, z]}>{[-L, L].map((x) => <mesh key={x} position={[x, T / 2, 0]} material={bambu} castShadow><cylinderGeometry args={[0.06, 0.075, T + 0.1, 12]} /></mesh>)}<mesh position={[0, T, 0]} rotation={[0, 0, Math.PI / 2]} material={bambu} castShadow><cylinderGeometry args={[0.06, 0.06, 2 * L + 0.5, 12]} /></mesh><lineSegments geometry={jala} position={[0, 0, 0.02 * Math.sin(t * 2)]}><lineBasicMaterial color="#f4f1e6" transparent opacity={0.8} /></lineSegments></group>;
};
/** Bendera segitiga warna-warni di tali. */
const Umbul: React.FC<{ a: V3; b: V3; n?: number }> = ({ a, b, n = 22 }) => { const t = useCurrentFrame() / 30; return <>{Array.from({ length: n }, (_, i) => { const q = (i + 0.5) / n, y = a[1] + (b[1] - a[1]) * q - 1.1 * 4 * q * (1 - q); return <mesh key={i} position={[a[0] + (b[0] - a[0]) * q, y, a[2] + (b[2] - a[2]) * q]} rotation={[0.3 * Math.sin(t * 5 + i), 0, Math.PI]}><coneGeometry args={[0.2, 0.42, 3, 1]} /><meshStandardMaterial color={["#d8402c", "#f2c53a", "#fff6e4", "#3f8f8a"][i % 4]} side={THREE.DoubleSide} roughness={0.8} /></mesh>; })}</>; };

export const LapanganDunia: React.FC<{ kilat?: number; badai?: V3 }> = ({ kilat = 0, badai = [46, 2, -120] }) => {
  const k = useCahaya(), kayu = useKayu("#b98d5c", "#5b3a18", 3);
  const rumput = useLukis("#78a044", ["#6a9139", "#8cb353", "#9abd5c"], 71, { ulang: [20, 20], bintik: 2600 }), tanah = useLukis("#b48f5c", ["#9a7646", "#c9a772"], 72, { ulang: [3, 3], bintik: 900 });
  const garis = <meshStandardMaterial color="#fbf6e6" roughness={0.9} transparent opacity={0.92} />, rebah: V3 = [-Math.PI / 2, 0, 0];
  const helai = useMemo(() => Array.from({ length: 420 }, (_, i): V3 => { const x = (acak(i * 3) - 0.5) * 44; return [x, 0, i % 3 ? -8.6 - acak(i * 7) * 5 : Math.abs(x) > 9 ? 4 - acak(i * 5) * 11 : -9 - acak(i * 5) * 3]; }), []);
  const W1 = useMemo((): [string, string] => ["#5d8a63", "#83ab8c"], []), W2 = useMemo((): [string, string] => ["#6f96a3", "#8fb2bf"], []);
  return <>
    <mesh rotation={rebah} position={[0, -0.02, 0]} material={rumput} receiveShadow><planeGeometry args={[220, 220]} /></mesh>
    {[-1, 0, 1, 2].map((i) => <mesh key={i} rotation={rebah} position={[0, 0.002, -6 + i * 4 + 1]} receiveShadow><planeGeometry args={[26, 2]} /><meshStandardMaterial color="#a4c865" transparent opacity={0.28} roughness={1} /></mesh>)}
    {/* Garis lapangan: gawang, kotak penalti, titik penalti */}
    <mesh rotation={rebah} position={[0, 0.008, -6.5]} receiveShadow><planeGeometry args={[26, 0.11]} />{garis}</mesh>
    {[-5.6, 5.6].map((x) => <mesh key={x} rotation={rebah} position={[x, 0.008, -2.6]} receiveShadow><planeGeometry args={[0.11, 7.8]} />{garis}</mesh>)}<mesh rotation={rebah} position={[0, 0.008, 1.3]} receiveShadow><planeGeometry args={[11.3, 0.11]} />{garis}</mesh>
    <mesh rotation={rebah} position={[0, 0.009, -6.1]} scale={[2.4, 0.75, 1]} material={tanah} receiveShadow><circleGeometry args={[1, 40]} /></mesh>
    <Gawang z={-6.5} />
    <Pohon pos={[-9.2, 0, -10.5]} s={2.5} benih={41} /><Bayang x={-9.2} z={-10.3} l={9} d={5} k={0.5} />
    {/* Bangku penonton dan warung */}
    {[7.6, 10.4].map((x) => <group key={x} position={[x, 0, -7.4]}><Papan pos={[0, 0.46, 0]} uk={[2.3, 0.07, 0.38]} m={kayu} />{[-0.9, 0.9].map((q) => <Papan key={q} pos={[q, 0.22, 0]} uk={[0.1, 0.44, 0.3]} m={kayu} />)}</group>)}
    <RumahLukis pos={[17, 0, -19]} arah={-0.3} cat="#e3bd7c" benih={23} /><RumahLukis pos={[-22, 0, -21]} arah={0.3} cat="#d59a7c" atap="#9a5238" benih={24} />
    {([[-15, -24, 10, 1], [-4.5, -26, 12, 2], [3, -23, 10.5, 3], [9.5, -27, 12.5, 4], [24, -25, 11, 5], [-28, -26, 12, 6]] as number[][]).map(([x, z, t, b]) => <Kelapa key={b} pos={[x, 0, z]} tinggi={t} benih={b} />)}
    <Pisang pos={[12.5, 0, -12]} s={1.3} benih={5} /><Pisang pos={[14, 0, -12.6]} s={1.1} benih={7} />
    {Array.from({ length: 46 }, (_, i) => { const x = -46 + i * 2.05, s = 1 + acak(i * 5) * 1.2; return <mesh key={i} position={[x, s * 0.35, -29 - acak(i * 3) * 4]} scale={[s * 1.7, s, s]} castShadow><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color={["#5f8a48", "#729a50", "#4f7a44"][i % 3]} roughness={1} flatShading /></mesh>; })}
    <Umbul a={[-7, 4.2, -9]} b={[6, 3.8, -8.6]} /><Umbul a={[6, 3.8, -8.6]} b={[16, 4.2, -9]} n={17} />{[6, 16].map((x) => <Papan key={x} pos={[x, 2, -8.6]} uk={[0.1, 4, 0.1]} m={kayu} />)}
    <Gunung pos={[-30, -1, -92]} r={46} h={27} benih={2} warna={W2} /><Gunung pos={[8, -1, -84]} r={34} h={15} benih={5} warna={W1} /><Gunung pos={[62, -1, -96]} r={40} h={19} benih={8} warna={W2} />
    <AwanBadai pos={badai} s={1.5} kilat={kilat} />
    <RumputTepi titik={helai} />
    <fog attach="fog" args={["#fff", 50, 210]} color={keWarna(k.ufuk)} />
  </>;
};
