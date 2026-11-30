/* KAVOO - kasir_member.js — Pendaftaran Member (sisi kasir)
   Memakai common.js: $ dan menu hamburger. (common.js dipanggil lebih dulu di html) */

// Daftar member yang didaftarkan selama halaman terbuka (contoh; belum disimpan ke server)
const MEMBERS = [];

// Tampilkan / sembunyikan pesan error pada satu kolom
function setInvalid(inputId, errorId, bad) {
  $(inputId).setAttribute('aria-invalid', bad);
  $(errorId).hidden = !bad;
}

// Tombol Daftarkan Member: cek isian dulu, baru simpan
$('memberForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('fName').value.trim();
  const phone = $('fPhone').value.replace(/[^\d+]/g, '');
  const nameBad = name === '';
  const phoneBad = phone.replace(/\D/g, '').length < 9;

  setInvalid('fName', 'nameError', nameBad);
  setInvalid('fPhone', 'phoneError', phoneBad);
  if (nameBad || phoneBad) return;

  MEMBERS.push({ name, phone, joined: new Date().toISOString().slice(0, 10) });
  alert(`Member "${name}" berhasil didaftarkan.`);
  $('memberForm').reset();
  $('fName').focus();
});
