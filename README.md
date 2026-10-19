# JokiSmart | Website siap Vercel

Website statis **JokiSmart** menggunakan HTML, CSS, dan JavaScript. Tidak ada database, login, backend, maupun dependensi NPM.

## Fitur
- Desain desktop dan mobile yang responsif, transisi UI/UX, navigasi sticky, menu ponsel.
- Tombol WhatsApp dan Instagram yang langsung membuka kontak resmi.
- Formulir order otomatis membuat pesan WhatsApp dari data yang diisi, tanpa menyimpan data di server.
- Portofolio dari gambar asli yang disediakan, filter jenis hasil, tombol tampilkan lainnya, pratinjau gambar.
- Testimoni berupa potongan chat asli yang dipilih untuk menjaga privasi; bukti transfer telah diburamkan secara permanen dan diberi watermark JOKI SMART pada tampilannya.
- FAQ interaktif, SEO dasar, pratinjau sosial Open Graph, dan aksesibilitas dasar.

## Deploy ke Vercel

1. Ekstrak file ZIP dan unggah isi folder `JokiSmart-Web` ke repositori GitHub baru (atau gunakan folder proyek ini langsung di Vercel CLI).
2. Masuk ke [vercel.com/new](https://vercel.com/new) dan **Import Git Repository**.
3. Pada **Framework Preset**, pilih **Other**. **Root Directory** arahkan ke folder yang berisi `index.html`, `app.js`, dan `styles.css`.
4. Biarkan **Build Command** kosong, **Output Directory** kosong/default. Klik **Deploy**.
5. Website langsung aktif di alamat `.vercel.app`.

Alternatif: pakai Vercel CLI pada direktori ini (`npx vercel --prod`) dan ikuti instruksinya. Tidak memerlukan `.env`.

## Menjalankan secara lokal

Gunakan server statis lokal di folder ini, contohnya:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`. Anda juga dapat membuka `index.html` secara langsung, tetapi server lokal lebih konsisten.

## Mengedit konten

- Nomor WhatsApp saat ini: **082285150571** (format link: `6282285150571`).
- Instagram: **@jokismartt23**.
- Ubah tulisan halaman di `index.html`.
- Ubah daftar portofolio/testimoni di awal `app.js` dan gambar di folder `assets`.
- Ubah warna dan desain di `styles.css`.
- Semua file gambar yang tampil di website sudah berupa **versi publik yang telah dipilih/diredaksi**, bukan file unggahan mentah.

## Penting tentang privasi

Berkas asli dari pelanggan tidak dimasukkan ke paket website. Bukti transaksi diburamkan secara permanen dan hanya cuplikan percakapan aman yang digunakan. Untuk unggahan baru, periksa kembali nama, nomor telepon, rekening, NIM, QR pembayaran, nomor referensi, dan detail lain sebelum dipublikasikan.

## Keterbatasan

Website ini **tidak menyimpan pesanan**. Saat pengguna mengirim formulir, browser membuka chat WhatsApp dengan pesan siap kirim. File tugas dikirim pengguna secara langsung melalui WhatsApp.
