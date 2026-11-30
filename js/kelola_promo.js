/* =========================================================
   KAVOO - kelola_promo.js
   Logika halaman: Daftar Promo (tambah, ubah, hapus, aktif/nonaktif, cari).
   Memakai fungsi dari common.js ($, formatRupiah) dan promo_data.js (loadPromos, savePromos).
   (common.js harus dipanggil lebih dulu di file html)
   ========================================================= */

// =========================================================
// 1. DATA PROMO & STATE
// =========================================================
// Daftar promo dibaca dari data bersama (promo_data.js)
let promos = loadPromos();

// Nomor ID untuk promo baru
let nextId = promos.reduce((max, p) => Math.max(max, p.id), 0) + 1;
// ID promo yang sedang diubah (null = mode tambah)
let editingId = null;

// Rupiah tanpa spasi seperti di desain: 50000 -> "Rp50.000"
const rupiah = (n) => formatRupiah(n).replace('Rp ', 'Rp');

// =========================================================
// 2. RENDER TABEL PROMO
// =========================================================
function renderPromos(filterText = '') {
  const keyword = filterText.trim().toLowerCase();
  const list = promos.filter(p => !keyword || p.name.toLowerCase().includes(keyword));

  $('promoBody').innerHTML = list.length ? list.map(p => `
    <tr>
      <td>${p.name}</td>
      <td>${rupiah(p.min)}</td>
      <td>${p.discount}%</td>
      <td>
        <button type="button" data-status="${p.id}" aria-label="Ubah status ${p.name}">
          <span class="badge ${p.active ? '' : 'badge--off'}">${p.active ? 'Aktif' : 'Nonaktif'}</span>
        </button>
      </td>
      <td>
        <span class="row-actions">
          <button class="icon-btn" type="button" data-edit="${p.id}" aria-label="Ubah ${p.name}">
            <svg class="icon"><use href="#i-edit"/></svg>
          </button>
          <button class="icon-btn icon-btn--delete" type="button" data-delete="${p.id}" aria-label="Hapus ${p.name}">
            <svg class="icon"><use href="#i-trash"/></svg>
          </button>
        </span>
      </td>
    </tr>
  `).join('') : `<tr><td colspan="5" style="text-align:center; padding:24px; color:#6b6b6b;">Tidak ada promo ditemukan</td></tr>`;
}

// =========================================================
// 3. MODAL FORM (TAMBAH / UBAH PROMO)
// =========================================================
// Menandai kolom salah: border merah + pesan error muncul
function setInvalid(inputId, errorId, bad) {
  $(inputId).setAttribute('aria-invalid', bad);
  $(errorId).hidden = !bad;
}

// Membuka modal form: kosong untuk tambah, terisi untuk ubah
function openForm(promo) {
  editingId = promo ? promo.id : null;
  $('formTitle').textContent = promo ? 'Ubah promo' : 'Tambah promo';
  $('btnSave').textContent = promo ? 'Simpan Perubahan' : 'Simpan Promo';
  $('fName').value = promo ? promo.name : '';
  $('fMin').value = promo ? promo.min : '';
  $('fDiscount').value = promo ? promo.discount : '';
  [['fName', 'nameError'], ['fMin', 'minError'], ['fDiscount', 'discountError']].forEach(([i, e]) => setInvalid(i, e, false));
  $('modalPromo').hidden = false;
  $('fName').focus();
}

// Menutup modal form
const closeForm = () => { $('modalPromo').hidden = true; };

// Tombol Tambah membuka form, Batal menutup, tombol Esc juga menutup
$('btnAdd').addEventListener('click', () => openForm(null));
$('btnCancel').addEventListener('click', closeForm);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeForm(); });

// Simpan promo (tambah / ubah) setelah semua kolom lolos validasi
$('promoForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('fName').value.trim();
  const min = parseFloat($('fMin').value);
  const discount = parseFloat($('fDiscount').value);

  const bad = {
    name: name === '',
    min: isNaN(min) || min < 0,
    discount: isNaN(discount) || discount < 1 || discount > 100
  };

  setInvalid('fName', 'nameError', bad.name);
  setInvalid('fMin', 'minError', bad.min);
  setInvalid('fDiscount', 'discountError', bad.discount);
  if (Object.values(bad).some(Boolean)) return;

  if (editingId) {
    Object.assign(promos.find(p => p.id === editingId), { name, min, discount });
  } else {
    promos.push({ id: nextId++, name, min, discount, active: true });
  }

  savePromos(promos);
  renderPromos($('searchInput').value);
  closeForm();
});

// =========================================================
// 4. EVENT LISTENERS UMUM
// =========================================================
// Tombol status, ubah & hapus di dalam tabel (event delegation)
$('promoBody').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const d = btn.dataset;
  if (d.status) {
    const p = promos.find(x => x.id === +d.status);
    p.active = !p.active;
    savePromos(promos);
    renderPromos($('searchInput').value);
  }
  if (d.edit) {
    openForm(promos.find(x => x.id === +d.edit));
  }
  if (d.delete && confirm('Hapus promo ini?')) {
    promos = promos.filter(x => x.id !== +d.delete);
    savePromos(promos);
    renderPromos($('searchInput').value);
  }
});

// Pencarian: promo disaring saat mengetik di kolom pencarian header
$('searchInput').addEventListener('input', (e) => renderPromos(e.target.value));

renderPromos();
