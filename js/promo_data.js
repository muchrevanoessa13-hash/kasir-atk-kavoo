/* =========================================================
   KAVOO - promo_data.js
   Data & aturan promo yang DIPAKAI BERSAMA oleh:
   - halaman Kelola Promo (kelola_promo.js)  -> tambah / ubah / hapus promo
   - halaman Transaksi (transaksi.js, kasir_transaksi.js) -> diskon otomatis
   Data disimpan di localStorage browser supaya perubahan di Kelola Promo
   langsung terbaca di halaman Transaksi. (Jalankan lewat XAMPP / localhost.)
   ========================================================= */

// Kunci penyimpanan di localStorage
const PROMO_STORAGE_KEY = 'kavoo_promos';

// Promo bawaan (dipakai pertama kali, atau bila localStorage tidak tersedia)
const DEFAULT_PROMOS = [
  { id: 1, name: 'Promo hemat 1',  min: 50000,   discount: 1,  active: true },
  { id: 2, name: 'Promo hemat 2',  min: 100000,  discount: 2,  active: true },
  { id: 3, name: 'Promo belanja',  min: 500000,  discount: 5,  active: true },
  { id: 4, name: 'Promo grosir',   min: 1000000, discount: 7,  active: true },
  { id: 5, name: 'Promo borongan', min: 3000000, discount: 10, active: true }
];

// Ambil daftar promo (dari localStorage, atau promo bawaan)
function loadPromos() {
  try {
    const saved = localStorage.getItem(PROMO_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (err) {
    // localStorage diblokir browser: pakai promo bawaan
  }
  return DEFAULT_PROMOS.map(p => ({ ...p }));
}

// Simpan daftar promo setelah ditambah / diubah / dihapus
function savePromos(list) {
  try {
    localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    // gagal menyimpan: perubahan hanya berlaku selama halaman terbuka
  }
}

// Aturan diskon otomatis:
// 1) hanya promo yang AKTIF,
// 2) subtotal belanja harus >= minimal belanja promo,
// 3) bila beberapa promo terpenuhi, dipakai yang diskonnya TERBESAR (tidak ditumpuk).
function findPromoForSubtotal(subtotal, promos) {
  let best = null;
  promos.forEach(p => {
    if (p.active && subtotal >= p.min && (!best || p.discount > best.discount)) {
      best = p;
    }
  });
  return best;
}
