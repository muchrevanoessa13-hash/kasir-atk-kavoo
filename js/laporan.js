
// 1. DATA LAPORAN PENJUALAN
// =========================================================
const REPORTS_DATA = [
  { id: 'TRX-2025-001', date: '2025-12-22T12:00', cashier: 'Nailah', items: 20, total: 7000,  method: 'Tunai', status: 'Lunas' },
  { id: 'TRX-2025-002', date: '2025-12-22T12:00', cashier: 'Revano', items: 20, total: 5000,  method: 'Tunai', status: 'Lunas' },
  { id: 'TRX-2025-003', date: '2025-12-22T14:00', cashier: 'Nailah', items: 20, total: 8000,  method: 'QRIS',  status: 'Lunas' },
  { id: 'TRX-2025-004', date: '2025-12-22T14:55', cashier: 'Revano', items: 20, total: 15000, method: 'QRIS',  status: 'Lunas' },
  { id: 'TRX-2025-005', date: '2025-12-22T14:55', cashier: 'Revano', items: 20, total: 18000, method: 'QRIS',  status: 'Lunas' }
];

// Satu hari dalam milidetik (untuk filter periode)
const DAY = 24 * 60 * 60 * 1000;
// Rentang hari tiap periode laporan
const RANGE_DAYS = { harian: 1, mingguan: 7, bulanan: 31 };

// Ubah tanggal ISO menjadi dd/mm/yyyy hh:mm
function formatDate(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// Mengambil data sesuai periode (dihitung mundur dari transaksi terbaru)
function getFilteredReports() {
  const latest = Math.max(...REPORTS_DATA.map(r => new Date(r.date)));
  const days = RANGE_DAYS[$('periode').value];
  return REPORTS_DATA.filter(r => latest - new Date(r.date) < days * DAY);
}

// =========================================================
// 2. RENDER TABEL LAPORAN
// =========================================================
function renderReports(filterText = '') {
  const keyword = filterText.trim().toLowerCase();
  const rows = getFilteredReports().filter(r => 
    r.id.toLowerCase().includes(keyword) || 
    r.cashier.toLowerCase().includes(keyword) || 
    r.method.toLowerCase().includes(keyword)
  );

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
        <button class="report__action" type="button" data-view="${r.id}" aria-label="Lihat ${r.id}">
          <svg class="icon"><use href="#i-eye"/></svg>
        </button>
        <button class="report__action" type="button" data-print="${r.id}" aria-label="Cetak ${r.id}">
          <svg class="icon"><use href="#i-print"/></svg>
        </button>
      </td>
    </tr>
  `).join('') : `<tr><td colspan="8" style="text-align:center; padding: 24px; color:#6b6b6b;">Tidak ada data ditemukan</td></tr>`;

  $('reportInfo').textContent = rows.length
    ? `Menampilkan 1 - ${rows.length} dari ${rows.length} data`
    : 'Tidak ada data pada periode ini';
}

// =========================================================
// 3. EVENT LISTENERS
// =========================================================
$('reportBody').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.print) window.print();
  if (btn.dataset.view) {
    const r = REPORTS_DATA.find(x => x.id === btn.dataset.view);
    alert(`Detail Transaksi:\nID: ${r.id}\nKasir: ${r.cashier}\nTotal: ${formatRupiah(r.total)}\nMetode: ${r.method}`);
  }
});

$('periode').addEventListener('change', () => renderReports($('searchInput').value));
// Pencarian: data disaring saat mengetik di kolom pencarian header
$('searchInput').addEventListener('input', (e) => renderReports(e.target.value));

// Tombol Ekspor Laporan: unduh data sebagai file CSV
$('btnExport').addEventListener('click', () => {
  const header = ['No. Transaksi', 'Tanggal/Jam', 'Kasir', 'Total item', 'Total pembayaran', 'Metode bayar', 'Status'];
  const rows = getFilteredReports().map(r => [r.id, formatDate(r.date), r.cashier, r.items, r.total, r.method, r.status]);
  downloadCSV('laporan-penjualan.csv', [header, ...rows]);
});

// Inisialisasi awal
renderReports();
