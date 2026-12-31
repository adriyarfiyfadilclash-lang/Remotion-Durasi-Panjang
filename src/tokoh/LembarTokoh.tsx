// Lembar acuan tokoh 16:9 (docs/ATURAN-VIDEO.md 26.5): warna, siluet, dan tampak samping-belakang.
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { loadFont } from "@remotion/google-fonts/Poppins";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { keadaanCahaya } from "../LightingSystem/DayNightCycle";
import { TokohBaju } from "../tokoh3d/TokohBaju";
import type { Pose } from "../tokoh3d/Tokoh3D";
import { bahanTinta, suasanaTinta, V3 } from "../tokoh3d/tinta";
import { tinggi, Tokoh, TOKOH } from "./pemeran";

export const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });
type Tampak = "depan" | "samping" | "belakang";
export type Taruh = { t: Tokoh; x: number; tampak: Tampak };
const ARAH = { depan: 0.22, samping: 1.25, belakang: 2.85 };

const kayu = bahanTinta({ warna: "#7a4a2b" });
const Orang: React.FC<Taruh & { i: number }> = ({ t, x, tampak, i }) => {
  const { rupa: R, wajah } = t, { r } = R, bk = (R.bungkuk ?? 0) * R.badan[1] * r * 0.64;
  const bahu = (R.kaki + R.badan[1] * 0.77) * r, b = R.badan[0] * r, L = R.lengan * r, arah = ARAH[tampak] * (tampak === "depan" && i % 2 ? -1 : 1);
  const rok = R.busana.rok, bwh = bahu - L * 0.95, turunRok = rok ? Math.min(1, Math.max(0, (rok.atas * R.badan[1] * r + R.kaki * r - bwh) / ((rok.atas * R.badan[1] + rok.panjang) * r))) : 0;
  const luar = b + Math.max(0.13, rok ? rok.mekar * r * turunRok ** 1.6 + 0.17 : 0);
  const turun: [V3, V3] = [[-luar, bwh, 0.07 + bk], [luar, bwh, 0.07 + bk]];
  const gagang: V3 = [b + 0.2, bahu - L * 0.62, 0.3 + bk];
  const pose: Pose = { ...wajah, pinggul: [0, (R.bungkuk ? 0.1 : 0.24) * r, 0], tangan: t.tongkat ? [turun[0], gagang] : turun, genggam: t.tongkat ? [null, [0, 0, 1]] : undefined, kepala: [0, tampak === "depan" ? -arah * 0.4 : 0, 0] };
  return (
    <TokohBaju rupa={R} pose={pose} pos={[x, 0, 0]} arah={arah}>
      {t.tongkat && <group><mesh material={kayu} position={[gagang[0], gagang[1] / 2, gagang[2]]} castShadow><cylinderGeometry args={[0.02, 0.017, gagang[1], 12]} /></mesh><mesh material={kayu} position={gagang} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.026, 0.17, 6, 12]} /></mesh></group>}
    </TokohBaju>
  );
};

/** Kamera sejajar (tanpa perspektif) supaya perbandingan tinggi bisa dipercaya. `skala` = piksel per satuan. */
const Kamera: React.FC<{ skala: number; tengah: number }> = ({ skala, tengah }) => {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const k = camera as THREE.OrthographicCamera;
    k.left = -size.width / 2; k.right = size.width / 2; k.top = size.height / 2; k.bottom = -size.height / 2;
    k.zoom = skala; k.near = 6; k.far = 24; k.position.set(0, tengah + 1.6, 12); k.lookAt(0, tengah, 0); k.updateProjectionMatrix();
  }, [camera, size, skala, tengah]);
  return null;
};
export const Barisan: React.FC<{ isi: Taruh[]; lebar: number; tinggiPx: number; skala: number; tengah: number; siluet?: boolean }> = ({ isi, lebar, tinggiPx, skala, tengah, siluet }) => {
  suasanaTinta(keadaanCahaya(9));
  return (
    <div style={{ width: lebar, height: tinggiPx, filter: siluet ? "brightness(0)" : undefined }}>
      <ThreeCanvas orthographic width={lebar} height={tinggiPx} shadows gl={{ antialias: false, alpha: true }}>
        <Kamera skala={skala} tengah={tengah} />
        <directionalLight position={[-3, 7, 6]} intensity={3} castShadow={!siluet} shadow-mapSize={[4096, 4096]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-normalBias={0.03} />
        {!siluet && <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 30]} /><shadowMaterial color="#5b4a7a" opacity={0.28} /></mesh>}
        {isi.map((o, i) => <Orang key={i} {...o} i={i} />)}
      </ThreeCanvas>
    </div>
  );
};

export const LATAR = "linear-gradient(#cfe9f0 0%, #f4ead2 78%, #ead9b8 100%)";
export const Judul: React.FC<{ teks: string; sub: string }> = ({ teks, sub }) => <div style={{ position: "absolute", top: 34, left: 60, fontFamily, color: "#17110f" }}><div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.1 }}>{teks}</div><div style={{ fontSize: 27, fontWeight: 600, opacity: 0.75 }}>{sub}</div></div>;
const acuan = tinggi(TOKOH[2].rupa), JARAK = 1.02;
const letak = (i: number) => (i - (TOKOH.length - 1) / 2) * JARAK;

export const LembarWarna: React.FC<{ siluet?: boolean }> = ({ siluet }) => {
  const skala = 226;
  return (
    <AbsoluteFill style={{ background: siluet ? "#f6f1e4" : LATAR }}>
      <div style={{ position: "absolute", top: 190 }}><Barisan siluet={siluet} lebar={1920} tinggiPx={760} skala={skala * 1.02} tengah={1.0} isi={TOKOH.map((t, i) => ({ t, x: letak(i), tampak: "depan" as const }))} /></div>
      <Judul teks={siluet ? "Uji siluet" : "Lembar acuan tokoh"} sub={siluet ? "Masih bisa ditebak tanpa warna dan wajah?" : "Tinggi dibandingkan dengan pria dewasa"} />
      {TOKOH.map((t, i) => <div key={t.nama} style={{ position: "absolute", top: 925, left: 960 + letak(i) * skala * 1.02 - 115, width: 230, textAlign: "center", fontFamily, color: "#17110f" }}><div style={{ fontSize: 27, fontWeight: 800, whiteSpace: "nowrap" }}>{siluet ? i + 1 : t.nama}</div>{!siluet && <div style={{ fontSize: 23, fontWeight: 600, opacity: 0.75 }}>{t.peran}<br />tinggi {Math.round((tinggi(t.rupa) / acuan) * 100)}%</div>}</div>)}
    </AbsoluteFill>
  );
};
export const LembarSisi: React.FC = () => (
  <AbsoluteFill style={{ background: LATAR }}>
    <Judul teks="Tampak samping dan belakang" sub="Atas: samping. Bawah: belakang." />
    {(["samping", "belakang"] as const).map((s, b) => <div key={s} style={{ position: "absolute", top: 120 + b * 480 }}><Barisan lebar={1920} tinggiPx={470} skala={205} tengah={1.0} isi={TOKOH.map((t, i) => ({ t, x: letak(i) * 1.1, tampak: s }))} /></div>)}
  </AbsoluteFill>
);
/** Empat tokoh dari dekat, supaya pakaiannya bisa dinilai. */
export const LembarDekat: React.FC<{ dari: number; judul: string }> = ({ dari, judul }) => {
  const isi = TOKOH.slice(dari, dari + 4), maks = Math.max(...isi.map((t) => tinggi(t.rupa))) + 0.16, skala = Math.min(840 / maks, 1880 / (4 * 1.08)), x = (i: number) => (i - 1.5) * 1.08;
  return (
    <AbsoluteFill style={{ background: LATAR }}>
      <div style={{ position: "absolute", top: 70 }}><Barisan lebar={1920} tinggiPx={940} skala={skala} tengah={maks / 2 - 0.02} isi={isi.map((t, i) => ({ t, x: x(i), tampak: "depan" as const }))} /></div>
      <Judul teks={judul} sub="Rincian pakaian" />
      {isi.map((t, i) => <div key={t.nama} style={{ position: "absolute", top: 1000, left: 960 + x(i) * skala - 200, width: 400, textAlign: "center", fontFamily, fontSize: 32, fontWeight: 800, color: "#17110f" }}>{t.nama}</div>)}
    </AbsoluteFill>
  );
};
