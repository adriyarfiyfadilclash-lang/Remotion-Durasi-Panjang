// Telepon genggam dengan angka jam; layarnya menghadap ke pemegang (-z lokal).
import React from "react";
import { Hp } from "../dunia/benda";
import { Gambar, teks } from "./alat";
export const HpJam: React.FC<{ t: string; s?: number }> = ({ t, s = 1.25 }) => <group scale={s}><Hp layar="#26324a" /><Gambar p={[0, 0.02, -0.0145]} r={[0, Math.PI, 0]} uk={[0.116, 0.08]} kunci={`hp${t}`} gambar={(c, w, h) => teks(c, t, w / 2, h / 2, h * 0.62, "#ffffff")} /></group>;
