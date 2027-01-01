# Joki Smart 3D 360°

Website statis berbahasa Indonesia. Font, ikon, ilustrasi, dan galeri tersedia secara lokal. Pengunjung perlu koneksi internet untuk membuka WhatsApp atau Instagram.

## Menjalankan web

Ekstrak arsip lebih dulu. Buka file `index.html` dengan peramban. Jika memakai salinan dari repositori situs, berkas web berada di `dist/`. Pastikan semua berkas CSS, JavaScript, dan folder `assets/` tetap berdampingan dengan `index.html`.

## Memperbarui GitHub atau Vercel

1. Simpan cadangan versi lama sebelum mengganti berkas.
2. Salin seluruh isi folder yang memuat `index.html` ke direktori situs di repositori tujuan. Jika proyek lama menggunakan direktori utama, letakkan `index.html` langsung di situ bersama folder `assets/`. Jangan unggah ZIP sebagai halaman.
3. Pertahankan `vercel.json` untuk proyek Vercel. Proyek ini berupa HTML statis tanpa langkah instalasi, build, database, atau kunci API.
4. Tinjau cuplikan portofolio dan dokumentasi pelanggan sebelum membuka akses publik. Periksa pratinjau, formulir, lalu tautan kontak setelah perubahan diterapkan.

## Mengubah isi dan tampilan

- `index.html` memuat bagian beranda, galeri, cara pesan, FAQ, navigasi, dan kontak. Untuk mengganti WhatsApp, cari semua kemunculan nomor pada tautan, teks yang terlihat, dan data terstruktur. Nomor tujuan formulir ada di atribut `action` pada `orderForm`.
- `app.js` mengatur menu, rincian layanan di `offerings`, filter, penampil gambar, validasi, dan format draf WhatsApp. Samakan kunci `data-service` dan nilai pilihan formulir bila menambah layanan.
- `styles.css` memakai variabel `--ink` untuk tulisan dan `--brand` untuk aksen. Teks pada tombol utama memakai `--paper`. Font DM Sans disertai lisensi di `assets/fonts/`.
- `motion.js` menyelaraskan efek gerakan dengan kursor dan sentuhan. Maskot menggunakan 25 tampilan hasil render model 3D dari Blender di `assets/move/`. Tangan, badan, laptop, dan ikon dirender terpisah di `assets/art/`. Pengunjung bisa mengetuk maskot untuk menyapa atau menggesernya untuk mengubah arah tatapan. Tombol jeda tersedia di bagian bawah halaman.
- Saat perangkat meminta pengurangan gerakan, animasi berhenti secara bawaan. Saat mode hemat data terdeteksi, web memakai sudut utama.

## Galeri 360°

- Tekan tombol Putar 360° di bawah maskot. Geser objek untuk melihat sisi lain. Gunakan dua jari atau tombol tambah dan kurang untuk mengubah ukuran. Panah di samping objek berpindah ke miniatur lain.
- Ikon Excel, kode, dan pensil membuka layanan terkait. Kelima pilihan layanan memiliki miniatur sendiri. Memilih layanan dari galeri akan mengisi kolom jenis layanan di formulir konsultasi.
- Di papan ketik, arahkan fokus ke objek lalu gunakan tombol panah untuk memutarnya. Tombol Home mengatur ulang posisi. Esc menutup galeri.
- `experience.css` dan `experience.js` mengatur gerak saat menggulir, presentasi portofolio, dan galeri. `viewer.js` menampilkan geometri di `assets/space/` menggunakan WebGL atau Canvas 2D. Pertahankan nama model dan folder. Gambar pratinjau model berada di `assets/art/mini-*.webp`.

## Kontak dan privasi

WhatsApp 0822 8515 0571 dan Instagram @jokismartt23 mengikuti web asal. Formulir hanya menyusun draf untuk dibuka melalui WhatsApp. Pengunjung mengirim pesan dan melampirkan file di WhatsApp. Situs tidak menyimpan pesanan.
