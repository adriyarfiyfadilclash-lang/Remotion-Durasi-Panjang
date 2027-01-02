# Aturan repo ini

- Video di repo ini **16:9 (1920x1080), 10-15 menit**. Pakai skill proyek `aturan-video-stickman` (`.claude/skills/`) dan baca `docs/ATURAN-VIDEO.md` utuh sebelum mengerjakan video; bagian 28 menang, lalu 27, lalu 26.
- Skill lain yang bernama sama dari akun, atau yang menyebut durasi/rasio lain (60-179 detik, 2:00-2:58, 9:16), tidak dipakai untuk rasio dan durasi di sini.
- Dua puluh teknik latar 3D ada di bagian 29; tiap adegan minimal 4 yang cocok, dibandingkan dengan gambar contoh sebelum dianimasikan. Pengatur mutu dan daftar periksa tiap adegan di bagian 30. Gerak kaki dan tubuh di bagian 31, gerak tangan di bagian 32; **gaya gambar tokoh tidak boleh berubah**. **Semua render ditahan**, termasuk gambar uji, sampai pengguna menyuruh dengan jelas (2 Jan 2027).
- **Semua tokoh selain Arfiy dibuat baru sesuai tema tiap film** (bagian 33); dilarang memakai ulang tokoh lama demi cepat, termasuk di gambar contoh. Uji siluet wajib.
- **Pakaian semua tokoh sesuai tempat, jam, cuaca, dan kegiatan** (bagian 34): tidak ada jas di kamar mandi atau sepatu di kasur, kecuali itu leluconnya dan ada yang bereaksi.
- Repo ini publik: rekaman suara dan SFX tidak boleh ikut Git.
- Judul dan tema yang sudah dipakai ada di `src/data/riwayat.json`.
- **Tokoh 2D di dunia 3D** (bagian 27). Patokan: `docs/patokan-pantai-listrik.jpg`. Mesin: `src/stik/`. `src/tokoh3d`, `src/tokoh`, dan `src/film` hanya arsip film lama.
- Tokoh utama semua video: tokoh tetap **Arfiy** (`docs/arfiy-2d/`, `KEPALA_ARFIY` di `src/stik/pemeranBaru.ts`, aturan 26.7 dan 27.3). Baju khasnya kemeja merah bata; bajunya ditetapkan per film menurut tema, tempat, dan kegiatan (28.3, bagian 34).
- Membedah video contoh dari pengguna: `rea-video` (pasang dengan `scripts/pasang-rea-video.sh`, hasil di `out/rea/`, panduan di `/home/user/juneyaooo/rea-video/skills/rea-video/SKILL.md`). Titik potongnya akurat, tetapi tebakan "AI atau bukan" dan musik harus diperiksa sendiri. Ambil teknik dan iramanya saja; cerita, tokoh, dan gambar tetap buatan sendiri.
