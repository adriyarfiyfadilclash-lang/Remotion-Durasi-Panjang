// Gabungan tujuh babak menjadi satu garis waktu.
import { BABAK1 } from "./babak1";
import { BABAK2 } from "./babak2";
import { BABAK3 } from "./babak3";
import { sutradara } from "./sutradara";
export const FILM = sutradara([...BABAK1, ...BABAK2, ...BABAK3]);
