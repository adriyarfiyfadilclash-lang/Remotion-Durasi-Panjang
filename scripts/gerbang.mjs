// Gerbang supaya video tidak dibuat asal: suara dan render ditolak sebelum naskah lolos pemeriksaan DAN disetujui pemilik repo.
//   node scripts/gerbang.mjs setuju <cerita> suara|render "kata-kata pemilik repo"   mencatat persetujuan (hanya bila cek-naskah lolos)
//   node scripts/gerbang.mjs buka <cerita> suara|render                              dipanggil skrip pembuat suara dan render
// Persetujuan terikat pada isi naskah: satu kata diubah, persetujuannya gugur. Jangan mengisi src/persetujuan.json dengan tangan.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const akar = new URL("../", import.meta.url), CATATAN = new URL("src/persetujuan.json", akar);
const json = (u) => JSON.parse(readFileSync(u, "utf8")), berkas = (c) => new URL(`src/cerita/${c}Naskah.json`, akar);
const rapi = (t) => t.toLowerCase().replace(/\[[^\]]*\]/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const kunci = (n) => createHash("sha256").update(JSON.stringify([n.rencana, n.baris.map((b) => [b.id, b.siapa, b.teks])])).digest("hex").slice(0, 16);

/** Alasan ditolak, atau null bila boleh. */
function tolak(c, tahap) {
  if (!existsSync(berkas(c))) return `naskah cerita "${c}" tidak ada`;
  const n = json(berkas(c)), izin = existsSync(CATATAN) ? json(CATATAN)[c] : null;
  if (!izin?.[tahap]) return `cerita "${c}" belum disetujui pemilik repo untuk ${tahap}`;
  if (izin[tahap].kunci !== kunci(n)) return `naskah "${c}" berubah sesudah disetujui; tunjukkan lagi ke pemilik repo`;
  if (tahap === "render") {
    const map = new URL(`src/stik/${c}/`, akar);
    if (c !== "jam" && !existsSync(map)) return `adegan "${c}" harus ada di src/stik/${c}/ (aturan 27.5)`;
    if (c !== "jam") for (const f of readdirSync(map, { recursive: true })) if (/\.tsx?$/.test(f) && /from "[^"]*\/(tokoh3d|tokoh|film)\//.test(readFileSync(new URL(f, map), "utf8"))) return `${f} memakai tokoh 3D; pakai src/stik (aturan 27.1)`;
    const v = json(new URL("src/data/riwayat.json", akar)).video.find((x) => rapi(x.judul) === rapi(n.rencana.judul));
    if (!v?.pola) return `judul "${n.rencana.judul}" beserta "pola" (hook, akhir, tag) belum dicatat di src/data/riwayat.json`;
  }
  return null;
}

const [cara, c, tahap, kata] = process.argv.slice(2);
if (["setuju", "buka"].includes(cara) && c && ["suara", "render"].includes(tahap)) {
  if (cara === "setuju") {
    if (!kata || kata.trim().length < 2) { console.error("Tulis kata-kata pemilik repo yang menyetujuinya."); process.exit(1); }
    if (spawnSync("node", [fileURLToPath(new URL("scripts/cek-naskah.mjs", akar)), c], { stdio: "inherit" }).status) process.exit(1);
    const s = existsSync(CATATAN) ? json(CATATAN) : {};
    s[c] = { ...s[c], [tahap]: { kunci: kunci(json(berkas(c))), kata } };
    writeFileSync(CATATAN, JSON.stringify(s, null, 2) + "\n");
  }
  const t = tolak(c, tahap);
  if (t) { console.error(`DITOLAK GERBANG: ${t}.`); process.exit(1); }
  console.log(`GERBANG TERBUKA: ${c}, ${tahap}.`);
} else { console.error("Pakai: gerbang.mjs setuju|buka <cerita> suara|render [\"kata pemilik repo\"]"); process.exit(1); }
