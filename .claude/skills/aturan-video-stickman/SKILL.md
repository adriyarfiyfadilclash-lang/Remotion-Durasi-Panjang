---
name: "aturan-video-stickman"
description: "Aturan video animasi stickman kepala putih Arke (versi durasi panjang 16:9, 10-15 menit; gaya terkunci, gerak, pakaian, bentuk pria/wanita/anak/orang tua, judul, suara, ZIP). Pakai tiap kali Arke minta video cerita gaya ini, ide/judul baru, atau ZIP film."
---

# Aturan video (ringkasan wajib)

**Versi durasi panjang: 16:9, 10-15 menit.** Bagian "Pola cerita" (bagian 28 file lengkap) menang atas semuanya, lalu "PATOKAN UTAMA" (bagian 27), lalu "Permintaan terbaru" (bagian 26).

Aturan lengkap (bagian 0-18 dan 24-34, 40 poin animasi, Hybrid 2.5D, naskah dan komedi, penggerak cerita, gaya latar Stylized Semi-Realistic 3D, cahaya 24 jam, dan daftar tema terpakai) ada di file `docs/ATURAN-VIDEO.md` di repo ini. Baca file itu seluruhnya sebelum mulai mengerjakan film. Bila file tidak ada, minta Arke mengirim ulang file ATURAN-VIDEO. Bila isi file dan ringkasan ini berbeda, file yang menang.

File patokan yang disebut aturan (PATOKAN-GAYA.png, PATOKAN-GERAK.mp4, Contoh_Gerak_Paus.mp4, kapal-pulau/film/kemas2.py, tiga/paus/proyek/src/kotak/hidup.ts) belum tentu ada. Bila tidak ada, bilang ke Arke dan minta dikirim; jangan mengarang isinya.

## Pola cerita (bagian 28, diminta Arke 2 Jan 2027, WAJIB, MENANG ATAS SEMUA)
Hasil bedahan channel TOI. Ambil polanya saja; cerita, kalimat, tokoh, dan gambarnya tidak ditiru. Rincian dan daftar periksa ada di bagian 28 `docs/ATURAN-VIDEO.md`.
- **Susunan**: langsung kejadian; satu aturan aneh dalam satu kalimat; enak dulu lalu makin kacau; rahasia terbongkar di sekitar tengah; ada harganya; tokoh melepas sesuatu demi orang lain; hangat sebentar; kejutan terakhir yang lucu.
- **Tanam lalu panen**: minimal tiga benda lucu di awal kembali di akhir dengan arti baru.
- Arfiy tenang, orang sekitarnya panik. Jawaban pendek, lelucon tidak dijelaskan, narasi rapat.
- CTA menjadi lelucon di dalam cerita, boleh di awal atau tengah.
- **Baju khas Arfiy**: kemeja merah bata terbuka, kaus krem, celana biru tua. Ganti hanya bila cerita memerlukannya.
- **Jarak**: setengah badan untuk bicara dan bereaksi, badan utuh untuk aksi dan tempat.
- Thumbnail: satu kejadian mustahil, wajah besar, paling banyak tiga kata.

## Dua puluh teknik latar 3D (bagian 29, diminta Arke 2 Jan 2027, WAJIB)
Displacement, procedural texture, alpha-cut foliage, instancing, soft shadow, subsurface scattering, planar reflection, animated normal, volumetric fog, emissive + bloom, noise displacement, procedural modeling, instanced foliage, PBR material, shadow mapping, water shader, volumetric light, sky lighting, particle system, bloom + color grading. Hanya untuk dunia 3D; tokoh tetap 2D datar.
**Tiap adegan memakai minimal 4 teknik yang cocok dengan tempatnya**, dibandingkan dengan gambar contoh sebelum dianimasikan. Rincian dan status kodenya di bagian 29.
**Delapan pengatur mutu (bagian 30, WAJIB)**: anti-kedip, tokoh menyatu dengan latar, fokus kamera, permukaan ikut cuaca, batas berat render, tempat konsisten, suara tempat, gerak kamera beralasan. Isi daftar periksa 30.1 untuk tiap adegan.

## Gerak kaki dan tubuh (bagian 31, diminta Arke 2 Jan 2027, WAJIB)
Gait, foot locking, counter rotation, overlapping action, additive lean, stride warping, anticipation, hang time, landing recovery, motion warping, surface normal, hand IK, inertialization, kinetic chain, active ragdoll. **Gaya dan bentuk tokoh tidak berubah**; yang diperbaiki hanya geraknya, di titik sendi 2D. Cara pakai, status kode, dan daftar periksa di bagian 31.

## Tokoh pendamping tidak boleh kembar (bagian 33, diminta Arke 2 Jan 2027, WAJIB)
Hanya Arfiy yang tetap. Semua tokoh lain dibuat baru dari tema: beda kepala, rambut, tinggi, badan, baju, barang, dan cara berdiri (minimal lima dari tujuh). Tidak memakai ulang tokoh lama demi cepat, termasuk untuk gambar contoh. Uji siluet wajib dikirim.

## Pakaian sesuai tempat dan kegiatan (bagian 34, diminta Arke 2 Jan 2027, WAJIB)
Berlaku untuk semua tokoh, termasuk Arfiy. Sebelum tiap adegan, tentukan tempat, jam, cuaca, kegiatan, dan sempat ganti baju atau tidak; baju, alas kaki, dan barang mengikuti itu. Baju Arfiy ditetapkan per film menurut kebutuhan tema dan ditunjukkan di lembar tokoh; selalu ada satu sentuhan merah bata selama masuk akal. Salah kostum hanya boleh sebagai lelucon yang ditanggapi tokoh lain. Selalu sopan. Tabel tempat dan daftar periksa di bagian 34.

## Gerak tangan (bagian 32, diminta Arke 2 Jan 2027, WAJIB)
Arm swing, arc, wrist lag, elbow control, hand shape, finger transition, reach, contact lock, grip fit, weight, two-hand coordination, gesture on beat, gesture hold, hand acting, release dan follow-through. Lengan tetap garis tipis dan jari tetap garis pendek. Satu kalimat paling banyak satu gestur besar; tangan tidak menutupi mata atau mulut saat bicara. Rincian dan daftar periksa di bagian 32.
**Semua render ditahan**, termasuk gambar uji, sampai Arke menyuruh dengan jelas.

## PATOKAN UTAMA: video pantai dan listrik (bagian 27, diputuskan Arke 1 Jan 2027, menang atas semua kecuali bagian 28)
Arke menolak gaya tokoh 3D dan cerita sedih ("seperti ayam goreng yang berjalan"). Semua video baru meniru "Kenapa Pantai Paling Tenang Malah Ditutup" dan "Kenapa Bapak Ini Lari Seperti Pocong". Lihat `docs/patokan-pantai-listrik.jpg` dulu. Tiru caranya, jangan mengulang kejadian atau tokohnya.
- **Tokoh 2D** di dunia 3D: kepala putih besar, mata bulat putih yang melirik, badan kacang kecil, tangan dan kaki garis tipis yang panjang. Pakaian = warna dan motif di dalam badan (kerah, saku, atau jahitan terlihat) + satu atau dua benda pengenal. **Tokoh 3D dilarang dalam bentuk apa pun.**
- **Latar 3D luas** dengan langit, kejauhan, dan arah matahari yang jelas. Utamakan luar ruangan pagi atau sore. Ada yang bergerak. Garis hitam tebal hanya milik tokoh.
- **Bingkai**: badan utuh beserta tempatnya (tokoh 25-45% tinggi layar), ganti gambar 3-4 detik; untuk bicara dan reaksi pakai setengah badan (28.3).
- **Resep cerita**: teka-teki terbalik di gambar pertama; satu kejadian di satu tempat (keadaannya berubah tiap babak); salah sangka yang masuk akal; satu benda membuktikannya; sebab nyata yang bersumber dan **digambar di dalam dunia** (panah, kilat, riak), bukan kartu; makin genting; cara keluarnya diperagakan; penonton dapat bekal; lucu dari tokoh yang serius; salah sangka awal dibalas di akhir.
- **Hindari**: cerita sedih bermodal air mata, tokoh duduk mengobrol, fakta di kartu, cerita tanpa bahaya atau teka-teki.
- **Mesin**: `src/stik/`, gambar periksa `scripts/stik.sh`. `src/tokoh3d`, `src/tokoh`, dan `src/film` hanya arsip; pemeriksa menolaknya untuk video baru.
- **Arfiy** tetap tokoh utama, kini versi 2D (`docs/arfiy-2d/1-arfiy.jpg`).
- Sebelum mengusulkan ide, cari dulu di YouTube. Bila sudah ramai, cari sudut lain.

## Permintaan terbaru (bagian 26, 31 Des 2026, WAJIB)
- **Rasio 16:9** (1920x1080, 30 fps). Pakai lebar layar: beberapa tokoh dalam satu gambar, sisi tidak kosong.
- **Durasi 10-15 menit** (600-900 detik), 5-7 babak; tiap babak punya masalah sendiri dan mengubah keadaan. Ceritanya harus cukup kaya, bukan diulur.
- **Pakaian bagus, tidak asal**: tiap tokoh punya lembar pakaian (siapa dia, pekerjaan, tempat, cuaca, alasan bajunya), potongan lengkap, minimal tiga rincian jahitan, tiga warna yang direncanakan, pas di badan.
- **Pria, wanita, anak, remaja, dan orang tua langsung terbaca** dari tinggi, bentuk badan, rambut, wajah, dan gerak. Minimal tiga pembeda per tokoh; warna baju tidak dihitung. Tabel ukurannya di 26.4.
- **Uji siluet**: semua tokoh dihitamkan dan dijajarkan; pria, wanita, anak, dan orang tua harus tetap bisa ditebak.
- Tokoh pendamping tetap orang baru di tiap cerita. `docs/acuan-tokoh/` hanya dipakai untuk melihat beda pria, wanita, anak, dan orang tua; gambarnya sendiri (3D) tidak ditiru lagi.
- **Tokoh tetap (dipilih Arke, bagian 26.7)**: remaja pria 17 tahun berkemeja merah bata, bernama Arfiy, tokoh utama di semua video. Wajah, rambut, badan, dan suara tidak berubah; baju khasnya kemeja merah bata, diganti hanya bila cerita memerlukannya (28.3). Suaranya tetap ElevenLabs "Hary" (`IrYd4UHXbHwNdmPDOwLF`). Datanya `KEPALA_ARFIY` di `src/stik/pemeranBaru.ts`. Suaranya ElevenLabs "Hary" `IrYd4UHXbHwNdmPDOwLF`.
- Kirim satu lembar 16:9 (semua tokoh, versi hitam polos, dan tiga sisi tokoh utama), lalu tunggu persetujuan Arke sebelum menganimasikan.

## 0. Gaya gambar (TERKUNCI)
- Kepala putih besar (bentuk boleh bervariasi per tokoh), bayangan ungu muda kanan bawah. Kulit selalu putih.
- Badan bentuk kacang tanpa leher, lebar penuh 1,2-1,8 r (lebih sempit daripada kepala), tinggi 2-2,5 r.
- Tangan dan kaki garis hitam tipis (0,15 r) dengan siku dan lutut. Jari garis pendek.
- Garis luar #17110f, 0,10-0,12 r. Mata hitam sederhana, alis tebal, tanpa hidung.
- Pembeda tokoh: rambut, penutup kepala, pakaian, benda bawaan, bentuk kepala, ukuran badan. Uji siluet harus lolos.
- Simbol komik boleh: urat marah, keringat, garis kaget.
- Latar 3D sungguhan, bervolume, minimal 8 benda, satu sumber cahaya kuat, bayangan ungu kebiruan, minimal 3 gerakan latar per adegan.
- Subtitle 1-3 kata, putih tebal bergaris hitam, sekitar 85% tinggi layar.
- Dilarang: kulit berwarna, hidung, leher, tangan/kaki berdaging, gaya balok/anime/kartun 3D plastik, model 3D unduhan, menyalin tokoh video contoh. Tokoh selalu 2D datar (bagian 27).
- Tiap tokoh atau tempat baru: buat satu gambar dulu, kirim ke Arke untuk disetujui sebelum dianimasikan.

## 0b. Gaya gerak (TERKUNCI)
- Cerita lewat percakapan dan tingkah tokoh, humor, kejutan di akhir.
- Mulut ikut huruf; bibir menutup di M, B, P.
- Mata bergerak dulu, lalu kepala. Ancang-ancang, aksi, sisa gerak.
- Tokoh diam tetap bereaksi. Kaki menapak tidak meluncur. Tidak menembus benda. Duduk dan berbaring benar.
- Kamera berganti mengikuti yang bicara atau bereaksi.
- Pemeran suara: narator Irsal, Ibu Mila, Anak Lala, Bapak Damar. Narator tidak berlebihan.

## Judul
- 4-7 kata (30-40 huruf); memancing "kok bisa?" tanpa membocorkan kejutan; benar; tanpa nama asing, tahun, emoji, VIRAL/WOW; nyambung dengan kalimat pertama.
- Pola: benda biasa + tindakan aneh; kenapa + hal berlawanan; sesuatu yang dihindari orang; orang + kelakuan janggal.
- Tema dan judul tidak boleh sama dengan yang pernah dibuat atau diusulkan (cek tabel di file lengkap).
- Siapkan 3 pilihan judul, tandai satu yang disarankan, lalu tunggu pilihan Arke.

## Hook, rasa, komedi akhir, judul, tag (bagian 24, saran Arke 31 Des 2026, WAJIB)
Rincian, contoh, dan daftar jenis ada di bagian 24 `docs/ATURAN-VIDEO.md`. Bila berbeda dengan bagian lain skill ini, bagian ini yang dipakai.
- Hook: gambar pertama langsung kejadian aneh, genting, atau lucu yang bergerak; kalimat pertama paling banyak 12 kata dan bertabrakan dengan gambarnya. Tidak dibuka dengan pengenalan tempat. Tulis 5 hook, pilih satu; jenisnya berbeda dari 3 video terakhir (jangan pocong terus).
- Rasa: satu keinginan, satu ketakutan, dan satu momen tegang 2-3 detik tanpa narator. Narator tidak menjelaskan yang sudah terlihat.
- Komedi akhir: lelucon terakhir menutup video, lalu reaksi diam 1-2 detik. CTA sebelum lelucon itu, atau satu pertanyaan narator tepat sesudahnya. Lelucon memanen hal yang ditanam minimal dua kali, diucapkan tokoh, paling banyak 6 kata. Tulis 5 pilihan akhir.
- Judul: tulis 10, saring jadi 3. Pola "Si Anu Ini ..." paling banyak satu dari tiga. Jangan membocorkan akhir.
- Tag: 3-5, khusus untuk cerita itu; paling banyak satu sama dengan 3 video terakhir. Jangan paket tetap #ceritaanimasi #lucu #edukasi.
- Sebelum membuat suara: isi `rencana` di naskah, jalankan `node scripts/cek-naskah.mjs <cerita>`.
- Gerbang (24.7): tunjukkan naskah lengkap ke Arke dan tunggu jawabannya sebelum suara; render perlu perintah tersendiri. Catat persetujuan lewat `node scripts/gerbang.mjs setuju`, hanya dengan kata-kata yang benar-benar ia ucapkan. Jangan mencari jalan melewati gerbang.

## Tokoh berganti, bentuk, pakaian, isi adegan, komedi (bagian 25, saran Arke 31 Des 2026, WAJIB)
Rincian ada di bagian 25 `docs/ATURAN-VIDEO.md`, patokan gambarnya `docs/patokan-pantai-listrik.jpg`. Gaya tokoh tetap terkunci. Bila berbeda dengan bagian lain skill ini, bagian ini yang dipakai.
- Tokoh pendamping utama (tokoh utamanya selalu Arfiy, 26.7): tidak sesosok (umur + bentuk tubuh) dengan 3 video terakhir. Ganti baju saja tidak cukup; kepala, rambut, jenis pakaian, dan aksesori juga berbeda. "Bapak bulat berkumis" diistirahatkan sampai Arke meminta.
- Bentuk: seperti video pantai dan listrik. Badan lebih sempit daripada kepala (1,2-1,8 r), kacang ramping, kaki panjang terlihat minimal 1,2 r, lengan terpisah dari badan, mata bulat putih besar yang melirik.
- Panjang: 10-15 menit dari cerita yang memang kaya, tidak dipanjang-panjangkan dan tidak diburu-buru. Setiap adegan membawa hal baru, paling lama 10 detik tanpa hal baru. Adegan yang bisa dihapus tanpa merusak cerita dibuang.
- Komedi: dari sifat tokoh yang bertabrakan dengan keadaan, makin parah sampai tiga kali, terlihat dari perbuatan dan wajah, tidak dijelaskan. Hindari salah pencet, salah dengar, dan barang ketinggalan sebagai lelucon utama. Tulis 10 calon, lalu tunjukkan yang terpilih ke Arke bersama naskah.
- Isi `pemeran`, `adegan`, dan `lucu` di `rencana`; kirim satu lembar gambar tokoh utuh dan tunggu persetujuan sebelum menganimasikan.

## Durasi dan audio
- 10-15 menit (600-900 detik), 16:9.
- Musik dan efek suara ikut suasana tiap adegan; boleh berhenti mendadak di momen lucu atau tegang.

## Teknis Remotion
- spring(), interpolate(), Easing; tanpa Math.random(), CSS animation, setTimeout().
- Berbasis useCurrentFrame() dan useVideoConfig(). Rig modular.

## Pengiriman
- Kirim ZIP saja, tanpa render video penuh (Arke merender sendiri di Studio Lab).
- Nama: `NN - Judul Video - tag1_tag2_tag3.zip`. Struktur ZIP mengikuti bagian 8 file lengkap; tanpa node_modules, MP4, rekaman suara asli.
- Sertakan judul dan tag terpisah, siap salin, total maksimal 100 huruf. Tanpa caption.
- Periksa dengan gambar contoh tiap adegan, typecheck, cek suara, uji buka ZIP. Bilang jujur bahwa gerakan penuh tidak dirender dan apa yang belum tercapai.

## Saat memakai skill ini
- Arke hanya pakai HP dan tidak memakai terminal. Jelaskan dalam bahasa Indonesia sederhana.
