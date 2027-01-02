// Membuat gambar sampul: node scripts/sampul.mjs <idKomposisi> <keluaran.jpg|png> [--tanpa-tulisan]
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer"; import path from "node:path";
const [id, output] = process.argv.slice(2), inputProps = { tulisan: !process.argv.includes("--tanpa-tulisan") }, o = { browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "swangle" }, inputProps, onBrowserLog: (l) => l.type === "error" && console.log(l.text.slice(0, 300)) };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("out/pub") }), composition = await selectComposition({ serveUrl, id, ...o });
await renderStill({ serveUrl, composition, output, imageFormat: output.endsWith("png") ? "png" : "jpeg", ...(output.endsWith("png") ? {} : { jpegQuality: 93 }), timeoutInMilliseconds: 180000, ...o }); console.log("SELESAI", output); process.exit(0);
