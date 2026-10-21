# Jokismartt · Editorial Website

Website portofolio statis berbasis HTML, CSS dan Vanilla JavaScript, tanpa database.

## Struktur

- `index.html`: Konten, metadata SEO, galeri dan formulir
- `styles.css`: Desain responsif, palet dan animasi hover
- `app.js`: Menu, filter portofolio, pembesaran gambar, dan penyusunan pesan WhatsApp
- `assets/portfolio/`: Screenshot pekerjaan terpilih
- `assets/testimonials/`: Dokumentasi percakapan serta transaksi yang sebelumnya sudah disamarkan
- `assets/og-cover.png`: Gambar berbagi media sosial
- `vercel.json`: Pengaturan Vercel dan header dasar

## Publikasi di Vercel

1. Ekstrak ZIP dan masuk ke folder `Jokismartt-Editorial`.
2. Unggah SEMUA isinya ke root repository GitHub, termasuk `assets/`, bukan ZIP atau `index.html` saja.
3. Buka vercel.com/new lalu **Import** repository.
4. Framework Preset: **Other**. Build command kosong. Output directory `.` jika diminta.
5. Deploy. Website tidak memerlukan environment variable ataupun database.

## Menjalankan lokal

Buka `index.html` melalui browser, atau dari folder proyek jalankan `python -m http.server 8000` lalu buka `http://localhost:8000/`.

## Pengaturan kontak

WhatsApp: `6282285150571` dan Instagram: `jokismartt23`. Jika berubah, ubah URL di `index.html` serta konstanta `CONTACT` di `app.js`.

## Pengaturan SEO

**PENTING**: Setelah mempunyai domain publik, tambahkan `<link rel="canonical" href="https://domain-anda.example/">` ke `<head>` menggunakan alamat asli milik Anda. Ubah `og:image` menjadi URL absolut dari gambar `assets/og-cover.png`. Belum ada canonical agar tidak mengarahkan mesin pencari ke domain contoh.

## Privasi & integritas

Cuplikan testimoni dan bukti transaksi berasal dari arsip yang sudah disensor pada proyek sebelumnya. Periksa kembali setiap gambar sebelum website dibuka untuk publik. Jangan unggah ZIP asli percakapan atau transaksi pelanggan ke repository publik. Form order tidak mengirim data ke server. Pengunjung meninjau pesan di WhatsApp sebelum mengirimnya.

## Catatan

Tidak ada angka proyek/pelanggan, rating, atau kutipan yang dibuat-buat. Portofolio menggunakan gambar lokal dari arsip dan bisa dibuka dalam galeri.


## Tema warna revisi
Tema Bright Blue & Green mengikuti referensi pengguna: hero biru #0C7FE8, navigasi putih, CTA hijau #44D75D, latar konten putih dan biru muda. Seluruh interaksi dan struktur konten tetap sama.
