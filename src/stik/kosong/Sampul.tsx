// Gambar sampul (thumbnail) film "kosong": jalan raya kosong saat matahari terbit, harimau tepat di belakang Arfiy.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../../LightingSystem";
import { kanvas } from "../kampung/bahan";
import { huruf } from "../KlipStik";
import { useTungguDunia } from "../tunggu";
import { Harimau } from "./Hewan";
import { KotaDunia } from "./KotaDunia";
import { K, Ktx, O, sikatGigi, V3 } from "./mesin";

const MATA: V3 = [0, 1.3, 6.3], KE: V3 = [0, 1.72, -3], FOV = 33;
const KTX: K = { g: 0, n: 30, f: 0, p: 0, t: () => 0, mata: MATA, dialog: [] };
const Kamera: React.FC = () => { const k = useThree((x) => x.camera) as THREE.PerspectiveCamera; k.position.set(...MATA); k.fov = FOV; k.lookAt(...KE); k.updateProjectionMatrix(); k.updateMatrixWorld(); return null; };
const Pantul: React.FC = () => <PantulanLangit k={useCahaya()} kuat={0.6} />;
const Lukis: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => { const advance = useThree((s) => s.advance); useLayoutEffect(() => { advance(0); selesai(0); }); return null; };
/** Matahari terbit di ujung jalan: cakram, lingkar cahaya, dan berkasnya. */
const Matahari: React.FC<{ pos: V3; uk: number }> = ({ pos, uk }) => {
  const t = useMemo(() => kanvas(1024, 1024, (c) => {
    c.clearRect(0, 0, 1024, 1024); const g = c.createRadialGradient(512, 512, 60, 512, 512, 512);
    g.addColorStop(0, "rgba(255,236,170,.95)"); g.addColorStop(0.16, "rgba(255,196,104,.62)"); g.addColorStop(0.45, "rgba(255,142,84,.24)"); g.addColorStop(1, "rgba(255,120,80,0)"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
    c.beginPath(); c.arc(512, 512, 92, 0, 7); c.fillStyle = "#fff6d2"; c.fill();
  }), []);
  return <mesh position={pos} renderOrder={5}><planeGeometry args={[uk, uk]} /><meshBasicMaterial map={t} transparent depthWrite={false} fog={false} toneMapped={false} /></mesh>;
};
const TULIS: React.CSSProperties = { position: "absolute", fontFamily: "Lilita", lineHeight: 0.9, paintOrder: "stroke fill", letterSpacing: 2, whiteSpace: "nowrap" };

export const SampulKosong: React.FC<{ tulisan?: boolean }> = ({ tulisan = true }) => {
  const { width, height } = useVideoConfig(), selesai = useTungguDunia(), [h] = useState(() => delayRender("huruf")), [siap, setSiap] = useState(false);
  useLayoutEffect(() => { huruf().then(() => { setSiap(true); continueRender(h); }); }, [h]);
  if (!siap) return null;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: FOV, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Pencahayaan jam={6.25} nyata luas={9} pusat={[0, 0, 0]}><Ktx.Provider value={KTX}>
        <Kamera /><KotaDunia iklan={0} lampu="mati" papan={false} kabut={[16, 150]} /><Matahari pos={[-5, 11.5, -95]} uk={88} />
        <group position={[1.3, 0, -0.1]} scale={1.58}><Harimau pos={[0, 0, 0]} arah={0} o={{ gaya: "duduk", lirik: [-0.95, -0.75], alis: -1.2, mulut: 0.75, buka: 0.82, ekor: 0.6 }} /></group>
        <O s="arfiyLusuh" x={-0.66} z={2.75} o={{ kepala: [0.12, 0.05], mata: [0.98, 0.25], senyum: -0.2, alis: 1.1, alisMiring: 0.5, keringat: 0.9, tangan: [[-0.36, 0.66], [0.4, 0.96]] }} gambar={sikatGigi(0, 1.15)} />
        <Pantul /><Olah fokus={7} kabur={5} ao={0.7} pendar={0.45} warnaKuat={1.12} rinci={1} />
        <Lukis selesai={selesai} /></Ktx.Provider></Pencahayaan>
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 80% at 50% 50%, rgba(20,10,40,0) 62%, rgba(20,10,40,.5) 100%), linear-gradient(180deg, rgba(120,40,110,.22) 0%, rgba(255,150,70,0) 45%)" }} />
    {tulisan && <div style={{ ...TULIS, left: 50, top: 66, fontSize: 204, transform: "rotate(-3deg)", transformOrigin: "left center", color: "#ffe14a", WebkitTextStroke: "38px #17110f", filter: "drop-shadow(0 12px 0 rgba(23,17,15,.55))" }}>SENDIRIAN?</div>}
  </AbsoluteFill>;
};
