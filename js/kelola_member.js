/* =========================================================
   KAVOO - kelola_member.js
   Logika halaman: Data Member (Pelanggan).
   Memakai fungsi dari common.js: $, formatRupiah, downloadCSV, menu sidebar.
   (common.js harus dipanggil lebih dulu di file html)
   ========================================================= */

// =========================================================
// 1. DATA MEMBER & STATE
// =========================================================
let members = [
  { id: 1, name: 'Budi Santoso', phone: '0876789876', points: 400, joined: '2026-09-12' },
  { id: 2, name: 'Budi Santoso', phone: '0876789876', points: 400, joined: '2026-09-12' },
  { id: 3, name: 'Budi Santoso', phone: '0876789876', points: 400, joined: '2026-09-12' },
  { id: 4, name: 'Budi Santoso', phone: '0876789876', points: 400, joined: '2026-09-12' }
];

// Nomor ID untuk data baru
let nextId = 5;
// ID data yang sedang diubah (null = mode tambah)
let editingId = null;

// Angka dasar dari data lama supaya kartu statistik sama dengan desain (30 / 12 / 3.000)
const BASE_STATS = { total: 26, thisMonth: 12, points: 1400 };

// Ubah '2026-09-12' menjadi '12/09/2026'
const formatDate = (iso) => iso.split('-').reverse().join('/');

// =========================================================
// 2. RENDER TABEL & STATISTIK
// =========================================================
function renderMembers(filterText = '') {
  const keyword = filterText.trim().toLowerCase();
  const list = members.filter(m => 
    !keyword || m.name.toLowerCase().includes(keyword) || m.phone.includes(keyword)
  );

  $('memberBody').innerHTML = list.length ? list.map(m => `
    <tr>
      <td>${m.name}</td>
      <td>${m.phone}</td>
      <td>${m.points}</td>
      <td>${formatDate(m.joined)}</td>
      <td>
        <span class="row-actions">
          <button class="icon-btn" type="button" data-edit="${m.id}" aria-label="Ubah ${m.name}">
            <svg class="icon"><use href="#i-edit"/></svg>
          </button>
          <button class="icon-btn icon-btn--delete" type="button" data-delete="${m.id}" aria-label="Hapus ${m.name}">
            <svg class="icon"><use href="#i-trash"/></svg>
          </button>
        </span>
      </td>
    </tr>
  `).join('') : `<tr><td colspan="5" style="text-align:center; padding:24px; color:#6b6b6b;">Tidak ada member ditemukan</td></tr>`;

  // Update statistik
  $('statTotal').textContent = BASE_STATS.total + members.length;
  $('statMonth').textContent = BASE_STATS.thisMonth + members.filter(m => m.joined.startsWith('2026-11')).length;
  $('statPoints').textContent = (BASE_STATS.points + members.reduce((sum, m) => sum + m.points, 0)).toLocaleString('id-ID');
  
  $('memberInfo').textContent = list.length ? `Menampilkan 1 - ${list.length} dari ${list.length} data` : 'Tidak ada data';
}

// =========================================================
// 3. MODAL FORM (TAMBAH / UBAH MEMBER)
// =========================================================
function openForm(member) {
  editingId = member ? member.id : null;
  $('formTitle').textContent = member ? 'Ubah Member' : 'Daftar Member';
  $('btnSave').textContent = member ? 'Simpan Perubahan' : 'Daftarkan Member';
  $('fName').value = member ? member.name : '';
  $('fPhone').value = member ? member.phone : '';
  setInvalid('fName', 'nameError', false);
  setInvalid('fPhone', 'phoneError', false);
  $('modalMember').hidden = false;
  $('fName').focus();
}

// Menutup modal form
const closeForm = () => { $('modalMember').hidden = true; };

// Menandai kolom salah: border merah + pesan error muncul
function setInvalid(inputId, errorId, bad) {
  $(inputId).setAttribute('aria-invalid', bad);
  $(errorId).hidden = !bad;
}

// Tombol Tambah membuka form, Batal menutup, tombol Esc juga menutup
$('btnAdd').addEventListener('click', () => openForm(null));
$('btnCancel').addEventListener('click', closeForm);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeForm(); });

// Simpan member (tambah / ubah) setelah semua kolom lolos validasi
$('memberForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('fName').value.trim();
  const phone = $('fPhone').value.trim();

  const nameBad = name === '';
  const phoneBad = phone.replace(/\D/g, '').length < 9;

  setInvalid('fName', 'nameError', nameBad);
  setInvalid('fPhone', 'phoneError', phoneBad);
  if (nameBad || phoneBad) return;

  if (editingId) {
    Object.assign(members.find(m => m.id === editingId), { name, phone });
  } else {
    members.push({
      id: nextId++,
      name,
      phone,
      points: 0,
      joined: new Date().toISOString().slice(0, 10)
    });
  }

  renderMembers($('searchInput').value);
  closeForm();
});

// =========================================================
// 4. EVENT LISTENERS UMUM
// =========================================================
$('memberBody').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.edit) {
    openForm(members.find(m => m.id === +btn.dataset.edit));
  }
  if (btn.dataset.delete && confirm('Hapus member ini?')) {
    members = members.filter(m => m.id !== +btn.dataset.delete);
    renderMembers($('searchInput').value);
  }
});

// Pencarian: data disaring saat mengetik di kolom pencarian header
$('searchInput').addEventListener('input', (e) => renderMembers(e.target.value));

// Inisialisasi awal
renderMembers();
