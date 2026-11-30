/* =========================================================
   KAVOO - kelola_pengguna.js
   Logika halaman: Daftar Pengguna.
   Memakai fungsi dari common.js: $, formatRupiah, downloadCSV, menu sidebar.
   (common.js harus dipanggil lebih dulu di file html)
   ========================================================= */

// =========================================================
// 1. DATA PENGGUNA & STATE
// =========================================================
let users = [
  { id: 1, name: 'Revano Essa',     login: 'revano13',  role: 'Admin', active: true },
  { id: 2, name: 'Nayla Zahra',     login: 'naylaaa',   role: 'Admin', active: true },
  { id: 3, name: 'Rasyid efendi',   login: 'Rasyiddd',  role: 'Kasir', active: true },
  { id: 4, name: 'Galih pratama',   login: 'Galih02',   role: 'Kasir', active: true },
  { id: 5, name: 'Luqman haryanto', login: 'Luqmann10', role: 'Kasir', active: true }
];

// Nomor ID untuk data baru
let nextId = 6;
// ID data yang sedang diubah (null = mode tambah)
let editingId = null;
// Domain email tetap untuk akun login
const DOMAIN = '@gmail.com';

// =========================================================
// 2. RENDER TABEL PENGGUNA
// =========================================================
function renderUsers(filterText = '') {
  const keyword = filterText.trim().toLowerCase();
  const list = users.filter(u =>
    !keyword ||
    u.name.toLowerCase().includes(keyword) ||
    u.login.toLowerCase().includes(keyword) ||
    u.role.toLowerCase().includes(keyword)
  );

  $('userBody').innerHTML = list.length ? list.map(u => `
    <tr>
      <td>${u.name}</td>
      <td>${u.login}<span class="user-table__domain">${DOMAIN}</span></td>
      <td>${u.role}</td>
      <td>
        <button type="button" data-status="${u.id}" aria-label="Ubah status ${u.name}">
          <span class="badge ${u.active ? '' : 'badge--off'}">${u.active ? 'Aktif' : 'Nonaktif'}</span>
        </button>
      </td>
      <td>
        <span class="row-actions">
          <button class="icon-btn" type="button" data-edit="${u.id}" aria-label="Ubah ${u.name}">
            <svg class="icon"><use href="#i-edit"/></svg>
          </button>
          <button class="icon-btn icon-btn--delete" type="button" data-delete="${u.id}" aria-label="Hapus ${u.name}">
            <svg class="icon"><use href="#i-trash"/></svg>
          </button>
        </span>
      </td>
    </tr>
  `).join('') : `<tr><td colspan="5" style="text-align:center; padding:24px; color:#6b6b6b;">Tidak ada pengguna ditemukan</td></tr>`;
}

// =========================================================
// 3. MODAL FORM (DAFTAR / UBAH AKUN)
// =========================================================
function setInvalid(inputId, errorId, bad) {
  $(inputId).setAttribute('aria-invalid', bad);
  $(errorId).hidden = !bad;
}

// Membuka modal form: kosong untuk tambah, terisi untuk ubah
function openForm(user) {
  editingId = user ? user.id : null;
  $('formTitle').textContent = user ? 'Ubah Akun Kasir' : 'Daftar Akun Kasir';
  $('btnSave').textContent = user ? 'Simpan Perubahan' : 'Simpan Akun Kasir';
  $('fName').value = user ? user.login : '';
  $('fPassword').value = '';
  $('fPassword').placeholder = user ? 'Kosongkan jika tidak diubah' : '......';
  $('fRole').value = user ? user.role : '';
  [['fName', 'nameError'], ['fPassword', 'passwordError'], ['fRole', 'roleError']].forEach(([i, e]) => setInvalid(i, e, false));
  $('modalUser').hidden = false;
  $('fName').focus();
}

// Menutup modal form
const closeForm = () => { $('modalUser').hidden = true; };

// Tombol Tambah membuka form, Batal menutup, tombol Esc juga menutup
$('btnAdd').addEventListener('click', () => openForm(null));
$('btnCancel').addEventListener('click', closeForm);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeForm(); });

// Simpan akun (tambah / ubah) setelah semua kolom lolos validasi
$('userForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const login = $('fName').value.trim().replace(/\s+/g, '').replace(/@.*$/, '');
  const password = $('fPassword').value;
  const role = $('fRole').value;

  const bad = {
    name: login === '',
    password: editingId ? (password !== '' && password.length < 6) : password.length < 6,
    role: role === ''
  };

  setInvalid('fName', 'nameError', bad.name);
  setInvalid('fPassword', 'passwordError', bad.password);
  setInvalid('fRole', 'roleError', bad.role);
  if (Object.values(bad).some(Boolean)) return;

  if (editingId) {
    const user = users.find(u => u.id === editingId);
    Object.assign(user, { login, role });
  } else {
    users.push({
      id: nextId++,
      name: login.charAt(0).toUpperCase() + login.slice(1),
      login,
      role,
      active: true
    });
  }

  renderUsers($('searchInput').value);
  closeForm();
});

// =========================================================
// 4. EVENT LISTENERS UMUM
// =========================================================
$('userBody').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const d = btn.dataset;
  if (d.status) {
    const u = users.find(x => x.id === +d.status);
    u.active = !u.active;
    renderUsers($('searchInput').value);
  }
  if (d.edit) {
    openForm(users.find(x => x.id === +d.edit));
  }
  if (d.delete && confirm('Hapus pengguna ini?')) {
    users = users.filter(x => x.id !== +d.delete);
    renderUsers($('searchInput').value);
  }
});

// Pencarian: data disaring saat mengetik di kolom pencarian header
$('searchInput').addEventListener('input', (e) => renderUsers(e.target.value));

// Inisialisasi awal
renderUsers();
