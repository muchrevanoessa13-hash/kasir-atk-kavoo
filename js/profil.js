/* =========================================================
   KAVOO - profil.js
   Logika halaman: Informasi Akun (Kelola Profil).
   Memakai fungsi dari common.js: $, formatRupiah, downloadCSV, menu sidebar.
   (common.js harus dipanggil lebih dulu di file html)
   ========================================================= */

// =========================================================
// 1. STATE & HELPER
// =========================================================
const editableInputs = ['pName', 'pEmail', 'pPassword', 'pPhone'].map(id => document.getElementById(id));
let isLocked = true;

// Mengunci / membuka kolom data akun
function setLocked(locked) {
  isLocked = locked;
  editableInputs.forEach(input => { input.readOnly = locked; });
  $('photoInput').disabled = locked;
  $('btnSave').disabled = locked;
  $('btnUnlock').textContent = locked ? 'Buka Akses Ubah Data' : 'Kunci Data';
  if (!locked) $('pName').focus();
}

// =========================================================
// 2. EVENT LISTENERS
// =========================================================
$('btnUnlock').addEventListener('click', () => setLocked(!isLocked));

// Menandai kolom salah: border merah + pesan error muncul
function setInvalid(inputId, errorId, bad) {
  $(inputId).setAttribute('aria-invalid', bad);
  $(errorId).hidden = !bad;
}

// Simpan perubahan profil setelah semua kolom lolos validasi
$('profileForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (isLocked) return;

  const bad = {
    name: $('pName').value.trim() === '',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('pEmail').value.trim()),
    password: $('pPassword').value.length < 6,
    phone: $('pPhone').value.replace(/\D/g, '').length < 9
  };

  setInvalid('pName', 'nameError', bad.name);
  setInvalid('pEmail', 'emailError', bad.email);
  setInvalid('pPassword', 'passwordError', bad.password);
  setInvalid('pPhone', 'phoneError', bad.phone);

  if (Object.values(bad).some(Boolean)) return;

  setLocked(true);
  alert('Perubahan berhasil disimpan.');
});

// Pratinjau foto profil yang dipilih
$('photoInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  $('photoPreview').src = URL.createObjectURL(file);
  $('photoPreview').hidden = false;
  $('photoText').textContent = file.name;
});
