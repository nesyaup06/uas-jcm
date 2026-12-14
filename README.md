# Kumpulan Tugas Multimedia

Website berisi 11 tugas, siap dihosting di Vercel.

## Struktur
```
index.html                      -> halaman utama (daftar 11 tugas)
vercel.json
api/
  scan.js                       -> API Tugas 3 (scanner jaringan)
  tts.js                        -> API Tugas 4 (text-to-speech)
tugas/
  01-manajemen-aset-multimedia/ -> IndexedDB di browser
  02-quiz-seru-interaktif/
  03-ai-network-server-scanner/ -> memanggil /api/scan
  04-browce-ai-tts-generator/   -> memanggil /api/tts
  05-game-vision-ai-multi-target/
  06-dicaturin-aja/
  07-amplix/
  08-solara/
  09-teka-teki-silang-geografis/
  10-tetris-klasik/
  11-daftar-file-multimedia/    -> IndexedDB di browser
```

## Menjalankan di komputer sendiri
Cukup buka `index.html` di browser, atau jalankan server lokal:
    npx serve .
Catatan: API `/api/scan` dan `/api/tts` hanya berjalan di Vercel (atau `vercel dev`).

## Catatan penyimpanan
Tugas 1 dan 11 menyimpan file di IndexedDB browser. Data hanya ada di browser tempat upload dilakukan.
