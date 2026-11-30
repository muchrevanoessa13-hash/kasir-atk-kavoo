# Kavoo - Aplikasi Kasir Toko ATK (HTML, CSS, JavaScript)

## Struktur folder
```
kavoo/
├── index.html        -> pintu masuk (otomatis membuka html/login.html)
├── html/             -> 13 halaman
├── css/              -> 13 file style (satu per halaman)
├── js/               -> 15 file script (common.js + promo_data.js dipakai bersama)
└── img/              -> BUAT SENDIRI (lihat bagian "Gambar")
```

## Cara menjalankan
1. Salin folder ini ke `htdocs` XAMPP, mis. `htdocs/kavoo`.
2. Jalankan Apache, lalu buka `http://localhost/kavoo/`.
3. Jangan dibuka dengan klik dua kali pada file (perubahan promo bisa tidak terbaca halaman lain).

## Alur halaman
```
Login Admin (login.html) ──"Masuk sebagai Kasir"──► Login Kasir (kasir_login.html)
      │ email + sandi valid                              │ email + sandi valid
      ▼                                                  ▼
Dashboard (admin)                                  Transaksi Kasir
 ├ Kelola Profil     ├ Kelola Pengguna              ├ Pendaftaran Member
 ├ Pelanggan         ├ Produk                       └ Riwayat Pesanan
 ├ Kelola Promo      ├ Transaksi
 └ Laporan
Keluar (admin) ► login.html            Keluar (kasir) ► kasir_login.html
Login Kasir ──"Masuk sebagai Admin"──► Login Admin
```
Login hanya memeriksa isian (email berformat benar, sandi tidak kosong); belum ada pengecekan ke database.

## Kelola Promo dan diskon otomatis
Halaman **Kelola Promo** (admin) mengatur promo: nama, minimal belanja, diskon (%), status Aktif/Nonaktif.
Di halaman **Transaksi** (admin dan kasir) diskon dihitung otomatis dari promo:
- hanya promo **Aktif**;
- subtotal harus **>= minimal belanja** promo;
- jika beberapa promo terpenuhi, dipakai yang **diskonnya terbesar** (tidak ditumpuk);
- label berubah sesuai promo, mis. `Diskon (10%)` saat belanja Rp3.000.000.

Promo bawaan: Rp50.000 = 1%, Rp100.000 = 2%, Rp500.000 = 5%, Rp1.000.000 = 7%, Rp3.000.000 = 10%.
Data promo disimpan di `localStorage` lewat `js/promo_data.js`.

## Gambar (folder img/)
Letakkan file berikut (nama dan lokasi harus sama):
- `img/logo-kavoo.png`, `img/ilustrasi-login.png`, `img/ilustrasi-login-kasir.png`
- `img/produk/` : `bulpoin-kokoro.jpg`, `hvs-a4.jpg`, `tinta-epson-003.jpg`, `tinta-epson-664.jpg`, `penggaris-joyko.jpg`, `tipex-kertas.jpg`, `penghapus-joyko.jpg`

## Catatan
- Selain promo, data (produk, pengguna, member, riwayat) hanya hidup selama halaman terbuka; penyimpanan permanen butuh database/backend.
- Bagian 1-6 setiap file CSS (reset, kerangka, header, sidebar) sengaja identik agar sidebar tidak bergeser; kalau diubah, ubah di semua file CSS.
# kasir-atk-kavoo
# kasir-atk-kavoo
# kasir-atk-kavoo
