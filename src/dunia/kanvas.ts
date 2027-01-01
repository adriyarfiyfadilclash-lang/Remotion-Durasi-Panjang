import * as THREE from "three";

export type V3 = [number, number, number];

/** Acak berbenih: hasilnya selalu sama. */
export const acak = (n: number) => {
  const x = Math.sin(n * 127.1 + 31.7) * 43758.5453;
  return x - Math.floor(x);
};

export const kanvas = (w: number, h: number, gambar: (c: CanvasRenderingContext2D) => void) => {
  const k = document.createElement("canvas");
  k.width = w;
  k.height = h;
  gambar(k.getContext("2d")!);
  const t = new THREE.CanvasTexture(k);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
