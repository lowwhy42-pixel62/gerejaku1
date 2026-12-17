# GerejaKu – Sistem Informasi Gereja

Web statis (tanpa proses build) + Firebase Authentication & Firestore.

## Mode demo
Selama `js/config.js` belum diisi, aplikasi memakai data contoh yang tersimpan di browser.
- Admin : admin@gerejaku.test / admin123
- Jemaat: jemaat@gerejaku.test / jemaat123
Akun demo ini TIDAK ada di Firebase.

## A. Siapkan Firebase
1. Buka https://console.firebase.google.com > Add project.
2. Build > Authentication > Get started > aktifkan **Email/Password**.
3. Build > Firestore Database > Create database (production mode, lokasi asia-southeast2 / Jakarta).
4. Tab **Rules**: hapus isinya, tempel seluruh isi `firestore.rules`, klik **Publish**.
5. Project settings > Your apps > ikon Web `</>` > daftarkan, salin `firebaseConfig` ke `js/config.js`.

## B. Hosting di Vercel
1. Buat repository GitHub, unggah semua isi folder ini (`index.html` harus di paling luar).
2. https://vercel.com > Add New > Project > pilih repository.
3. Framework Preset: **Other**. Build Command dan Output Directory dikosongkan. Klik Deploy.
4. Di Firebase: Authentication > Settings > Authorized domains > tambahkan domain Vercel Anda.

## C. Buat admin pertama
1. Buka web > Login > Login Jemaat > Daftar akun baru.
2. Firebase Console > Firestore > koleksi `users` > dokumen akun Anda > ubah `role` menjadi `admin`.
3. Muat ulang web, atau keluar lalu Login Admin.
4. Akun admin ikut tercatat di Data Jemaat; hapus bila tidak perlu.
5. (Opsional) Pengaturan > Isi data contoh, hanya untuk mencoba.

## Catatan
- Siapa pun bisa mendaftar sebagai jemaat dan membaca pengumuman serta data pelayanan.
  Data jemaat lain dan keuangan gereja tidak bisa dibaca oleh jemaat.
- Jika jemaat sudah didata admin lalu mendaftar sendiri: Pengaturan > Akun Pengguna > pilih data yang benar,
  kemudian hapus data ganda di Data Jemaat.
- Ganti gambar gereja dengan foto asli: timpa `assets/gereja.svg`, atau ganti path-nya di `css/style.css` dan `js/panel.js`.
- Unggah foto belum tersedia (Firebase Storage memerlukan paket berbayar Blaze).
