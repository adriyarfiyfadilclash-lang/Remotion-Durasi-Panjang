# Remotion Durasi Panjang

Alur: naskah -> suara (ElevenLabs) -> waktu per kata (Whisper) -> video (Remotion).

1. **Suara**: dibuat Claude lewat konektor ElevenLabs, disimpan di `public/audio/` (tidak ikut Git karena repo ini publik).
2. **Subtitle**: `npm run transkrip -- public/audio/x.mp3 src/data/x.json --naskah naskah.txt`
   (mesin baru: `npm run pasang-whisper` dulu)
3. **Pratinjau**: `npm run dev`
4. **Render**: `npx remotion render TesKoneksi out/tes.mp4`

Durasi video mengikuti panjang audio secara otomatis.
