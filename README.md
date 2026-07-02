# Yaya Shop — Katalog E-commerce

Website katalog responsif untuk Yaya Shop, sentra industri tas anyam jali dari Sambit, Ponorogo.

## Menjalankan

Jalankan server statis dari folder proyek:

```bash
python3 -m http.server 4173
```

Buka `http://localhost:4173`. Dashboard owner tersedia di `http://localhost:4173/owner-yaya/`.

Login demo:

- Email: `owner@yayashop.id`
- Password: `yayashop123`

Pada preview lokal, katalog dan keranjang memakai penyimpanan browser. Setelah dipasang di Vercel, katalog menggunakan Cloudinary sebagai penyimpanan foto sekaligus metadata produk.

## Deploy ke Vercel + Cloudinary

1. Buat akun Cloudinary dan salin Cloud name, API key, serta API secret.
2. Impor proyek ini ke Vercel.
3. Tambahkan Environment Variables berikut di pengaturan proyek Vercel:

   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
   - `OWNER_EMAIL`
   - `OWNER_PASSWORD`

4. Deploy ulang setelah environment variables tersimpan.
5. Buka `/owner-yaya`, masuk memakai nilai `OWNER_EMAIL` dan `OWNER_PASSWORD`, lalu unggah produk pertama.

API secret dan password hanya digunakan oleh Vercel Functions dan tidak dikirim ke kode publik.
