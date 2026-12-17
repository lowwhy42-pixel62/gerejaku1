import { api, DEMO } from './db.js';
import { $, $$, esc, tgl, rp, today, urut, mendatang, logo, toast, aman, modal, formModal, input, table, csv, pengaturanGereja, item } from './ui.js';
import { contoh } from './seed.js';

const MENU = {
  admin: [['dashboard','🏠','Dashboard'],['jemaat','👥','Data Jemaat'],['jadwal','📅','Jadwal Ibadah'],['pelayanan','🧩','Pelayanan'],['keuangan','💰','Keuangan Gereja'],['agenda','🗓️','Agenda Gereja'],['absensi','✅','Absensi'],['surat','✉️','Surat Gereja'],['pengumuman','📢','Pengumuman'],['berita','📰','Berita'],['pesan','💬','Pesan Masuk'],['laporan','📊','Laporan'],['pengaturan','⚙️','Pengaturan']],
  jemaat: [['dashboard','🏠','Dashboard'],['profil','👤','Profil Saya'],['jadwal','📅','Jadwal Ibadah'],['pengumuman','📢','Pengumuman'],['agenda','🗓️','Agenda Gereja'],['keuangan','💰','Keuangan Saya'],['kehadiran','✅','Riwayat Kehadiran'],['pengaturan','⚙️','Pengaturan']]
};
const JEMAAT_FIELDS = [['nama','Nama lengkap'],['jk','Jenis kelamin','select',['Pria','Wanita']],['tglLahir','Tanggal lahir','date',{optional:1}],['telp','No. HP','tel',{optional:1}],['email','Email','email',{optional:1}],['alamat','Alamat','textarea']];

// modul CRUD generik: judul, kolom tabel, isian form
const CRUD = {
  jemaat: { fields:[...JEMAAT_FIELDS, ['status','Status','select',['Aktif','Baru','Pindah','Nonaktif']]], cols:['nama','jk','telp','alamat','status'], sort:'nama' },
  jadwal: { fields:[['nama','Nama ibadah'],['tanggal','Tanggal','date'],['jam','Jam','time'],['tempat','Tempat'],['pelayan','Pelayan Firman','text',{optional:1}]], cols:['nama','tanggal','jam','tempat','pelayan'] },
  pelayanan: { fields:[['nama','Nama pelayanan'],['koordinator','Koordinator'],['jadwal','Jadwal latihan / tugas','text',{optional:1}],['anggota','Jumlah anggota','number',{optional:1}],['keterangan','Keterangan','textarea']], cols:['nama','koordinator','jadwal','anggota','keterangan'], sort:'nama' },
  keuangan: { fields:[['tanggal','Tanggal','date'],['jenis','Jenis','select',['Pemasukan','Pengeluaran']],['kategori','Kategori','select',['Persembahan','Perpuluhan','Donasi','Operasional','Diakonia','Lainnya']],['jumlah','Jumlah (Rp)','number'],['jemaatId','Atas nama jemaat','select',[]],['keterangan','Keterangan','text',{optional:1}]], cols:['tanggal','jenis','kategori','jumlah','jemaatId','keterangan'], desc:1 },
  agenda: { fields:[['judul','Judul'],['tanggal','Tanggal','date'],['jam','Jam','time'],['tempat','Tempat'],['deskripsi','Deskripsi (tampil publik)','textarea']], cols:['judul','tanggal','jam','tempat'] },
  surat: { fields:[['nomor','Nomor surat'],['tanggal','Tanggal','date'],['perihal','Perihal'],['tujuan','Kepada'],['isi','Isi surat','textarea'],['penanda','Penanda tangan']], cols:['nomor','tanggal','perihal','tujuan'], desc:1 },
  pengumuman: { fields:[['judul','Judul'],['tanggal','Tanggal','date'],['isi','Isi (hanya untuk yang login)','textarea']], cols:['tanggal','judul','isi'], desc:1 },
  berita: { fields:[['judul','Judul'],['tanggal','Tanggal','date'],['isi','Isi (tampil publik)','textarea']], cols:['tanggal','judul','isi'], desc:1 }
};

export async function panel(el, user, page, refresh) {
  const admin = user.role === 'admin';
  const menu = MENU[user.role];
  if (!menu.some(m => m[0] === page)) page = 'dashboard';
  const info = urut(await api.list('pengumuman'), 'tanggal', true);
  let seen = ''; try { seen = localStorage.getItem('baca-'+user.id) || ''; } catch {}
  const pesan = admin ? await api.list('pesan') : [];
  const baru = [...info, ...pesan].filter(x => (x.tanggal||'') > seen).length;

  el.innerHTML = `<div class="shell ${user.role}">
    <aside>${logo()}<nav>${menu.map(([k,i,t])=>`<a href="#/${user.role}/${k}" class="${k===page?'on':''}"><i>${i}</i>${t}</a>`).join('')}</nav>
      <label class="switch">Mode Gelap <input type="checkbox" id="gelap" ${document.documentElement.classList.contains('dark')?'checked':''}></label></aside>
    <div class="veil"></div>
    <div class="content">
      <div class="bar"><button class="icon burger" aria-label="Menu">☰</button>
        ${admin?`<input id="carimenu" list="menus" placeholder="🔍 Cari menu…"><datalist id="menus">${menu.map(m=>`<option value="${m[2]}">`).join('')}</datalist>`
        :`<div><b>Halo, ${esc(user.nama)} 👋</b><small>Selamat datang di akun jemaat Anda</small></div>`}
        <span class="grow"></span>
        <button class="icon" id="bell" aria-label="Notifikasi">🔔${baru?`<sup>${baru}</sup>`:''}</button>
        <button class="user" id="akun"><span class="ava">${esc((user.nama||'?')[0].toUpperCase())}</span><span class="nm">${esc(user.nama)}</span> ▾</button></div>
      ${DEMO?'<p class="note">Mode demo — data hanya tersimpan di browser ini. Isi js/config.js untuk memakai Firebase.</p>':''}
      <main></main></div></div>`;

  const main = $('main', el);
  $('.burger', el).onclick = () => $('.shell', el).classList.toggle('open');
  $('.veil', el).onclick = () => $('.shell', el).classList.remove('open');
  $('#gelap', el).onchange = e => { document.documentElement.classList.toggle('dark', e.target.checked); try { localStorage.setItem('gelap', e.target.checked?'1':'0'); } catch {} };
  const cari = $('#carimenu', el);
  if (cari) cari.onchange = () => { const m = menu.find(m => m[2].toLowerCase().includes(cari.value.toLowerCase())); m ? location.hash = `#/${user.role}/${m[0]}` : toast('Menu tidak ditemukan', true); };
  $('#bell', el).onclick = () => {
    modal('Notifikasi', [...pesan.map(p=>item('💬','Pesan dari '+p.nama, tgl(p.tanggal))), ...info.slice(0,8).map(p=>item('📢',p.judul,tgl(p.tanggal)))].join('') || '<p class="empty">Tidak ada notifikasi.</p>');
    try { localStorage.setItem('baca-'+user.id, today()); } catch {} $('#bell sup', el)?.remove();
  };
  $('#akun', el).onclick = () => {
    const d = modal(user.nama, `<p>${esc(user.email)} · ${user.role}</p><p><a class="btn light" href="#/">Lihat beranda</a> <button class="btn" id="keluar">Keluar</button></p>`);
    $('#keluar', d).onclick = aman(async () => { d.close(); location.hash = '#/'; await api.logout(); });
  };

  const ctx = { main, user, admin, info, pesan, refresh };
  if (admin && CRUD[page]) return crud(ctx, page, menu.find(m=>m[0]===page)[2]);
  await (admin ? ADMIN : JEMAAT)[page](ctx);
}

async function crud({ main, refresh }, key, judul) {
  const c = CRUD[key];
  const data = urut(await api.list(key), c.sort || 'tanggal', c.desc);
  let fields = c.fields, nama = {};
  if (key === 'keuangan') {
    const j = urut(await api.list('jemaat'), 'nama');
    j.forEach(x => nama[x.id] = x.nama);
    fields = fields.map(f => f[0]==='jemaatId' ? [f[0],f[1],'select',[['','— Umum —'], ...j.map(x=>[x.id,x.nama])]] : f);
  }
  const label = k => fields.find(f=>f[0]===k)[1].replace(/ \(.*/,'');
  const fmt = (k,v) => k==='tanggal' ? tgl(v) : k==='jumlah' ? rp(v) : k==='jemaatId' ? (nama[v]||'Umum') : String(v??'').length > 70 ? v.slice(0,70)+'…' : (v || '-');
  main.innerHTML = `<div class="card"><div class="head"><h2>${judul}</h2><input id="f" placeholder="Cari…"><button class="btn light" id="ex">⬇ CSV</button><button class="btn" id="add">+ Tambah</button></div><div id="t"></div></div>`;
  const draw = q => {
    const rows = data.filter(x => c.cols.map(k=>fmt(k,x[k])+' '+x[k]).join(' ').toLowerCase().includes(q));
    $('#t', main).innerHTML = table([...c.cols.map(label), 'Aksi'], rows.map(x => [...c.cols.map(k=>esc(fmt(k,x[k]))),
      `<span class="acts">${key==='surat'?`<button data-print="${esc(x.id)}" title="Cetak">🖨️</button>`:''}<button data-edit="${esc(x.id)}" title="Ubah">✏️</button><button data-del="${esc(x.id)}" title="Hapus">🗑️</button></span>`]));
  };
  draw('');
  $('#f', main).oninput = e => draw(e.target.value.toLowerCase());
  $('#ex', main).onclick = () => csv(key+'.csv', [c.cols.map(label), ...data.map(x=>c.cols.map(k=>k==='jemaatId'?fmt(k,x[k]):x[k]))]);
  const edit = x => formModal((x?'Ubah ':'Tambah ')+judul, fields, x||{}, async v => {
    if (v.jumlah !== undefined) v.jumlah = Number(v.jumlah);
    await api.set(key, x?.id, v); await refresh();
  });
  $('#add', main).onclick = () => edit();
  $('#t', main).onclick = aman(async e => {
    const b = e.target.closest('button'); if (!b) return;
    const x = data.find(d => d.id === (b.dataset.edit || b.dataset.del || b.dataset.print));
    if (b.dataset.edit) edit(x);
    else if (b.dataset.del && confirm(`Hapus "${x.nama||x.judul||x.perihal||x.keterangan||x.kategori}"?`)) { await api.del(key, x.id); toast('Dihapus'); await refresh(); }
    else if (b.dataset.print) cetakSurat(x);
  });
}

async function cetakSurat(s) {
  const g = await pengaturanGereja();
  const d = modal('Pratinjau Surat', `<div class="printable surat"><h2>${esc(g.nama)}</h2><p class="c">${esc(g.alamat)} · ${esc(g.telp)}</p><hr><p>Nomor: ${esc(s.nomor)}<br>Perihal: ${esc(s.perihal)}<br>Tanggal: ${tgl(s.tanggal)}</p><p>Kepada Yth.<br>${esc(s.tujuan)}</p><p class="pre">${esc(s.isi)}</p><p class="ttd">Hormat kami,<br><br><br><br>${esc(s.penanda)}</p></div><button class="btn" id="pr">Cetak / Simpan PDF</button>`);
  $('#pr', d).onclick = () => print();
}

function chart(keu) {
  const bln = [...Array(6)].map((_,i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth()-5+i); return { k:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`, t:d.toLocaleDateString('id-ID',{month:'short'}) }; });
  const sum = j => bln.map(b => keu.filter(x=>x.jenis===j && x.tanggal?.startsWith(b.k)).reduce((s,x)=>s+Number(x.jumlah),0));
  const a = sum('Pemasukan'), b = sum('Pengeluaran'), max = Math.max(1e6, ...a, ...b);
  const X = i => 55+i*85, Y = v => 160-v/max*140;
  const line = (v,c,n) => `<polyline points="${v.map((y,i)=>X(i)+','+Y(y))}" fill="none" stroke="${c}" stroke-width="3"/>${v.map((y,i)=>`<circle cx="${X(i)}" cy="${Y(y)}" r="5" fill="${c}"><title>${n} ${bln[i].t}: ${rp(y)}</title></circle>`).join('')}`;
  return `<p class="legend"><span style="color:#1550d0">● Pemasukan</span> <span style="color:#f28c18">● Pengeluaran</span></p><svg viewBox="0 0 500 190" class="chart">${[0,.5,1].map(f=>`<line x1="50" x2="490" y1="${Y(max*f)}" y2="${Y(max*f)}" stroke="currentColor" opacity=".15"/><text x="0" y="${Y(max*f)+4}">${+(max*f/1e6).toFixed(1)} jt</text>`).join('')}${line(a,'#1550d0','Pemasukan')}${line(b,'#f28c18','Pengeluaran')}${bln.map((m,i)=>`<text x="${X(i)-10}" y="185">${m.t}</text>`).join('')}</svg>`;
}

const events = (jadwal, agenda) => mendatang([...jadwal.map(x=>({...x,i:'📅'})), ...agenda.map(x=>({...x,i:'✝️'}))]);
const listEv = a => a.slice(0,4).map(x=>item(x.i, x.nama||x.judul, `${tgl(x.tanggal)} • ${x.jam} WIB`)).join('') || '<p class="empty">Belum ada agenda.</p>';

const ADMIN = {
  async dashboard({ main, user }) {
    const [j,k,jd,ag] = await Promise.all(['jemaat','keuangan','jadwal','agenda'].map(c=>api.list(c)));
    const aktif = j.filter(x=>!['Pindah','Nonaktif'].includes(x.status));
    const masuk = k.filter(x=>x.jenis==='Pemasukan' && x.tanggal?.startsWith(today().slice(0,7))).reduce((s,x)=>s+Number(x.jumlah),0);
    main.innerHTML = `<div class="banner"><div><h1>Selamat Datang,<br>${esc(user.nama)}!</h1><p>Tuhan memberkati dalam setiap pelayanan.</p></div><span>📅 ${new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span></div>
    <div class="stats">${[['👥',aktif.length,'Total Jemaat','jemaat'],['👩',aktif.filter(x=>x.jk==='Wanita').length,'Jemaat Wanita','jemaat'],['👨',aktif.filter(x=>x.jk==='Pria').length,'Jemaat Pria','jemaat'],['💰',rp(masuk),'Pemasukan Bulan Ini','keuangan']].map(([i,v,t,l])=>`<a class="card" href="#/admin/${l}">${item(i,v,t)}</a>`).join('')}</div>
    <div class="cols"><div class="card"><h3>Pemasukan &amp; Pengeluaran</h3>${chart(k)}</div><div class="card"><div class="head"><h3>Agenda Terdekat</h3><a href="#/admin/agenda">Lihat Semua →</a></div>${listEv(events(jd,ag))}</div></div>`;
  },
  async absensi({ main }) {
    const [jd, j, all] = await Promise.all([api.list('jadwal'), api.list('jemaat'), api.list('absensi')]);
    if (!jd.length) return void (main.innerHTML = '<div class="card"><h2>Absensi</h2><p>Buat <a href="#/admin/jadwal">Jadwal Ibadah</a> terlebih dahulu.</p></div>');
    urut(jd,'tanggal',true); urut(j,'nama');
    main.innerHTML = `<div class="card"><h2>Absensi</h2>${input(['jadwal','Pilih ibadah','select',jd.map(x=>[x.id,`${x.nama} — ${tgl(x.tanggal)}`])], (jd.find(x=>x.tanggal<=today())||jd[0]).id)}<p id="n"></p><div id="t"></div><button class="btn" id="save">Simpan Absensi</button></div>`;
    const sel = $('select', main);
    const count = () => $('#n', main).textContent = `Hadir: ${$$('#t input:checked', main).length} orang`;
    const draw = () => {
      $('#t', main).innerHTML = table(['Hadir','Nama'], j.filter(x=>!['Pindah','Nonaktif'].includes(x.status)).map(x=>[`<input type="checkbox" value="${esc(x.id)}" ${all.find(a=>a.id===sel.value+'_'+x.id)?.hadir?'checked':''}>`, esc(x.nama)])); count();
    };
    sel.onchange = draw; $('#t', main).onchange = count; draw();
    $('#save', main).onclick = aman(async e => {
      const s = jd.find(x=>x.id===sel.value); e.target.disabled = true;
      try {
        for (const cb of $$('#t input', main)) {
          const id = s.id+'_'+cb.value, rec = { jadwalId:s.id, ibadah:s.nama, tanggal:s.tanggal, jemaatId:cb.value, hadir:cb.checked };
          await api.set('absensi', id, rec);
          const i = all.findIndex(a=>a.id===id); i<0 ? all.push({...rec,id}) : all[i] = {...rec,id};
        }
        toast('Absensi tersimpan');
      } finally { e.target.disabled = false; }
    });
  },
  async pesan({ main, pesan, refresh }) {
    main.innerHTML = `<div class="card"><h2>Pesan Masuk</h2>${table(['Tanggal','Nama','Kontak','Pesan',''], urut([...pesan],'tanggal',true).map(p=>[tgl(p.tanggal),esc(p.nama),esc(p.kontak),`<span class="pre">${esc(p.isi)}</span>`,`<button data-id="${esc(p.id)}">🗑️</button>`]))}</div>`;
    $$('[data-id]', main).forEach(b => b.onclick = aman(async () => { if (confirm('Hapus pesan ini?')) { await api.del('pesan', b.dataset.id); await refresh(); } }));
  },
  async laporan({ main }) {
    const [k,j,ab] = await Promise.all(['keuangan','jemaat','absensi'].map(c=>api.list(c)));
    urut(k);
    const y = today().slice(0,4);
    main.innerHTML = `<div class="card printable"><h2>Laporan</h2><div class="head noprint">${input(['dari','Dari','date'],y+'-01-01')}${input(['sampai','Sampai','date'],today())}<button class="btn light" id="ex">⬇ CSV</button><button class="btn" id="pr">🖨️ Cetak / PDF</button></div><div id="r"></div></div>`;
    let rows = [];
    const draw = () => {
      const a = $('[name=dari]',main).value, b = $('[name=sampai]',main).value;
      const inRange = x => x.tanggal >= a && x.tanggal <= b;
      rows = k.filter(inRange);
      const tot = t => rows.filter(x=>x.jenis===t).reduce((s,x)=>s+Number(x.jumlah),0);
      const hadir = {}; ab.filter(x=>x.hadir && inRange(x)).forEach(x => { const key = `${x.tanggal}|${x.ibadah}`; hadir[key] = (hadir[key]||0)+1; });
      $('#r', main).innerHTML = `<p>Periode ${tgl(a)} – ${tgl(b)}</p><p><b>Jumlah data jemaat:</b> ${j.length}<br><b>Pemasukan:</b> ${rp(tot('Pemasukan'))}<br><b>Pengeluaran:</b> ${rp(tot('Pengeluaran'))}<br><b>Saldo periode:</b> ${rp(tot('Pemasukan')-tot('Pengeluaran'))}</p>
        <h3>Transaksi</h3>${table(['Tanggal','Jenis','Kategori','Jumlah','Keterangan'], rows.map(x=>[tgl(x.tanggal),esc(x.jenis),esc(x.kategori),rp(x.jumlah),esc(x.keterangan)]))}
        <h3>Kehadiran</h3>${table(['Tanggal','Ibadah','Hadir'], Object.entries(hadir).sort().map(([key,n])=>{ const [t,i] = key.split('|'); return [tgl(t),esc(i),n]; }))}`;
    };
    draw(); $$('input[type=date]', main).forEach(i => i.onchange = draw);
    $('#ex', main).onclick = () => csv('laporan-keuangan.csv', [['Tanggal','Jenis','Kategori','Jumlah','Keterangan'], ...rows.map(x=>[x.tanggal,x.jenis,x.kategori,x.jumlah,x.keterangan])]);
    $('#pr', main).onclick = () => print();
  },
  async pengaturan(ctx) {
    const { main, refresh, user } = ctx;
    const [g, users, j] = await Promise.all([pengaturanGereja(), api.list('users'), api.list('jemaat')]);
    urut(j,'nama');
    main.innerHTML = `<div class="card"><h2>Profil Gereja</h2><form id="g">${[['nama','Nama gereja'],['alamat','Alamat'],['telp','Telepon'],['email','Email','email'],['tentang','Tentang kami','textarea'],['ayat','Ayat','textarea'],['sumber','Sumber ayat']].map(f=>input(f,g[f[0]])).join('')}<button class="btn">Simpan</button></form></div>
    <div class="card"><h2>Akun Pengguna</h2><p>Hubungkan akun jemaat ke data jemaat yang sudah ada.</p>${table(['Nama','Email','Peran','Data jemaat'], users.map(u=>[esc(u.nama),esc(u.email),esc(u.role), u.role==='jemaat'?`<select data-u="${esc(u.id)}">${j.map(x=>`<option value="${esc(x.id)}" ${x.id===u.jemaatId?'selected':''}>${esc(x.nama)}</option>`).join('')}</select>`:'-']))}</div>
    <div class="card"><h2>Data Contoh</h2><p>Mengisi database dengan data contoh untuk mencoba fitur. Jangan dipakai pada data asli.</p><button class="btn light" id="seed">Isi data contoh</button></div><div id="pw"></div>`;
    $('#g', main).onsubmit = aman(async e => { e.preventDefault(); await api.set('settings','gereja',Object.fromEntries(new FormData(e.target))); toast('Tersimpan'); });
    $$('[data-u]', main).forEach(s => s.onchange = aman(async () => { await api.set('users', s.dataset.u, { jemaatId:s.value }); toast('Akun dihubungkan'); }));
    $('#seed', main).onclick = aman(async e => {
      if (!confirm('Tambahkan data contoh ke database?')) return;
      e.target.disabled = true;
      for (const [c, list] of Object.entries(contoh())) for (const x of list) if (x.id !== 'demo-jemaat' || DEMO) await api.set(c, x.id, x);
      toast('Data contoh ditambahkan'); await refresh();
    });
    sandi($('#pw', main));
  }
};

function sandi(el) {
  el.innerHTML = `<div class="card"><h2>Ganti Kata Sandi</h2><form><label>Kata sandi lama<input type="password" name="lama" required></label><label>Kata sandi baru<input type="password" name="baru" required minlength="6"></label><button class="btn">Ganti</button></form></div>`;
  $('form', el).onsubmit = aman(async e => { e.preventDefault(); const f = e.target; await api.changePassword(f.lama.value, f.baru.value); f.reset(); toast('Kata sandi diganti'); });
}

const cards = a => a.length ? a.map(x=>`<article class="card"><small>${tgl(x.tanggal)}${x.jam?' • '+esc(x.jam)+' WIB':''}</small><h3>${esc(x.nama||x.judul)}</h3><p class="pre">${esc(x.isi||x.deskripsi||x.pelayan||'')}</p>${x.tempat?`<small>📍 ${esc(x.tempat)}</small>`:''}</article>`).join('') : '<p class="empty">Belum ada informasi.</p>';
const milik = (c, u) => api.list(c, ['jemaatId', u.jemaatId]);

const JEMAAT = {
  async dashboard({ main, info }) {
    const [g, jd] = await Promise.all([pengaturanGereja(), api.list('jadwal')]);
    const next = mendatang(jd)[0];
    main.innerHTML = `<div class="banner verse"><blockquote>“${esc(g.ayat)}”<br>(${esc(g.sumber)})</blockquote></div>
    <div class="stats three">${[['📅','Jadwal Ibadah','Lihat jadwal','jadwal'],['📢','Pengumuman','Baca info terbaru','pengumuman'],['👤','Profil Saya','Lihat profil','profil']].map(([i,t,s,l])=>`<a class="card" href="#/jemaat/${l}">${item(i,t,s)}</a>`).join('')}</div>
    <div class="cols"><div class="card"><h3>Informasi Ibadah Berikutnya</h3>${next?`<div class="next"><img src="/assets/gereja.svg" alt=""><div><h3>${esc(next.nama)}</h3><p>${tgl(next.tanggal)}<br>${esc(next.jam)} WIB<br>${esc(next.tempat)}</p><a class="btn" href="#/jemaat/jadwal">Lihat Detail →</a></div></div>`:'<p class="empty">Belum ada jadwal.</p>'}</div>
    <div class="card"><div class="head"><h3>Pengumuman Terbaru</h3><a href="#/jemaat/pengumuman">Lihat Semua →</a></div>${info.slice(0,3).map(p=>item('🎁',p.judul,tgl(p.tanggal))).join('')||'<p class="empty">Belum ada.</p>'}</div></div>`;
  },
  async profil({ main, user, refresh }) {
    const p = await api.get('jemaat', user.jemaatId) || {};
    main.innerHTML = `<div class="card"><h2>Profil Saya</h2><form>${JEMAAT_FIELDS.map(f=>input(f, p[f[0]] ?? (f[0]==='nama'?user.nama:''))).join('')}<p>Status: <b>${esc(p.status||'-')}</b></p><button class="btn">Simpan</button></form></div>`;
    $('form', main).onsubmit = aman(async e => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target));
      if (!p.id) v.status = 'Baru';
      await api.set('jemaat', user.jemaatId, v); await api.set('users', user.id, { nama:v.nama }); user.nama = v.nama; toast('Profil disimpan'); await refresh(); });
  },
  async jadwal({ main }) { main.innerHTML = `<h2>Jadwal Ibadah</h2><div class="grid">${cards(mendatang(await api.list('jadwal')))}</div>`; },
  async agenda({ main }) { main.innerHTML = `<h2>Agenda Gereja</h2><div class="grid">${cards(mendatang(await api.list('agenda')))}</div>`; },
  async pengumuman({ main, info }) { main.innerHTML = `<h2>Pengumuman</h2><div class="grid">${cards(info)}</div>`; },
  async keuangan({ main, user }) {
    const k = urut(await milik('keuangan', user), 'tanggal', true);
    main.innerHTML = `<div class="card"><h2>Keuangan Saya</h2><p>Total persembahan tercatat: <b>${rp(k.reduce((s,x)=>s+Number(x.jumlah),0))}</b></p>${table(['Tanggal','Kategori','Jumlah','Keterangan'], k.map(x=>[tgl(x.tanggal),esc(x.kategori),rp(x.jumlah),esc(x.keterangan)]))}</div>`;
  },
  async kehadiran({ main, user }) {
    const a = urut(await milik('absensi', user), 'tanggal', true);
    main.innerHTML = `<div class="card"><h2>Riwayat Kehadiran</h2><p>Hadir <b>${a.filter(x=>x.hadir).length}</b> dari <b>${a.length}</b> ibadah tercatat.</p>${table(['Tanggal','Ibadah','Keterangan'], a.map(x=>[tgl(x.tanggal),esc(x.ibadah),x.hadir?'✅ Hadir':'— Tidak hadir']))}</div>`;
  },
  async pengaturan({ main }) { sandi(main); }
};
