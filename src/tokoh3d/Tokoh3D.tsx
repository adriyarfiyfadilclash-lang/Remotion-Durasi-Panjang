// Tipe bersama tokoh kepala putih. Satuan: r = jari-jari kepala; kaki di y = 0, menghadap +z. Penggambarnya di TokohBaju.tsx.
import React from "react";
import * as THREE from "three";
import { bahanGaris, V3 } from "./tinta";
import type { Busana } from "./TokohBaju";

export type Rupa = {
  r: number; /** Kepala: lebar, tinggi, rahang (+ lebar di bawah, - runcing). */ kepala: V3;
  /** Badan (dalam r): setengah lebar, tinggi, perut. */ badan: V3; kaki: number; lengan: number;
  alis: number; mata: [number, number]; hijab?: string; pipi?: boolean;
  /** Bentuk badan: pria = bahu lebar; wanita = pinggang ramping dan pinggul membulat; anak = badan bulat pendek (docs/ATURAN-VIDEO.md 26.4). */ siluet: "pria" | "wanita" | "anak";
  /** Punggung bungkuk, 0-0,3. */ bungkuk?: number; /** Garis keriput. */ keriput?: boolean; warnaAlis?: string; /** Tinggi mata di wajah; anak lebih rendah. */ mataY?: number;
  /** Rambut, topi, kacamata, dan hiasan kepala lain; digambar di ruang kepala. */ hias?: React.FC<{ R: Rupa; KEP: Muka }>;
  busana: Busana; /** Bulu mata lentik. */ lentik?: boolean;
};
export type Pose = { condong?: V3; kepala?: V3; mata?: [number, number]; mulut?: number; senyum?: number; alis?: number; kedip?: number; tangan: [V3, V3]; /** Angin menurut arah tokoh: [ke kanan tokoh, ke depan tokoh]. */ angin?: [number, number]; genggam?: [V3 | null, V3 | null]; siku?: [V3, V3]; kaki?: [V3, V3]; /** Tekuk telapak (radian): + tumit naik, - ujung kaki naik. */ tekukKaki?: [number, number]; /** Geseran pinggul dari berdiri tegak. */ pinggul?: V3; /** Lebar bibir: 1 biasa, kecil untuk O dan U, lebar untuk I dan E. */ bibir?: number };

/** Titik di permukaan kepala dari sudut (kiri-kanan, naik-turun) dan jarak keluar dalam r. */
export type Muka = (az: number, el: number, luar?: number) => V3;

/** Satu bentuk beserta garis tintanya. */
export const Tinta: React.FC<{ g: THREE.BufferGeometry; bahan: THREE.Material; tebal?: number; pos?: V3; rot?: V3; skala?: number }> = ({ g, bahan, tebal = 0.02, pos, rot, skala }) => (
  <group position={pos} rotation={rot} scale={skala}>
    <mesh geometry={g} material={bahan} castShadow receiveShadow />
    {tebal > 0 && <mesh geometry={g} material={bahanGaris(tebal)} />}
  </group>
);
