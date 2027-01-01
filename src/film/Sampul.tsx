// Gambar sampul (thumbnail) YouTube 16:9, memakai kampung dan tokoh yang sama dengan filmnya.
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useVideoConfig } from "remotion";
import { Pencahayaan } from "../LightingSystem";
import { ARFIY_UTAMA, BIBI, MBAH, PAK_RT } from "../tokoh/jam";
import { Kam, Orang3, TEGAK } from "../tokoh3d/panggung";
type Rupa = Orang3["rupa"];
import type { Pose } from "../tokoh3d/Tokoh3D";
import type { V3 } from "../tokoh3d/tinta";
import { Gambar, JamDinding, teks } from "./alat";
import { Hp } from "../dunia/benda";
import { DASAR, Isi, Lukis, useTunggu } from "./Film";
import { Kampung } from "./Kampung";

const X0 = 30.5, K: Kam = { dari: [X0, 1.42, 10.4], ke: [X0, 1.3, 4], fov: 31, kabur: 1.6, fokus: [X0, 1.3, 7.2] };
const orang = (id: string, rupa: Rupa, pos: V3, arah: number, tangan: [V3, V3], p: Partial<Pose>): Orang3 => ({ id, rupa, pos, arah, kaki: [], pose: { ...(TEGAK(rupa) as Pose), ...p, tangan } });
/** Warga memegang jam besar di depan dada; semua jam menunjuk 06.50. */
const WARGA = ([["mbah", MBAH, -1.95, 5.2, "#d8445a", 0.16], ["rt", PAK_RT, -1.0, 5.75, "#3f9a6b", 0.1], ["bibi", BIBI, 0.02, 5.1, "#3b7fc4", 0.05]] as [string, Rupa, number, number, string, number][]).map(([id, R, x, z, w, a]) => {
  const y = (R.kaki + R.badan[1] * 0.3) * R.r, d = 0.44;
  return { o: orang(id, R, [X0 + x, 0, z], a, [[-0.33, y + 0.02, d], [0.33, y + 0.02, d]], { senyum: 1, mulut: 0.45, alis: 0.5, mata: [0.15, 0] }), jam: [X0 + x + Math.sin(a) * d, y, z + Math.cos(a) * d] as V3, w, a };
});
const ARFIY = orang("arfiy", ARFIY_UTAMA, [X0 + 1.14, 0, 7.3], -0.12, [[-0.5, 1.04, 0.42], [0.3, 1.62, 0.12]], { mulut: 1, bibir: 0.7, senyum: -0.2, alis: 1.5, mata: [-0.25, 0.05], kepala: [0, -0.12, 0.06] });
const TULIS: React.CSSProperties = { position: "absolute", fontFamily: "Lilita", lineHeight: 0.9, WebkitTextStroke: "34px #17110f", paintOrder: "stroke fill", letterSpacing: 2 };

export const Sampul: React.FC = () => {
  const { width, height } = useVideoConfig(), selesai = useTunggu(), [h] = useState(() => delayRender("huruf")), [siap, setSiap] = useState(false);
  useLayoutEffect(() => { new FontFace("Lilita", `url(${staticFile("font/lilita-one.woff2")})`).load().then((x) => { document.fonts.add(x); setSiap(true); continueRender(h); }); }, [h]);
  if (!siap) return <AbsoluteFill />;
  return <AbsoluteFill>
    <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.08, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Pencahayaan jam={9} nyata hadap={0.55} luas={10} pusat={[X0, 0, 4]}>
        <Isi f={0} k={K} orang={[...WARGA.map((w) => w.o), ARFIY]} malam={0} lantai="#c9b48a" angin={0.38} kabur>
          <Kampung k={{ ...DASAR, f: 0, malam: 0, tempat: "sampul", jam: () => 6 + 50 / 60 }} pusat={X0} />
          {WARGA.map((w, i) => <JamDinding key={i} p={w.jam} r={[-0.05, w.a, 0]} waktu={6 + 50 / 60} s={1.16} warna={w.w} terang={1.1} />)}
          <group position={[ARFIY.pos[0] - 0.62, 1.2, ARFIY.pos[2] + 0.42]} rotation={[0, 0.1, 0.06]} scale={2.15}><group rotation={[0, Math.PI, Math.PI / 2]}><Hp layar="#1f9d55" /></group><Gambar p={[0, 0, 0.0145]} uk={[0.23, 0.11]} kunci="hpsampul" terang={1.5} gambar={(c, w, t) => teks(c, "07.00", w / 2, t * 0.54, t * 0.76, "#ffffff")} /></group>
        </Isi>
        <Lukis selesai={selesai} />
      </Pencahayaan>
    </ThreeCanvas>
    <div style={{ ...TULIS, left: 60, top: 30, fontSize: 190, color: "#ffe14a" }}>SALAH</div>
    <div style={{ ...TULIS, left: 60, top: 200, fontSize: 190, color: "#fff" }}>SEMUA?!</div>
  </AbsoluteFill>;
};
