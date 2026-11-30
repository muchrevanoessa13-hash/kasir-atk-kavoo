/* KAVOO - kasir_riwayat.js — Riwayat Penjualan (sisi kasir)
   Memakai common.js: $, formatRupiah. (common.js dipanggil lebih dulu di html) */

// 1. Data riwayat (contoh). Nanti bisa diganti data dari server.
const HISTORY = [
  { id: 'TRX-2025-001', date: '2025-12-22T12:00', cashier: 'Nailah', items: 20, total: 7000,  method: 'Tunai', status: 'Lunas' },
  { id: 'TRX-2025-002', date: '2025-12-22T12:00', cashier: 'Revano', items: 20, total: 5000,  method: 'Tunai', status: 'Lunas' },
  { id: 'TRX-2025-003', date: '2025-12-22T14:00', cashier: 'Nailah', items: 20, total: 8000,  method: 'QRIS',  status: 'Lunas' },
  { id: 'TRX-2025-004', date: '2025-12-22T14:55', cashier: 'Revano', items: 20, total: 15000, method: 'QRIS',  status: 'Lunas' },
  { id: 'TRX-2025-005', date: '2025-12-22T14:55', cashier: 'Revano', items: 20, total: 18000, method: 'QRIS',  status: 'Lunas' }
];

// Ubah tanggal ISO menjadi dd/mm/yyyy hh:mm
function formatDate(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// 2. Tampilkan tabel (bisa disaring lewat kolom pencarian di header)
function renderHistory(filterText = '') {
  const keyword = filterText.trim().toLowerCase();
  const rows = HISTORY.filter(r => [r.id, r.cashier, r.method].some(v => v.toLowerCase().includes(keyword)));

  $('reportBody').innerHTML = rows.length ? rows.map(r => `
    <tr>
      <td>${r.id}</td>
      <td>${formatDate(r.date)}</td>
      <td>${r.cashier}</td>
      <td class="is-right">${r.items}</td>
      <td class="is-right">${formatRupiah(r.total)}</td>
      <td>${r.method}</td>
      <td class="is-center"><span class="badge">${r.status}</span></td>
      <td class="is-center">
        <button class="report__action" type="button" data-view="${r.id}" aria-label="Lihat ${r.id}"><svg class="icon"><use href="#i-eye"/></svg></button>
        <button class="report__action" type="button" data-print="${r.id}" aria-label="Cetak ${r.id}"><svg class="icon"><use href="#i-print"/></svg></button>
      </td>
    </tr>`).join('') : '<tr><td colspan="8" style="text-align:center; padding:24px; color:#6b6b6b;">Tidak ada data ditemukan</td></tr>';

  $('reportInfo').textContent = rows.length ? `Menampilkan 1 - ${rows.length} dari ${rows.length} data` : 'Tidak ada data';
}

// 3. Tombol mata = lihat ringkasan, tombol printer = cetak struk
$('reportBody').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.print) window.print();
  if (btn.dataset.view) {
    const r = HISTORY.find(x => x.id === btn.dataset.view);
    alert(`${r.id}\nKasir: ${r.cashier}\nTotal: ${formatRupiah(r.total)}\nMetode: ${r.method}`);
  }
});

$('searchInput').addEventListener('input', (e) => renderHistory(e.target.value));
renderHistory();
