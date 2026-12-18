# Katrol Nilai

Aplikasi web statis untuk mengkatrol nilai siswa. Tanpa build, tanpa server, data tetap di browser.

## Fitur
- 6 metode: rentang linear, tambah poin, kali faktor, akar kuadrat, katrol ke KKM, rata-rata & sebaran.
- Input tempel teks atau impor CSV (`Nama;Nilai`, pemisah `; , tab` atau spasi).
- Statistik sebelum/sesudah, histogram, status tuntas berdasarkan KKM.
- Ekspor CSV (UTF-8, siap Excel), salin tabel, cetak, mode gelap.
- Predikat A–D (A ≥ 90, B ≥ 80, C ≥ 70, D < 70) dan status tuntas per siswa.
- Identitas laporan (sekolah, mapel, kelas, guru) tampil sebagai kop saat dicetak.
- Simpan dan muat proyek (JSON), pengaturan tersimpan otomatis di `localStorage`.
- PWA: bisa dipasang di HP/laptop dan jalan offline.

## Menjalankan
Buka `index.html` di browser, atau `npm start`.

## Tes
```
npm test
```

## Struktur
```
index.html        antarmuka
css/style.css     tampilan
js/curve.js       logika katrol (murni, teruji)
js/app.js         penghubung UI
tests/            tes logika
```

## Menambah metode
Tambahkan entri di `METHODS` pada `js/curve.js` dengan `label`, `desc`, `params`, dan `fn(x, params, stats)`. Form dan tampilan akan menyesuaikan otomatis.

## Deploy otomatis ke GitHub Pages
1. Buat repo baru di GitHub, lalu dorong semua file:
   ```
   git init && git add . && git commit -m "Katrol Nilai"
   git branch -M main
   git remote add origin https://github.com/USERNAME/katrol-nilai.git
   git push -u origin main
   ```
2. Di repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Setiap `push` ke `main`, workflow `.github/workflows/pages.yml` menjalankan tes lalu mempublikasikan situs ke `https://USERNAME.github.io/katrol-nilai/`.
   Pull request hanya menjalankan tes.
