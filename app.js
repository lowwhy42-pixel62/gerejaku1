import { api, ready } from './db.js';
import { $, toast } from './ui.js';
import { beranda, login } from './public.js';
import { panel } from './panel.js';

let user = null, seq = 0;
try { if (localStorage.getItem('gelap') === '1') document.documentElement.classList.add('dark'); } catch {}

async function route() {
  const no = ++seq;
  const [a = '', b] = location.hash.replace(/^#\/?/, '').split('/');
  const el = document.createElement('div');
  $('#modal').close();
  try {
    if (a === 'admin' || a === 'jemaat') {
      if (!user) return void (location.hash = '#/login');
      if (user.role !== a) return void (location.hash = '#/' + user.role);
    }
    if (a === 'login' && user) return void (location.hash = '#/' + user.role);
    // render di elemen baru; hanya navigasi terakhir yang ditampilkan
    const show = () => { if (no === seq) { $('#app').replaceChildren(el); window.scrollTo(0,0); } };
    if (a === 'admin' || a === 'jemaat') { await panel(el, user, b || 'dashboard', route); show(); }
    else if (a === 'login') { await login(el, b); show(); }
    else { $('#app').replaceChildren(el); await beranda(el, user); }
  } catch (e) {
    console.error(e);
    if (no === seq) $('#app').innerHTML = '<p class="loading">Gagal memuat data. Periksa konfigurasi Firebase dan firestore.rules, lalu muat ulang.</p>';
  }
}

try {
  await ready;
  addEventListener('hashchange', route);
  api.onAuth(u => {
    user = u;
    const mau = sessionStorage.getItem('mau'); sessionStorage.removeItem('mau');
    if (u && mau && mau !== u.role) toast(`Akun ini terdaftar sebagai ${u.role}.`, true);
    if (u && location.hash.startsWith('#/login')) location.hash = '#/' + u.role; else route();
  });
} catch (e) {
  console.error(e);
  $('#app').innerHTML = '<p class="loading">Tidak dapat terhubung ke Firebase. Periksa internet dan js/config.js.</p>';
}
