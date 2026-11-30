/* =========================================================
   KAVOO - produk.js
   Logika halaman: Manajemen Produk.
   Memakai fungsi dari common.js: $, formatRupiah, downloadCSV, menu sidebar.
   (common.js harus dipanggil lebih dulu di file html)
   ========================================================= */

// =========================================================
// 1. DATA PRODUK & STATE
// =========================================================
let products = [
  { id: 1,  name: 'Bulpoin KOKORO',        category: 'Alat Tulis', buy: 2500,  sell: 3000,  stock: 20 },
  { id: 2,  name: 'Bulpoin Gel Kenko',     category: 'Alat Tulis', buy: 2500,  sell: 3000,  stock: 20 },
  { id: 3,  name: 'Penggaris Joyko 20 cm', category: 'Alat Tulis', buy: 2500,  sell: 3000,  stock: 20 },
  { id: 4,  name: 'Penghapus Joyko',       category: 'Alat Tulis', buy: 2500,  sell: 3000,  stock: 20 },
  { id: 5,  name: 'Tipex Kertas',          category: 'Alat Tulis', buy: 5500,  sell: 7000,  stock: 20 },
  { id: 6,  name: 'HVS A4 70 gr',          category: 'Kertas',     buy: 48000, sell: 55000, stock: 20 },
  { id: 7,  name: 'Tinta Epson 003 Black', category: 'Tinta',      buy: 90000, sell: 102000, stock: 20 },
  { id: 8,  name: 'Tinta Epson 664 Black', category: 'Tinta',      buy: 98000, sell: 112000, stock: 20 },
  { id: 9,  name: 'Bulpoin KOKORO',        category: 'Alat Tulis', buy: 2500,  sell: 3000,  stock: 20 },
  { id: 10, name: 'Bulpoin KOKORO',        category: 'Alat Tulis', buy: 2500,  sell: 3000,  stock: 20 },
  { id: 11, name: 'Bulpoin KOKORO',        category: 'Alat Tulis', buy: 2500,  sell: 3000,  stock: 20 },
  { id: 12, name: 'Bulpoin KOKORO',        category: 'Alat Tulis', buy: 2500,  sell: 3000,  stock: 20 }
];

// ID data yang sedang diubah (null = mode tambah)
let editingId = null;
// Nomor ID untuk data baru
let nextId = 13;

// =========================================================
// 2. RENDER TABEL & KATEGORI
// =========================================================
function fillCategories() {
  const current = $('categoryFilter').value;
  const cats = [...new Set(products.map(p => p.category))];
  $('categoryFilter').innerHTML = '<option value="">Semua Kategori</option>' +
    cats.map(c => `<option value="${c}">${c}</option>`).join('');
  $('categoryFilter').value = cats.includes(current) ? current : '';
}

// Menampilkan produk dari data (bisa disaring lewat pencarian)
function renderProducts(filterText = '') {
  const cat = $('categoryFilter').value;
  const keyword = filterText.trim().toLowerCase();

  let list = products.filter(p => {
    const matchCat = !cat || p.category === cat;
    const matchKeyword = !keyword || p.name.toLowerCase().includes(keyword) || p.category.toLowerCase().includes(keyword);
    return matchCat && matchKeyword;
  });

  $('productBody').innerHTML = list.length ? list.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${p.name}</td>
      <td>${p.category}</td>
      <td>${formatRupiah(p.buy)}</td>
      <td>${formatRupiah(p.sell)}</td>
      <td>${p.stock}</td>
      <td>
        <span class="product-table__action">
          <button class="icon-btn" type="button" data-edit="${p.id}" aria-label="Ubah ${p.name}">
            <svg class="icon"><use href="#i-edit"/></svg>
          </button>
          <button class="icon-btn icon-btn--delete" type="button" data-delete="${p.id}" aria-label="Hapus ${p.name}">
            <svg class="icon"><use href="#i-trash"/></svg>
          </button>
        </span>
      </td>
    </tr>
  `).join('') : `<tr><td colspan="7" style="text-align:center; padding:24px; color:#6b6b6b;">Tidak ada produk ditemukan</td></tr>`;

  $('productCount').textContent = `${products.length} Produk tersedia`;
}

// =========================================================
// 3. MODAL FORM (TAMBAH / UBAH)
// =========================================================
const fields = { name: $('fName'), stock: $('fStock'), buy: $('fBuy'), sell: $('fSell') };

// Membuka modal form: kosong untuk tambah, terisi untuk ubah
function openForm(product) {
  editingId = product ? product.id : null;
  $('formTitle').textContent = product ? 'Ubah Produk' : 'Tambah Produk Baru';
  fields.name.value = product ? product.name : '';
  fields.stock.value = product ? product.stock : '';
  fields.buy.value = product ? product.buy : '';
  fields.sell.value = product ? product.sell : '';
  Object.values(fields).forEach(f => f.setAttribute('aria-invalid', 'false'));
  $('fPreview').hidden = true;
  $('fImage').value = '';
  $('modalProduct').hidden = false;
  fields.name.focus();
}

// Menutup modal form
const closeForm = () => { $('modalProduct').hidden = true; };

// Tombol Tambah membuka form, Batal menutup, tombol Esc juga menutup
$('btnAdd').addEventListener('click', () => openForm(null));
$('btnCancel').addEventListener('click', closeForm);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeForm(); });

// Pratinjau gambar yang dipilih pada form
$('fImage').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  $('fPreview').src = URL.createObjectURL(file);
  $('fPreview').hidden = false;
});

// Simpan produk (tambah / ubah) setelah semua kolom lolos validasi
$('productForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = {
    name: fields.name.value.trim(),
    stock: Number(fields.stock.value),
    buy: Number(fields.buy.value),
    sell: Number(fields.sell.value)
  };

  const invalid = { name: !data.name, stock: fields.stock.value === '', buy: !data.buy, sell: !data.sell };
  Object.keys(fields).forEach(k => fields[k].setAttribute('aria-invalid', invalid[k]));
  if (Object.values(invalid).some(Boolean)) return;

  if (editingId) {
    Object.assign(products.find(p => p.id === editingId), data);
  } else {
    products.push({ id: nextId++, category: 'Alat Tulis', ...data });
  }

  fillCategories();
  renderProducts($('searchInput').value);
  closeForm();
});

// =========================================================
// 4. EVENT LISTENERS UMUM
// =========================================================
$('productBody').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.edit) {
    openForm(products.find(p => p.id === +btn.dataset.edit));
  }
  if (btn.dataset.delete && confirm('Hapus produk ini?')) {
    products = products.filter(p => p.id !== +btn.dataset.delete);
    fillCategories();
    renderProducts($('searchInput').value);
  }
});

// Filter kategori produk
$('categoryFilter').addEventListener('change', () => renderProducts($('searchInput').value));
// Pencarian: data disaring saat mengetik di kolom pencarian header
$('searchInput').addEventListener('input', (e) => renderProducts(e.target.value));

// Inisialisasi awal
fillCategories();
renderProducts();
