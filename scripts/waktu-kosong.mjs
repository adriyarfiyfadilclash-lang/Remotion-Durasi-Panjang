// Menulis garis waktu film "kosong" ke out/kosong/waktu.json untuk pemeriksa gambar dan pencampur suara. Tambah --rinci untuk daftar gambar.
import { build } from "esbuild"; import { createRequire } from "node:module"; import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("out/kosong", { recursive: true });
await build({ entryPoints: ["src/stik/kosong/film.ts"], bundle: true, platform: "node", format: "cjs", outfile: "out/kosong/waktu.cjs", jsx: "automatic", loader: { ".json": "json" }, logLevel: "error" });
// Tekstur tidak diperlukan di sini, jadi kanvasnya tiruan
const tiru = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 1 : tiru), apply: () => tiru, construct: () => tiru, set: () => true }); globalThis.document = tiru;
const { FILM } = createRequire(import.meta.url)("../out/kosong/waktu.cjs");
writeFileSync("out/kosong/waktu.json", JSON.stringify({ total: FILM.total, dialog: FILM.dialog, gambar: FILM.jadi.map((a) => ({ i: a.i, babak: a.babak + 1, u: a.u ?? "", di: a.di, jam: a.jamJadi, musik: a.musik, suasana: a.suasana ?? {}, mulai: a.mulai, akhir: a.akhir, bunyi: typeof a.bunyi === "function" ? a.bunyi(a.T, a.n) : a.bunyi ?? [] })) }));
if (process.argv.includes("--rinci")) for (const a of FILM.jadi) console.log(String(a.i).padStart(3), (a.mulai / 30).toFixed(1).padStart(6), (a.n / 30).toFixed(1).padStart(5) + "s", a.di, a.u ?? "");
console.log("TOTAL", (FILM.total / 30).toFixed(1), "detik,", FILM.jadi.length, "gambar; kalimat belum dipakai:", FILM.lupa.length, FILM.lupa.slice(0, 8).join(" "));
