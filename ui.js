import { api } from './db.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const today = () => new Date(Date.now() - new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
export const tgl = v => v ? new Date(v+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}) : '-';
export const rp = n => 'Rp ' + Number(n||0).toLocaleString('id-ID');
export const urut = (a, k='tanggal', desc=false) => a.sort((x,y) => String(x[k]||'').localeCompare(String(y[k]||'')) * (desc?-1:1));
export const mendatang = a => urut(a.filter(x => x.tanggal >= today()));
export const logo = () => `<a class="logo" href="#/"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M22 2h4v8h8v4h-8v18h-4V14h-8v-4h8zM3 34q12-4 21 4 9-8 21-4v6q-12-3-21 5-9-8-21-5z"/></svg><span><b>GerejaKu</b><small>Sistem Informasi Gereja</small></span></a>`;

export function toast(t, bad) {
  const el = $('#toast'); el.textContent = t; el.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(el.t); el.t = setTimeout(() => el.className = '', 3500);
}
export const aman = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); toast(e.message || 'Terjadi kesalahan', true); } };

export function modal(title, html) {
  const d = $('#modal');
  d.innerHTML = `<header><h3>${esc(title)}</h3><button type="button" class="x" aria-label="Tutup">✕</button></header>${html}`;
  $('.x', d).onclick = () => d.close();
  if (!d.open) d.showModal();
  return d;
}

// field: [key, label, type, options]
export const input = ([k,l,t='text',opt], v='') => {
  const req = opt?.optional || t === 'textarea' ? '' : 'required';
  if (t === 'select') return `<label>${l}<select name="${k}">${opt.map(o => { const [val,txt] = Array.isArray(o) ? o : [o,o]; return `<option value="${esc(val)}" ${val===v?'selected':''}>${esc(txt)}</option>`; }).join('')}</select></label>`;
  if (t === 'textarea') return `<label>${l}<textarea name="${k}" rows="5">${esc(v)}</textarea></label>`;
  return `<label>${l}<input name="${k}" type="${t}" value="${esc(v)}" ${t==='number'?'min="0"':''} ${req}></label>`;
};

export function formModal(title, fields, values, onSave) {
  const d = modal(title, `<form>${fields.map(f => input(f, values[f[0]] ?? (f[2]==='date' && !f[3]?.optional ? today() : ''))).join('')}<button class="btn">Simpan</button></form>`);
  $('form', d).onsubmit = aman(async e => {
    e.preventDefault();
    const b = $('button.btn', d); b.disabled = true;
    try { await onSave(Object.fromEntries(new FormData(e.target))); d.close(); toast('Tersimpan'); }
    finally { b.disabled = false; }
  });
}

export const table = (heads, rows, kosong='Belum ada data.') => rows.length
  ? `<div class="scroll"><table><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  : `<p class="empty">${kosong}</p>`;

export function csv(nama, rows) {
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g,'""')}"`; };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], {type:'text/csv'}));
  a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const pengaturanGereja = async () => ({
  nama:'GerejaKu', alamat:'Jl. Kasih No. 1', telp:'(021) 000-0000', email:'info@gerejaku.test',
  tentang:'Mari bersama-sama membangun jemaat yang kuat dalam iman, hidup dalam kasih Kristus, dan menjadi berkat bagi sesama.',
  ayat:'Sebab Aku ini mengetahui rancangan-rancangan yang ada pada-Ku, demikianlah firman TUHAN…', sumber:'Yeremia 29:11',
  ...(await api.get('settings','gereja').catch(() => null))
});

export const item = (icon, judul, sub) => `<div class="item"><i>${icon}</i><div><b>${esc(judul)}</b><small>${esc(sub)}</small></div></div>`;
