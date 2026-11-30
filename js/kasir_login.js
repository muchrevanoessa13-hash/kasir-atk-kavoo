// =========================================================
// JS LOGIN: validasi sederhana + tampilkan/sembunyikan sandi
// =========================================================
const form = document.getElementById('loginForm');
const email = document.getElementById('email');
const password = document.getElementById('password');

// Tombol mata: ganti type input antara password <-> text
document.getElementById('togglePassword').addEventListener('click', (e) => {
  const hidden = password.type === 'password';
  password.type = hidden ? 'text' : 'password';
  e.currentTarget.setAttribute('aria-label', hidden ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
});

// Menampilkan / menyembunyikan pesan error pada satu kolom
function setError(input, errorId, show) {
  input.setAttribute('aria-invalid', show);
  document.getElementById(errorId).hidden = !show;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  const passOk = password.value.trim() !== '';
  setError(email, 'emailError', !emailOk);
  setError(password, 'passwordError', !passOk);

  // Jika semua valid, admin diarahkan ke Dashboard
  if (emailOk && passOk) window.location.href = 'kasir_transaksi.html';
});
