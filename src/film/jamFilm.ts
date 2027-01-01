// Gabungan tujuh babak menjadi satu garis waktu.
import { BABAK1 } from "./babak1";
import { BABAK2 } from "./babak2";
import { BABAK3 } from "./babak3";
import { BABAK4 } from "./babak4";
import { BABAK5 } from "./babak5";
import { BABAK6 } from "./babak6";
import { BABAK7 } from "./babak7";
import { sutradara } from "./sutradara";
export const FILM = sutradara([...BABAK1, ...BABAK2, ...BABAK3, ...BABAK4, ...BABAK5, ...BABAK6, ...BABAK7]);
