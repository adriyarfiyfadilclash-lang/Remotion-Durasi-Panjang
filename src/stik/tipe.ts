// Tipe bersama tokoh 2D.
export type V3 = [number, number, number];
export type Titik = [number, number];
export type Jari = "buka" | "genggam" | "tunjuk";
/** Semua ukuran dalam satuan tokoh (kepala berjari-jari 0,3); dikalikan `UKURAN` saat ditaruh di dunia. */
export type Pose = {
  condong: number; naik: number; kaki: [Titik, Titik]; tangan: [Titik, Titik]; jari: [Jari, Jari];
  /** Arah muka -1 kiri .. 1 kanan; y ke atas. */ kepala: Titik; mata: Titik; /** 1 = membelakangi kamera. */ belakang: number; miring: number;
  buka: number; alis: number; alisMiring: number; senyum: number; mulut: number; kaget: number; keringat: number; angin: number;
};
