/* =========================================================
   KAVOO - kasir_transaksi.js
   Logika halaman: Transaksi Kasir (sisi kasir).
   Memakai fungsi dari common.js: $, formatRupiah, downloadCSV, menu sidebar.
   (common.js harus dipanggil lebih dulu di file html)
   ========================================================= */

// =========================================================
// 1. DATA & KONFIGURASI
// =========================================================
// Diskon TIDAK lagi tetap 5%: dihitung otomatis dari aturan promo (js/promo_data.js, diatur di halaman Kelola Promo)
// Data produk dibaca dari kartu <article class="product"> di transaksi.html
// (atribut data-id, data-name, data-price), jadi cukup edit HTML untuk menambah produk.
const PRODUCTS = [...document.querySelectorAll('.product')].map(card => ({
  id: Number(card.dataset.id),
  name: card.dataset.name,
  price: Number(card.dataset.price),
  card
}));

// State Aplikasi
let cart = [
  { id: 1, qty: 1 },
  { id: 2, qty: 1 },
  { id: 3, qty: 1 }
];
let paymentMethod = 'tunai';
let trxNumber = 1245;
let totals = { subtotal: 0, discount: 0, total: 0, points: 0, promo: null };

// Helper DOM & Format
const parseNumber = (text) => Number(String(text).replace(/\D/g, '')) || 0;
const findProduct = (id) => PRODUCTS.find(p => p.id === id);

// =========================================================
// 2. FILTER KATALOG & KERANJANG
// =========================================================
// Pencarian: kartu yang namanya tidak cocok disembunyikan (tag <img> tetap ada di HTML)
function filterProducts(filterText = '') {
  const keyword = filterText.trim().toLowerCase();
  PRODUCTS.forEach(p => { p.card.hidden = !p.name.toLowerCase().includes(keyword); });
}

// Hitung subtotal, diskon member 5%, poin, dan total
function calculateTotals() {
  const subtotal = cart.reduce((sum, item) => sum + findProduct(item.id).price * item.qty, 0);
  const isMember = $('memberPhone').value.replace(/\D/g, '').length >= 10;
  // Diskon otomatis: cari promo aktif yang minimal belanjanya terpenuhi (diskon terbesar menang)
  const promo = findPromoForSubtotal(subtotal, loadPromos());
  const discount = promo ? Math.round(subtotal * promo.discount / 100) : 0;
  const total = subtotal - discount;
  const points = isMember ? Math.floor(total / 1000) : 0;

  return { subtotal, discount, total, points, promo };
}

// Menampilkan isi keranjang dan ringkasan harga
function renderCart() {
  $('cartList').innerHTML = cart.length
    ? cart.map(item => {
        const p = findProduct(item.id);
        return `
          <li class="cart__item">
            <p class="cart__name">${p.name}</p>
            <p class="cart__price">${formatRupiah(p.price)}</p>
            <button class="cart__remove" type="button" data-remove="${item.id}" aria-label="Hapus ${p.name}">
              <svg class="icon"><use href="#i-close"/></svg>
            </button>
            <div class="cart__row">
              <div class="qty">
                <button class="qty__btn" type="button" data-minus="${item.id}" aria-label="Kurangi jumlah">&minus;</button>
                <span class="qty__value">${item.qty}</span>
                <button class="qty__btn" type="button" data-plus="${item.id}" aria-label="Tambah jumlah">+</button>
              </div>
              <span class="cart__subtotal">${formatRupiah(p.price * item.qty)}</span>
            </div>
          </li>
        `;
      }).join('')
    : '<li class="cart__empty">Belum ada produk dipilih</li>';

  totals = calculateTotals();
  $('sumSubtotal').textContent = formatRupiah(totals.subtotal);
  $('sumPoints').textContent = '+' + totals.points;
  $('sumDiscount').textContent = formatRupiah(totals.discount);
  // Label diskon menampilkan persentase promo yang sedang berlaku (nama promo muncul saat kursor diarahkan)
  $('sumDiscountLabel').textContent = totals.promo ? `Diskon (${totals.promo.discount}%)` : 'Diskon';
  $('sumDiscountLabel').title = totals.promo ? totals.promo.name : 'Belum ada promo yang terpenuhi';
  $('sumTotal').textContent = formatRupiah(totals.total);
  $('btnPay').disabled = cart.length === 0;
}

// =========================================================
// 3. ALUR TRANSAKSI & PEMBAYARAN
// =========================================================
function setPaymentMethod(method) {
  paymentMethod = method;
  document.querySelectorAll('.pay__method').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.method === method);
  });

  const isNonCash = method === 'nontunai';
  $('payPaid').disabled = isNonCash;
  $('payPaid').value = formatRupiah(totals.total);
  $('payError').hidden = true;
}

// Buka Modal Pembayaran
$('btnPay').addEventListener('click', () => {
  if (!cart.length) return;
  $('payTotal').textContent = formatRupiah(totals.total);
  setPaymentMethod('tunai');
  $('modalPay').hidden = false;
  $('payPaid').focus();
  $('payPaid').select();
});

// Pilih Tunai / NonTunai
document.querySelectorAll('.pay__method').forEach(btn => {
  btn.addEventListener('click', () => setPaymentMethod(btn.dataset.method));
});

// Format otomatis input Jumlah Dibayar
$('payPaid').addEventListener('input', (e) => {
  e.target.value = formatRupiah(parseNumber(e.target.value));
  $('payError').hidden = true;
});

// Proses Pembayaran -> Buka Modal Berhasil
$('btnProcess').addEventListener('click', () => {
  const paid = paymentMethod === 'tunai' ? parseNumber($('payPaid').value) : totals.total;
  if (paid < totals.total) {
    $('payError').hidden = false;
    return;
  }

  const change = paid - totals.total;
  $('doneId').textContent = '#TRX-' + String(trxNumber++).padStart(6, '0');
  $('doneChange').textContent = 'Kembalian : ' + formatRupiah(change);

  $('modalPay').hidden = true;
  $('modalDone').hidden = false;
});

// Tombol Batal, Print Struk & Selesai
$('btnCancel').addEventListener('click', () => {
  $('modalPay').hidden = true;
});

// Print Struk membuka dialog cetak browser
$('btnPrint').addEventListener('click', () => window.print());

$('btnFinish').addEventListener('click', () => {
  $('modalDone').hidden = true;
  cart = [];
  renderCart();
});

// =========================================================
// 4. EVENT LISTENER UMUM (Keranjang, Pencarian, Navigasi)
// =========================================================
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { add, plus, minus, remove } = btn.dataset;

  if (add) {
    const existing = cart.find(c => c.id === +add);
    existing ? existing.qty++ : cart.push({ id: +add, qty: 1 });
  } else if (plus) {
    cart.find(c => c.id === +plus).qty++;
  } else if (minus) {
    const item = cart.find(c => c.id === +minus);
    if (--item.qty <= 0) cart = cart.filter(c => c !== item);
  } else if (remove) {
    cart = cart.filter(c => c.id !== +remove);
  } else {
    return;
  }
  renderCart();
});

// Tombol Reset mengosongkan keranjang
$('btnReset').addEventListener('click', () => {
  cart = [];
  renderCart();
});

// Isi nomor member -> total dihitung ulang (diskon khusus member)
$('memberPhone').addEventListener('input', renderCart);
// Pencarian: data disaring saat mengetik di kolom pencarian header
$('searchInput').addEventListener('input', (e) => filterProducts(e.target.value));

// Tutup modal pembayaran dengan tombol ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('modalPay').hidden) {
    $('modalPay').hidden = true;
  }
});

// Inisialisasi Awal
filterProducts();
renderCart();
