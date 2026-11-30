/* =========================================================
   KAVOO - dashboard.js
   Logika halaman: Dashboard Penjualan.
   Memakai fungsi dari common.js: $, formatRupiah, downloadCSV, menu sidebar.
   (common.js harus dipanggil lebih dulu di file html)
   ========================================================= */

// =========================================================
// 1. DATA ANALITIK & PERINGKAT
// =========================================================
const DASHBOARD_DATA = {
  harian: {
    sales: 875000,
    trx: 30,
    items: 70,
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    line: [187, 306, 238, 74, 210, 215, 181],
    pie: [34, 33, 33],
    bestSellers: [
      { name: 'Bulpoin Gel kenko', qty: '30 Terjual' },
      { name: 'Bulpoin Kokoro', qty: '28 Terjual' },
      { name: 'Tinta Epson 664 Black', qty: '10 Terjual' }
    ],
    lowStock: [
      { name: 'Penghapus Joyko', qty: '4 stok' },
      { name: 'Bulpoin Kokoro', qty: '5 stok' },
      { name: 'Tinta Epson 664 Black', qty: '5 stok' }
    ]
  },
  mingguan: {
    sales: 5120000,
    trx: 182,
    items: 410,
    labels: ['Mg 1', 'Mg 2', 'Mg 3', 'Mg 4'],
    line: [1180, 1420, 1260, 1260],
    pie: [35, 32, 33],
    bestSellers: [
      { name: 'Bulpoin Kokoro', qty: '145 Terjual' },
      { name: 'HVS A4', qty: '92 Terjual' },
      { name: 'Bulpoin Gel kenko', qty: '88 Terjual' }
    ],
    lowStock: [
      { name: 'Penghapus Joyko', qty: '4 stok' },
      { name: 'Bulpoin Kokoro', qty: '5 stok' },
      { name: 'Tinta Epson 664 Black', qty: '5 stok' }
    ]
  },
  bulanan: {
    sales: 21400000,
    trx: 760,
    items: 1730,
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    line: [4200, 5300, 4700, 5600, 5100, 6100, 5800],
    pie: [36, 32, 32],
    bestSellers: [
      { name: 'HVS A4', qty: '520 Terjual' },
      { name: 'Bulpoin Kokoro', qty: '480 Terjual' },
      { name: 'Tinta Epson 003 Black', qty: '215 Terjual' }
    ],
    lowStock: [
      { name: 'Penghapus Joyko', qty: '4 stok' },
      { name: 'Bulpoin Kokoro', qty: '5 stok' },
      { name: 'Tinta Epson 664 Black', qty: '5 stok' }
    ]
  }
};

// =========================================================
// 2. GRAFIK GARIS & DIAGRAM LINGKARAN (SVG)
// =========================================================
function niceStep(max) {
  const raw = max / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  return [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw);
}

// Menggambar grafik garis memakai SVG
function drawLineChart(labels, values) {
  const W = 588, H = 330, L = 84, R = 56, T = 48, B = 50;
  const plotW = W - L - R;
  const plotH = H - T - B;
  const step = niceStep(Math.max(...values));
  const yMax = step * 4;
  const x = (i) => L + i * (plotW / (values.length - 1));
  const y = (v) => H - B - (v / yMax) * plotH;

  let svg = '';
  for (let i = 0; i <= 4; i++) {
    const val = i * step;
    svg += `<line x1="${L}" x2="${W - R}" y1="${y(val)}" y2="${y(val)}" stroke="#e3e3e3"/>`;
    svg += `<text x="${L - 12}" y="${y(val) + 4}" text-anchor="end">${val}</text>`;
  }

  svg += labels.map((label, i) =>
    `<text x="${x(i)}" y="${H - B + 18}" text-anchor="middle">${label}</text>`
  ).join('');

  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  svg += `<polyline fill="none" stroke="#8a7cf5" stroke-width="2" points="${points}"/>`;
  svg += values.map((v, i) =>
    `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#fff" stroke="#8a7cf5" stroke-width="2"/>`
  ).join('');

  $('lineChart').innerHTML = svg;
}

// Menggambar diagram lingkaran (3 irisan) memakai SVG
function drawPieChart(parts) {
  const cx = 194, cy = 162, rx = 128, ry = 112;
  const colors = ['#1de2ac', '#5a47f0', '#ff948a'];
  const sum = parts.reduce((a, b) => a + b, 0);
  let angle = -120;
  let svg = '';

  const point = (deg) => [
    cx + rx * Math.cos(deg * Math.PI / 180),
    cy + ry * Math.sin(deg * Math.PI / 180)
  ];

  parts.forEach((part, i) => {
    const sweep = (part / sum) * 360;
    const [x1, y1] = point(angle);
    const [x2, y2] = point(angle + sweep);
    const largeArc = sweep > 180 ? 1 : 0;
    svg += `<path d="M${cx} ${cy} L${x1} ${y1} A${rx} ${ry} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${colors[i]}"/>`;
    angle += sweep;
  });

  // Garis penunjuk & label seperti desain
  svg += `
    <polyline fill="none" stroke="#1de2ac" stroke-width="1.2" points="266,64 282,46 304,46"/>
    <text x="308" y="49">Total</text>
    <text x="308" y="64">penjualan</text>

    <line x1="66" y1="162" x2="46" y2="162" stroke="#ff948a" stroke-width="1.2"/>
    <text x="4" y="165">produk</text>
    <text x="4" y="180">Terjual</text>

    <polyline fill="none" stroke="#5a47f0" stroke-width="1.2" points="264,258 282,276 302,276"/>
    <text x="306" y="280">Total transaksi.</text>
  `;

  $('pieChart').innerHTML = svg;
}

// =========================================================
// 3. RENDER HALAMAN & EKSPOR CSV
// =========================================================
function renderRanks(listId, items) {
  $(listId).innerHTML = items.map((item, idx) => `
    <li class="rank__item">
      <span class="rank__name"><span class="rank__num">${idx + 1}</span>${item.name}</span>
      <span class="rank__value">${item.qty}</span>
    </li>
  `).join('');
}

// Menampilkan semua data sesuai periode terpilih (angka, grafik, peringkat)
function renderDashboard(period) {
  const data = DASHBOARD_DATA[period];
  $('statSales').textContent = data.sales.toLocaleString('id-ID');
  $('statTrx').textContent = data.trx;
  $('statItems').textContent = data.items;

  drawLineChart(data.labels, data.line);
  drawPieChart(data.pie);
  renderRanks('bestSellersList', data.bestSellers);
  renderRanks('lowStockList', data.lowStock);
}

// =========================================================
// 4. EVENT LISTENERS
// =========================================================
$('periode').addEventListener('change', (e) => renderDashboard(e.target.value));

// Tombol Ekspor Laporan: unduh data sebagai file CSV
$('btnExport').addEventListener('click', () => {
  const period = $('periode').value;
  const d = DASHBOARD_DATA[period];
  downloadCSV(`laporan-dashboard-${period}.csv`, [
    ['Periode', 'Total Penjualan', 'Total Transaksi', 'Produk Terjual'],
    [period.toUpperCase(), d.sales, d.trx, d.items]
  ]);
});

// Filter pencarian pada daftar peringkat
$('searchInput').addEventListener('input', (e) => {
  const keyword = e.target.value.trim().toLowerCase();
  const data = DASHBOARD_DATA[$('periode').value];
  renderRanks('bestSellersList', data.bestSellers.filter(i => i.name.toLowerCase().includes(keyword)));
  renderRanks('lowStockList', data.lowStock.filter(i => i.name.toLowerCase().includes(keyword)));
});

// Inisialisasi awal (Harian)
renderDashboard('harian');
