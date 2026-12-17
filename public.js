import { api, DEMO } from './db.js';
import { $, $$, esc, tgl, today, urut, mendatang, logo, toast, aman, modal, pengaturanGereja, item } from './ui.js';

let timer;
export async function beranda(el, user) {
  const [g, jadwal, agenda, berita] = await Promise.all([pengaturanGereja(), api.list('jadwal'), api.list('agenda'), api.list('berita')]);
  const slides = [
    ['Bertumbuh dalam Iman,<br>Melayani dengan <em>Kasih</em>', g.tentang],
    ['Gereja yang Hidup,<br>Gereja yang <em>Bertumbuh</em>', `“${g.ayat}” (${g.sumber})`],
    ['Selamat Datang di<br><em>Rumah Tuhan</em>', 'Mari beribadah dan bersekutu bersama kami.']
  ];
  const nav = [['home','Beranda'],['tentang','Tentang Kami'],['jadwal','Jadwal Ibadah'],['kegiatan','Kegiatan'],['berita','Berita'],['kontak','Kontak']];
  const kartu = (a, sub) => a.length ? a.map(x => `<article class="card"><small>${tgl(x.tanggal)}${x.jam?' • '+esc(x.jam)+' WIB':''}</small><h3>${esc(x.nama||x.judul)}</h3><p>${esc(sub(x))}</p></article>`).join('') : '<p class="empty">Belum ada informasi.</p>';
  el.innerHTML = `
  <header class="topnav">${logo()}
    <button class="burger" aria-label="Menu">☰</button>
    <nav>${nav.map(([id,t])=>`<button data-go="${id}">${t}</button>`).join('')}
      <button id="cari">🔍 Cari</button>
      <a class="pill" href="${user ? '#/'+user.role : '#/login'}">👤 ${user ? 'Dashboard' : 'Login'}</a></nav>
  </header>
  <section class="hero" id="home"><div><h1></h1><p></p>
    <button class="btn gold" data-go="jadwal">Jadwal Ibadah →</button> <button class="btn ghost" data-go="tentang">Tentang Kami</button></div>
    <button class="arrow l" aria-label="Sebelumnya">‹</button><button class="arrow r" aria-label="Berikutnya">›</button>
    <div class="dots">${slides.map((_,i)=>`<button aria-label="Slide ${i+1}"></button>`).join('')}</div></section>
  <div class="quick">${[['📅','Jadwal Ibadah','Lihat jadwal ibadah terbaru','jadwal'],['✨','Kegiatan Gereja','Ikuti kegiatan pelayanan','kegiatan'],['📰','Berita Terbaru','Informasi seputar gereja','berita'],['📞','Hubungi Kami','Kami siap melayani Anda','kontak']]
    .map(([i,t,s,go])=>`<button class="card" data-go="${go}">${item(i,t,s)}</button>`).join('')}</div>
  <main class="site">
    <section id="tentang"><h2>Tentang Kami</h2><p>${esc(g.tentang)}</p></section>
    <section id="jadwal"><h2>Jadwal Ibadah</h2><div class="grid">${kartu(mendatang(jadwal), x=>`${x.tempat||''} · ${x.pelayan||''}`)}</div></section>
    <section id="kegiatan"><h2>Kegiatan Gereja</h2><div class="grid">${kartu(mendatang(agenda), x=>x.deskripsi||x.tempat)}</div></section>
    <section id="berita"><h2>Berita Terbaru</h2><div class="grid">${kartu(urut(berita,'tanggal',true).slice(0,6), x=>x.isi)}</div></section>
    <section id="kontak"><h2>Hubungi Kami</h2><div class="grid two">
      <div class="card"><p>📍 ${esc(g.alamat)}</p><p>📞 ${esc(g.telp)}</p><p>✉️ ${esc(g.email)}</p></div>
      <form class="card" id="pesan"><label>Nama<input name="nama" required maxlength="100"></label><label>Email / No. HP<input name="kontak" required maxlength="100"></label><label>Pesan<textarea name="isi" required maxlength="2000" rows="4"></textarea></label><button class="btn">Kirim Pesan</button></form>
    </div></section>
  </main>
  <footer>© ${new Date().getFullYear()} ${esc(g.nama)}${DEMO?' · Mode demo':''}</footer>`;

  let n = 0;
  const show = i => { n = (i+slides.length)%slides.length; const h = $('.hero h1', el); if (!h) return;
    h.innerHTML = slides[n][0]; $('.hero p', el).textContent = slides[n][1];
    $$('.dots button', el).forEach((d,j)=>d.classList.toggle('on', j===n)); };
  show(0); clearInterval(timer); timer = setInterval(()=>show(n+1), 6000);
  $('.arrow.l', el).onclick = () => show(n-1);
  $('.arrow.r', el).onclick = () => show(n+1);
  $$('.dots button', el).forEach((d,i)=>d.onclick=()=>show(i));
  $('.burger', el).onclick = () => $('.topnav nav', el).classList.toggle('open');
  $$('[data-go]', el).forEach(b => b.onclick = () => { $('.topnav nav', el).classList.remove('open'); $('#'+b.dataset.go).scrollIntoView({behavior:'smooth'}); });
  $('#cari', el).onclick = () => {
    const all = [...jadwal, ...agenda, ...berita];
    const d = modal('Cari informasi', '<input id="q" placeholder="Ketik kata kunci…"><div id="hasil"></div>');
    $('#q', d).oninput = e => { const q = e.target.value.toLowerCase().trim();
      $('#hasil', d).innerHTML = !q ? '' : all.filter(x=>JSON.stringify([x.nama,x.judul,x.isi,x.deskripsi,x.tempat]).toLowerCase().includes(q))
        .map(x=>item('🔎', x.nama||x.judul, `${tgl(x.tanggal)} ${x.isi||x.deskripsi||x.tempat||''}`)).join('') || '<p class="empty">Tidak ditemukan.</p>'; };
  };
  $('#pesan', el).onsubmit = aman(async e => { e.preventDefault(); const f = e.target;
    await api.set('pesan', null, { ...Object.fromEntries(new FormData(f)), tanggal: today() }); f.reset(); toast('Pesan terkirim. Terima kasih!'); });
}

export async function login(el, mode) {
  const g = await pengaturanGereja();
  const pilih = !mode, daftar = mode === 'daftar';
  el.innerHTML = `<div class="loginpage">
    <div class="brand">${logo()}<blockquote>“${esc(g.ayat)}”<br>(${esc(g.sumber)})</blockquote></div>
    <div class="panel">
      <h2>${daftar?'Daftar Akun Jemaat':'Login ke Sistem'}</h2>
      ${pilih ? `<p>Pilih jenis akun untuk melanjutkan</p><div class="grid two">
        <div class="card center"><i class="big">🛡️</i><h3>Login Admin</h3><small>Pengelola sistem gereja</small><a class="btn" href="#/login/admin">Masuk →</a></div>
        <div class="card center"><i class="big">👥</i><h3>Login Jemaat</h3><small>Akses informasi jemaat</small><a class="btn light" href="#/login/jemaat">Masuk →</a></div></div>`
      : `<form>${daftar?'<label>Nama lengkap<input name="nama" required maxlength="100"></label>':`<p>Login sebagai <b>${mode==='admin'?'Admin':'Jemaat'}</b></p>`}
        <label>Email<input name="email" type="email" required autocomplete="email"></label>
        <label>Kata sandi<input name="pass" type="password" required minlength="6" autocomplete="${daftar?'new-password':'current-password'}"></label>
        <button class="btn">${daftar?'Daftar':'Masuk'}</button></form>
        <p class="links">${daftar?'':'<button id="lupa">Lupa kata sandi?</button>'}${mode==='jemaat'?'<a href="#/login/daftar">Daftar akun baru</a>':''}<a href="#/login">← Kembali</a></p>
        ${DEMO&&!daftar?`<p class="note">Mode demo: ${mode}@gerejaku.test / ${mode}123</p>`:''}`}
      <p class="links"><a href="#/">Ke beranda</a></p>
    </div>
    <p class="slogan">Gereja yang Hidup,<br>Gereja yang Bertumbuh</p></div>`;
  const f = $('form', el);
  if (f) f.onsubmit = aman(async e => { e.preventDefault();
    const v = Object.fromEntries(new FormData(f)), b = $('button.btn', f); b.disabled = true;
    try {
      if (daftar) await api.register(v.nama.trim(), v.email.trim(), v.pass);
      else { sessionStorage.setItem('mau', mode); await api.login(v.email.trim(), v.pass); }
    } finally { b.disabled = false; } });
  const lupa = $('#lupa', el);
  if (lupa) lupa.onclick = aman(async () => { const e = f.email.value.trim(); if (!e) return toast('Isi email dulu', true); await api.reset(e); toast('Tautan reset dikirim ke email.'); });
}
