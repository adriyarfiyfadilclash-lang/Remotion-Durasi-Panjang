// docs/naskah/<cerita>.md + src/cerita/<cerita>Rencana.json -> src/cerita/<cerita>Naskah.json dan halaman baca out/naskah-<cerita>.html
// Bentuk .md: "## Babak", "_tempat, jam_", "> gambar", "Nama|E/C/K: ucapan", "! tebakan | kejadian" (lelucon baris di atasnya), "& tanam|luka|cta"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const c = process.argv[2], akar = new URL("../", import.meta.url), baca = (p) => readFileSync(new URL(p, akar), "utf8");
const r = { ...JSON.parse(baca(`src/cerita/${c}Rencana.json`)), adegan: [], lucu: [], tanam: [] }, baris = [], babak = [];
const aman = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;"), isi = [];
let gambar = null, jeda = 0;
for (const l of baca(`docs/naskah/${c}.md`).split("\n").map((x) => x.trim()).filter(Boolean)) {
  const akhir = baris.at(-1), u = l.match(/^([^|]+)\|([ECK]): (.+)$/);
  if (l.startsWith("## ")) { babak.push({ judul: l.slice(3), mulai: null }); isi.push(`<h2>${aman(l.slice(3))}</h2>`); }
  else if (/^_.*_$/.test(l)) { babak.at(-1).tempat = l.slice(1, -1); isi.push(`<p class="t">${aman(l.slice(1, -1))}</p>`); }
  else if (l.startsWith("> ")) { gambar = gambar ? `${gambar} ${l.slice(2)}` : l.slice(2); for (const m of l.matchAll(/diam (\d+) detik/g)) jeda += Number(m[1]); isi.push(`<p class="g">${aman(l.slice(2))}</p>`); }
  else if (l.startsWith("! ")) { const [tebakan, kejadian] = l.slice(2).split(" | "); r.lucu.push({ baris: akhir.id, tebakan, kejadian }); }
  else if (l.startsWith("& ")) { const k = l.slice(2); if (k === "tanam") r.tanam.push(akhir.id); else r[k] = akhir.id; }
  else if (u) {
    const id = `b${babak.length}-${String(baris.filter((b) => b.babak === babak.length).length + 1).padStart(2, "0")}`;
    baris.push({ id, babak: babak.length, siapa: u[1].toLowerCase(), isi: u[2], teks: u[3], jedaSebelum: jeda });
    if (gambar) r.adegan.push({ baris: id, baru: gambar });
    gambar = null; jeda = 0;
    isi.push(`<p class="${u[1] === "Narator" ? "n" : "d"}"><b>${u[1]}</b> ${aman(u[3])}</p>`);
  } else throw new Error(`Baris tidak dikenali: ${l}`);
}
writeFileSync(new URL(`src/cerita/${c}Naskah.json`, akar), JSON.stringify({ babak, baris, rencana: r }, null, 1) + "\n");
mkdirSync(new URL("out/", akar), { recursive: true });
writeFileSync(new URL(`out/naskah-${c}.html`, akar), `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${aman(r.judul)}</title><style>body{font:17px/1.55 system-ui,sans-serif;max-width:680px;margin:auto;padding:20px 16px 60px;background:#fffaf0;color:#1d1715}h1{font-size:25px;line-height:1.25}h2{font-size:20px;margin:40px 0 0;color:#a83f31}p{margin:10px 0}.t{color:#6b5d55;font-size:15px;margin-top:2px}.g{color:#6b5d55;font-size:15px;border-left:3px solid #e3cfae;padding-left:10px;margin-top:18px}.n{font-style:italic}b{display:block;font-size:13px;font-style:normal;color:#2c5d57}</style><h1>${aman(r.judul)}</h1><p class="t">Arfiy World. Teks bergaris di kiri adalah gambar yang terlihat, sisanya ucapan.</p>${isi.join("\n")}</html>`);
