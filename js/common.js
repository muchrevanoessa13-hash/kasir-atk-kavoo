/* =========================================================
   KAVOO - common.js
   Fungsi BERSAMA untuk semua halaman (kecuali login).
   Dipanggil lebih dulu di html, sebelum js halaman.
   ========================================================= */

// Singkatan untuk document.getElementById, misalnya $('btnAdd')
const $ = (id) => document.getElementById(id);

// Ubah angka menjadi format rupiah: 165300 -> "Rp 165.300"
const formatRupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

// Unduh data tabel sebagai file CSV (dipakai tombol Ekspor Laporan)
function downloadCSV(filename, rows) {
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

// Tombol hamburger: buka / tutup sidebar di tablet & mobile
$('navToggle').addEventListener('click', () => {
  const isOpen = $('nav').classList.toggle('nav--open');
  $('navToggle').setAttribute('aria-expanded', isOpen);
});
