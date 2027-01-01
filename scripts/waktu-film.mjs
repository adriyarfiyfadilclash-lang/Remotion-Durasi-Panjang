// Menulis garis waktu film (adegan, gambar, dialog, bunyi) ke out/waktu.json. Dipakai pemeriksa gambar dan pencampur suara.
import { build } from "esbuild"; import { createRequire } from "node:module"; import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("out", { recursive: true });
await build({ entryPoints: ["src/film/jamFilm.ts"], bundle: true, platform: "node", format: "cjs", outfile: "out/waktu.cjs", jsx: "automatic", loader: { ".json": "json" }, logLevel: "error" });
const { FILM } = createRequire(import.meta.url)("../out/waktu.cjs");
writeFileSync("out/waktu.json", JSON.stringify({ total: FILM.total, dialog: FILM.dialog, adegan: FILM.adegan.map((a) => ({ id: a.def.id, di: a.def.di, musik: a.def.musik, malam: a.def.malam ?? 0, mulai: a.mulai, akhir: a.akhir, gambar: a.bidikan.map((b) => b[0]), bunyi: a.def.bunyi?.(a.T) ?? [] })) }));
if (!process.argv.includes("--diam")) { for (const a of FILM.adegan) console.log(a.def.id.padEnd(12), String(a.mulai).padStart(6), ((a.akhir - a.mulai) / 30).toFixed(1).padStart(6) + "s", a.bidikan.length, "gambar"); console.log("TOTAL", (FILM.total / 30).toFixed(1), "detik"); }
