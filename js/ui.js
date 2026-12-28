/* ui.js — kerangka layar, pindah halaman, jendela, pemberitahuan, dan pendengar tombol. */
const U = { h: '', page: 'ringkasan', p: null, tab: 'tahap', cari: {}, fil: {}, batas: {} }, H = {}, A = {}, F = {}, C = {};
const NAMA = { ringkasan: 'Ringkasan', papan: 'Papan proyek', brankas: 'Brankas akun', rilis: 'Gudang rilis', panduan: 'Panduan pasang', perpanjangan: 'Perpanjangan', calon: 'Calon klien', klien: 'Klien', jualan: 'Halaman jualan', pesan: 'Pesan', tagihan: 'Tagihan', laporan: 'Laporan', tim: 'Tim & hak akses', atur: 'Pengaturan' };
const GRUP = [['', ['ringkasan']], ['Pengerjaan', ['papan', 'brankas', 'rilis', 'panduan', 'perpanjangan']], ['Jualan', ['calon', 'klien', 'jualan', 'pesan']], ['Uang', ['tagihan', 'laporan']], ['Usaha', ['tim', 'atur']]];
const WIK = { papan: '#ffcb52', brankas: '#5fd6c4', rilis: '#5ee29b', panduan: '#cfdcff', perpanjangan: '#ff9f6b', calon: '#ff86a3', klien: '#e2e8f8', jualan: '#ffd272', pesan: '#5fd6c4', tagihan: '#5cc8f0', laporan: '#b7a3ff', tim: '#e2e8f8', atur: '#a9c4ff' };
const LOGO = (a = '#c9a86a', b = '#9a7c45', c = '#f2ede1') => `<path fill="${a}" d="M50 3L6 96H29L50 45Z"/><path fill="${b}" d="M50 3L94 96H71L50 45Z"/><path fill="${c}" d="M50 58L63 75L50 96L37 75Z"/>`, logo = () => `<svg viewBox="0 0 100 100" aria-hidden="true">${LOGO()}</svg>`;
const opsi = (a, k) => a.map(x => Array.isArray(x) ? x : [x, x]).map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(k) ? ' selected' : ''}>${esc(t)}</option>`).join('');
const t_ = (c, s, i) => `<span class="t ${c}">${i ? ik(i) : ''}${s}</span>`, kosong = (i, s, b = '') => `<div class="kosong">${ik(i)}<span>${s}</span>${b}</div>`;
const kepala = (j, k, aksi = '') => `<header class="head"><div><h1>${j}</h1>${k ? `<p>${k}</p>` : ''}</div>${aksi ? `<div class="row">${aksi}</div>` : ''}</header>`;
const tombolF = (nama, daftar, awal) => `<div class="seg" role="group">${daftar.map(([k, t]) => `<button data-a="fil" data-v="${nama}|${k}" aria-pressed="${(U.fil[nama] ?? awal) === k}">${t}</button>`).join('')}</div>`;
const kotakCari = (nama, ph) => `<div class="crw" style="flex:1 1 220px;margin:0;max-width:340px">${ik('cari')}<input type="search" id="cr-${nama}" data-cari="${nama}" placeholder="${ph}" aria-label="${ph}" value="${esc(U.cari[nama] || '')}" autocomplete="off" style="border-color:var(--line2)!important;background:var(--card)!important;color:var(--ink)!important"></div>`;
const cocok = (nama, ...a) => { const q = (U.cari[nama] || '').trim().toLowerCase(); return !q || a.some(x => String(x || '').toLowerCase().includes(q)); };
const tabel = (kol, baris, kosongT) => baris.length ? `<div class="tb"><table class="st"><thead><tr>${kol.map(k => `<th${k[0] === '>' ? ' class="n"' : ''}>${k.replace('>', '')}</th>`).join('')}</tr></thead><tbody>${baris.map(b => `<tr>${b.map((x, i) => `<td data-l="${esc(kol[i].replace('>', ''))}"${kol[i][0] === '>' ? ' class="n"' : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<div class="tb">${kosongT}</div>`;
const lebih = (nama, a, n = 40) => { const b = U.batas[nama] || n; return [a.slice(0, b), a.length > b ? `<div class="row" style="justify-content:center;margin-top:12px"><button class="b" data-a="lagi" data-v="${nama}|${b + n}">Tampilkan ${Math.min(n, a.length - b)} lagi</button></div>` : '']; };

/* ---------- pemberitahuan ---------- */
const roti = (s, { salah, tombol, lama = 4200 } = {}) => { let r = $('#roti'); if (!r) { r = document.createElement('div'); r.id = 'roti'; r.setAttribute('role', 'status'); r.popover = 'manual'; document.body.append(r); } const d = document.createElement('div'); if (salah) d.className = 'bd'; d.innerHTML = `<span>${esc(s)}</span>${tombol || ''}`; r.append(d); while (r.children.length > 3) r.firstChild.remove(); try { r.hidePopover?.(); r.showPopover?.(); } catch { } const t = setTimeout(() => d.remove(), salah ? 7000 : lama); d.addEventListener('click', e => { if (e.target.closest('button,a')) { clearTimeout(t); setTimeout(() => d.remove(), 50); } }); return d; };
const gagal = e => { if (e.code !== 'SESI') roti(e.message || 'Terjadi kesalahan.', { salah: 1 }); };
const jalankan = p => p.catch(gagal);
const salin = (t, ok = 'Tersalin.') => { const g = () => roti('Browser menolak penyalinan. Tekan lama teksnya, lalu salin.', { salah: 1 }); navigator.clipboard?.writeText ? navigator.clipboard.writeText(t).then(() => roti(ok), g) : g(); };
const unduh = (isi, nama, tipe) => { const a = document.createElement('a'), u = typeof isi === 'string' && isi.startsWith('data:') ? isi : URL.createObjectURL(isi instanceof Blob ? isi : new Blob([isi], { type: tipe })); a.href = u; a.download = nama; document.body.append(a); a.click(); a.remove(); if (u.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(u), 9000); };
const _skrip = {}; const muatSkrip = u => _skrip[u] ??= new Promise((ok, no) => { if (window['_ada_' + u]) return ok(); const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete _skrip[u]; no(new Galat({ message: 'Berkas pembuat PDF gagal dimuat. Periksa internet.' })); }; document.head.append(s); });

/* ---------- jendela ---------- */
let dlgHidup = null;
const dlg = (isi, lebar) => { const d = $('#dlg'); dlgHidup = typeof isi === 'function' ? isi : null; d.className = 'dlg' + (lebar ? ' lebar' : ''); d.innerHTML = `<div class="in">${dlgHidup ? isi() : isi}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; return d; };
const jdl = (j, k = '') => `<div class="ttp"><div><h2 style="font-size:19px">${j}</h2>${k ? `<p class="k">${k}</p>` : ''}</div><button type="button" class="x" data-a="batal" aria-label="Tutup">${ik('tutup')}</button></div>`;
const tutupDlg = () => { dlgHidup = null; const d = $('#dlg'); if (d?.open) d.close(); };
const kaki = (t, x = '') => `<div class="row akhir">${x}<button type="button" class="b" data-a="batal">Batal</button><button class="b p">${t}</button></div>`;
const tanya = (j, k, t, fn, bahaya) => { U.ya = fn; dlg(`${jdl(j)}<p>${k}</p><div class="row akhir"><button class="b" data-a="batal">Batal</button><button class="b ${bahaya ? 'h' : 'p'}" data-a="ya">${t}</button></div>`); };
A.batal = tutupDlg; A.ya = () => { const f = U.ya; tutupDlg(); f && f(); };

/* ---------- formulir: jendela langsung tertutup, dan terbuka lagi dengan isian utuh bila server menolak ---------- */
const dataForm = f => { const d = {}; for (const e of f.elements) { if (!e.name) continue; if (e.type === 'checkbox') { if (e.dataset.banyak != null) { (d[e.name] ??= []); if (e.checked) d[e.name].push(e.value); } else d[e.name] = e.checked; } else if (e.type === 'radio') { if (e.checked) d[e.name] = e.value; } else if (e.dataset.uang != null) d[e.name] = angkaDari(e.value); else if (e.type === 'file') d[e.name] = e.files[0]; else d[e.name] = e.value.trim(); } return d; };
const salahForm = (f, m) => { let e = $('.err', f); if (!e) { e = document.createElement('p'); e.className = 'err'; e.setAttribute('role', 'alert'); const k = [...f.children].findLast?.(x => x.querySelector?.('.b.p') || x.matches?.('.b.p')); k ? k.before(e) : f.append(e); } e.textContent = m; e.scrollIntoView({ block: 'nearest' }); };
async function kirimForm(f) {
  if (f.dataset.jalan) return; const d = dataForm(f), dl = f.closest('#dlg'), tb = $('.b.p', f); let st, er, isi; $('.err', f)?.remove(); f.dataset.jalan = 1;
  const janji = Promise.resolve().then(() => F[f.dataset.f](d, f)); janji.then(() => st = 1, e => { st = 2; er = e; }); await jeda(0);
  try {
    if (st === 2) throw er; if (st !== 1) { if (dl && f.dataset.tunggu == null) { isi = dl.firstChild; tutupDlg(); } else tb?.classList.add('sibuk'); }
    await janji; if (dl && !isi && f.dataset.buka == null && dl.contains(f)) tutupDlg();
  } catch (e) {
    if (e.code === 'SESI') return; if (isi) { if ($('#dlg').open) { gagal(e); return; } $('#dlg').replaceChildren(isi); $('#dlg').showModal(); } if (f.isConnected) salahForm(f, e.message); else gagal(e);
  } finally { delete f.dataset.jalan; tb?.classList.remove('sibuk'); }
}

/* ---------- pesan WhatsApp statis: isi sudah siap, tinggal tekan Kirim ---------- */
const Pesan = {
  siap(a) { const p = a[a.length - 1]; if (a.length > 1) { roti(`${a.length} pesan WhatsApp siap dikirim.`, { tombol: '<button data-a="buka" data-v="pesan">Lihat</button>', lama: 12000 }); return; } roti(`Pesan WA untuk ${p.nama} sudah siap.`, { tombol: `<a href="${esc(waLink(p.tujuan, p.isi))}" target="_blank" rel="noopener" data-kirimwa="${p.id}">Kirim</a><button class="x2" data-a="nanti">Nanti</button>`, lama: 14000 }); },
  tandai(id) { const r = ambil('antrean_pesan', id); jalankan(tulis('notif.tandai', { id }, { senyap: 1, opt: r ? [['antrean_pesan', id, { status: 'Terkirim', dikirim_pada: hari() + ' ' + new Date().toTimeString().slice(0, 5) }]] : [] })); }
};
A.nanti = () => { };
A.carihp = (v, e) => { const t = $('#top'), on = t.classList.toggle('cari'); e.innerHTML = ik(on ? 'tutup' : 'cari'); if (on) $('#cepat').focus(); else { $('#cepat').value = ''; $('#hasil').hidden = true; } };
A.lompat = v => { const b = $('.board'), c = $(`.col[data-t="${v}"]`, b); b.scrollTo({ left: c.offsetLeft - b.offsetLeft - 14, behavior: 'smooth' }); };
A.bukawa = async (id, e) => { const r = ambil('antrean_pesan', id), w = window.open('about:blank', '_blank'); try { const x = r.isi.includes('{pin}') ? await baca('notif.isi', { id }) : r; const u = waLink(x.tujuan, x.isi); w ? w.location.href = u : location.href = u; Pesan.tandai(id); } catch (er) { w?.close(); gagal(er); } };

/* ---------- jalur halaman ---------- */
const jalurKini = () => { try { return location.hash.replace(/^#\/?/, '') || U.h; } catch { return U.h; } };
function bacaJalur() { const [a, b, c] = jalurKini().split('/'); U.pub = ['k', 'p', 'u', 'cek'].includes(a) ? a : ''; U.arg = [b, c].map(x => x && decodeURIComponent(x)); if (U.pub) return; U.page = NAMA[a] ? a : 'ringkasan'; U.p = b || null; if (b) U.tab = c || 'tahap'; }
function pergi(h, ganti) { U.h = h; try { history[ganti ? 'replaceState' : 'pushState'](null, '', '#/' + h); } catch { } bacaJalur0(h); }
const bacaJalur0 = h => { const [a, b, c] = h.split('/'); U.page = NAMA[a] ? a : 'ringkasan'; U.p = b || null; if (b) U.tab = c || 'tahap'; Layar.gambar(); };
addEventListener('popstate', () => { const l = U.pub; U.h = ''; bacaJalur(); if (U.pub !== l || U.pub) location.reload(); else { tutupDlg(); Layar.gambar(); } });
A.buka = v => { tutupDlg(); document.body.classList.remove('laci'); const [pg, f] = v.split('|'); if (f) { const [k, x] = f.split('='); U.fil[k] = x; } pergi(pg); };
A.proyek = (v, e) => { tutupDlg(); Kulit.tutupKanan(); U.dari = !U.p; pergi(`${U.page}/${v}/${e?.dataset.tab || 'tahap'}`, !!U.p); };
A.tab = v => pergi(`${U.page}/${U.p}/${v}`, 1); A.tutuppanel = () => { if (U.dari) { U.dari = 0; history.back(); setTimeout(() => { if (U.p) pergi(U.page, 1); }, 120); } else pergi(U.page, 1); };
A.fil = v => { const [k, x] = v.split('|'); U.fil[k] = x; U.batas = {}; Layar.gambar(); }; A.lagi = v => { const [k, n] = v.split('|'); U.batas[k] = +n; Layar.gambar(); }; A.seri = v => { MATI.has(v) ? MATI.delete(v) : MATI.add(v); Layar.gambar(); };

/* ---------- kerangka tim ---------- */
const Kulit = {
  kanan: null,
  pasang() {
    document.body.innerHTML = `<div id="app" class="${Suka.d.lipat ? 'lipat' : ''}"><header id="top"><div class="merk"><i>${logo()}</i><span><b>Ruang Proyek</b><span>${esc(set('moto'))}</span></span></div>
<button class="ib" id="lipat" data-a="lipat" aria-label="Lipat atau buka menu kiri">${ik('menu')}</button>
<div class="crw">${ik('cari')}<input id="cepat" type="search" placeholder="Cari proyek, klien, tagihan..." aria-label="Cari di semua menu" autocomplete="off"><div class="drp kr" id="hasil" hidden></div></div>
<button class="ib hpx" data-a="carihp" aria-label="Cari">${ik('cari')}</button><button class="pil" data-a="kanan"data-v="agenda" aria-label="Agenda 14 hari">${ik('kal')}<span id="tglk"></span></button>
<button class="ib kt2" id="lonceng" data-a="kanan" data-v="tindakan" aria-label="Perlu tindakan">${ik('lonceng')}<em hidden></em></button>
<button class="ib kt2 dsk" id="btnatur" data-a="buka" data-v="atur" aria-label="Pengaturan">${ik('roda')}</button>
<div style="position:relative"><button class="org" data-a="profil" aria-label="Akun saya"><i id="inis"></i><span><b id="onama"></b><small id="operan"></small></span>${ik('bawah')}</button><div class="drp" id="profil" hidden></div></div></header>
<nav id="side" aria-label="Menu utama"><div id="menu"></div><div class="sta" id="sta"></div></nav><main id="main" tabindex="-1"></main>
<aside id="kanan" aria-label="Panel kanan"><header><div class="seg" style="flex:1"><button data-a="kanan" data-v="tindakan">Tindakan</button><button data-a="kanan" data-v="agenda">Agenda</button></div><button class="x" data-a="tutupkanan" aria-label="Tutup">${ik('tutup')}</button></header><div class="isi"></div></aside>
<nav id="bot" aria-label="Menu bawah"></nav></div><div id="tirai" data-a="laci"></div><dialog id="panel" aria-label="Rincian proyek"></dialog><dialog id="dlg" class="dlg"></dialog><div id="sinkron"><i></i>Menyimpan</div>`;
    pasangJendela(); window.RP_SESUDAH?.(); new ResizeObserver(() => { cancelAnimationFrame(this.r); this.r = requestAnimationFrame(() => lukis()); }).observe($('#main'));
  },
  lencana() { return { tagihan: T('tagihan').filter(i => i.status === 'Diperiksa' || telat(i)).length, calon: T('calon_klien').filter(c => perluHub(c)).length, pesan: T('antrean_pesan').filter(r => r.status === 'Siap kirim' || r.status === 'Gagal').length }; },
  isi() {
    const n = this.lencana(), g = (e, h) => { if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }, tb = k => `<button data-a="buka" data-v="${k}" title="${NAMA[k]}"${k === U.page ? ' aria-current="page"' : ''}>${ik(k).replace('<svg', `<svg style="color:${WIK[k] || '#fff'}"`)}<span>${NAMA[k]}</span>${n[k] ? `<em>${n[k]}</em>` : ''}</button>`, tt = Suka.d.tutup || [];
    g($('#menu'), GRUP.map(([j, a]) => { const v = a.filter(level); return !v.length ? '' : !j ? v.map(tb).join('') : `<button class="lbl" data-a="grup" data-v="${j}" aria-expanded="${!tt.includes(j)}"><span>${j}</span>${ik('bawah')}</button><div class="grp${tt.includes(j) ? ' tt' : ''}"><div>${v.map(tb).join('')}</div></div>`; }).join(''));
    g($('#bot'), [['ringkasan', 'Ringkasan'], ['papan', 'Papan'], ['tagihan', 'Tagihan'], ['calon', 'Calon'], ['rilis', 'Rilis'], ['klien', 'Klien']].filter(x => level(x[0])).slice(0, 4).map(([k, t]) => `<button data-a="buka" data-v="${k}"${k === U.page ? ' aria-current="page"' : ''}><i>${ik(k)}${n[k] ? `<em>${n[k]}</em>` : ''}</i>${t}</button>`).join('') + `<button data-a="laci"><i>${ik('menu')}</i>Menu</button>`);
    const tg = tindakan().length, e = $('#lonceng em'); e.hidden = !tg; e.textContent = tg > 99 ? '99+' : tg; $('#tglk').textContent = tgl(hari()); $('#inis').textContent = inis(D.me.nama); $('#onama').textContent = D.me.nama; $('#operan').textContent = D.me.peran + (DEMO ? ' (demo)' : ''); $('#btnatur').hidden = !level('atur'); Layar.status();
    if (this.kanan) { $$('#kanan [data-a=kanan]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === this.kanan)); g($('#kanan .isi'), this.kanan === 'agenda' ? agenda() : barisTindakan(tindakan())); }
  },
  tutupKanan() { this.kanan = null; $('#kanan')?.classList.remove('on'); $$('#lonceng,.pil').forEach(b => b.setAttribute('aria-expanded', false)); }
};
A.lipat = () => { Suka.set('lipat', !Suka.d.lipat); $('#app').classList.toggle('lipat', Suka.d.lipat); }; A.laci = () => document.body.classList.toggle('laci');
A.grup = (v, e) => { const a = new Set(Suka.d.tutup || []); a.has(v) ? a.delete(v) : a.add(v); Suka.set('tutup', [...a]); const o = !a.has(v); e.setAttribute('aria-expanded', o); e.nextElementSibling.classList.toggle('tt', !o); $('#menu')._h = ''; };
A.kanan = v => { if (Kulit.kanan === v && v) return Kulit.tutupKanan(); document.body.classList.remove('laci'); Kulit.kanan = v; $('#kanan .isi')._h = ''; $('#kanan').classList.add('on'); Kulit.isi(); }; A.tutupkanan = () => Kulit.tutupKanan();
A.profil = (v, e) => { const d = $('#profil'); if (!d.hidden) { d.hidden = true; return; } const g = document.documentElement.dataset.tema || 'ikut'; d.innerHTML = `<div style="padding:8px 11px"><b>${esc(D.me.nama)}</b><br><small>${esc(D.me.email || '')}</small></div><hr><button data-a="tema">${ik(g === 'gelap' ? 'matahari' : 'bulan')}<span>Tampilan<small class="k">${{ ikut: 'Ikuti perangkat', terang: 'Terang', gelap: 'Gelap' }[g]}</small></span></button><button data-a="pasangapp">${ik('pasang')}<span>Pasang di HP atau laptop</span></button>${DEMO ? '' : `<button data-a="gantisandi">${ik('kunci')}<span>Ganti sandi</span></button>`}<button data-a="segar">${ik('ulang')}<span>Perbarui data sekarang</span></button><hr><button data-a="keluar">${ik('keluar')}<span>Keluar</span></button>`; d.hidden = false; };
A.tema = () => { const u = { ikut: 'terang', terang: 'gelap', gelap: 'ikut' }[document.documentElement.dataset.tema || 'ikut']; Suka.set('tema', u); pasangTema(); $('#profil').hidden = true; A.profil(); lukis(1); };
const pasangTema = () => { const t = Suka.d.tema; t && t !== 'ikut' ? document.documentElement.dataset.tema = t : delete document.documentElement.dataset.tema; };
A.segar = () => { $('#profil').hidden = true; roti('Memperbarui data...'); Sesi.cek(1); }; A.keluar = () => { Sesi.keluar(); if (DEMO) return location.reload(); Layar.pintu('tim'); };
let pasangEv; addEventListener('beforeinstallprompt', e => { e.preventDefault(); pasangEv = e; });
A.pasangapp = () => { if ($('#profil')) $('#profil').hidden = true; if (pasangEv) { pasangEv.prompt(); pasangEv.userChoice.finally(() => pasangEv = null); return; } const ios = /iphone|ipad/i.test(navigator.userAgent); dlg(`${jdl('Pasang Ruang Proyek')}${matchMedia('(display-mode:standalone)').matches ? '<p>Aplikasi ini sudah terpasang di perangkat Anda.</p>' : `<ul class="cl">${(ios ? ['Buka alamat ini di Safari', 'Tekan tombol Bagikan', 'Pilih Tambah ke Layar Utama'] : ['Buka alamat ini di Google Chrome', 'HP: tekan menu titik tiga. Laptop: lihat ikon pasang di ujung kanan kolom alamat', 'Pilih Pasang aplikasi']).map((x, i) => `<li><b>${i + 1}</b><span>${x}</span></li>`).join('')}</ul>`}`); };

/* ---------- gambar layar ---------- */
const isianKotor = r => $$('input,textarea,select', r).filter(e => e.id && (e.type === 'checkbox' ? e.checked !== e.defaultChecked : e.tagName === 'SELECT' ? ![...e.options].some(o => o.defaultSelected && o.selected) && e.options.length && e.selectedIndex > 0 || e.dataset.kotor : e.value !== e.defaultValue)).map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value, e.type]);
const pulihkan = (r, a) => { for (const [id, v, tp] of a) { const e = r.querySelector('#' + CSS.escape(id)); if (e && e.type !== 'file') tp === 'checkbox' ? e.checked = v : e.value = v; } };
const Layar = {
  gambar(latar) {
    if (D.portal) { window.Portal?.gambar(); return; } if (!D.me || !$('#app')) return;
    if (!level(U.page)) { const p = GRUP.flatMap(g => g[1]).find(level); if (!p) return; U.page = p; }
    const m = $('#main'), sama = m.dataset.pg === U.page, y = m.scrollTop, bx = $('.board', m)?.scrollLeft, f = document.activeElement, fid = f?.id && (m.contains(f) || $('#panel').contains(f)) ? [f.id, f.selectionStart, f.selectionEnd] : null, kotor = sama ? isianKotor(m) : [];
    if (Seret.jalan) { Seret.tunda = 1; return; }
    for (const k in GR) delete GR[k]; let h; try { h = H[U.page](); } catch (e) { console.error(e); h = `<div class="kt"><h2>Halaman ini gagal ditampilkan</h2><p class="k">${esc(e.message)}</p></div>`; }
    if (!(sama && latar && m._h === h)) { m._h = h; m.innerHTML = `<div class="hal${sama ? '' : ' msk'}">${h}</div>`; m.dataset.pg = U.page; pulihkan(m, kotor); lukis(1); m.scrollTop = sama ? y : 0; if (sama && bx) $('.board', m).scrollLeft = bx; H[U.page].sesudah?.(m); }
    this.panel(); Kulit.isi(); if (dlgHidup && $('#dlg').open && !isianKotor($('#dlg')).length) $('#dlg').innerHTML = `<div class="in">${dlgHidup()}</div>`;
    if (fid) { const e = document.getElementById(fid[0]); if (e && e !== document.activeElement) { e.focus({ preventScroll: true }); try { e.setSelectionRange(fid[1], fid[2]); } catch { } } }
  },
  panel() { const d = $('#panel'); if (!U.p || !pr(U.p)) { if (d.open) d.close(); d._id = null; return; } const sama = d._id === U.p + U.tab, y = $('.isi', d)?.scrollTop, k = sama ? isianKotor(d) : []; d.innerHTML = isiPanel(pr(U.p)); d._id = U.p + U.tab; pulihkan(d, k); if (!d.open) d.showModal(); if (sama) $('.isi', d).scrollTop = y; $('[aria-selected=true]', d)?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); },
  sinkron(on) { clearTimeout(this.ts); const e = $('#sinkron'); if (!e) return; if (on) this.ts = setTimeout(() => e.classList.add('on'), 350); else e.classList.remove('on'); },
  status() { const e = $('#sta'); if (!e) return; const j = jalan(), s = j.filter(p => p.tahap >= 6).length; e.classList.toggle('putus', D.putus); const h = `<b>${D.putus ? 'Tanpa sambungan' : 'Studio aktif'}<i></i></b><span>${D.putus ? 'Menampilkan data terakhir' : `${j.length} proyek berjalan, ${s} siap serah`}</span>`; if (e._h !== h) { e._h = h; e.innerHTML = h; } },
  tim() { Kulit.pasang(); this.gambar(); if (D.me.harus_ganti && !DEMO) setTimeout(() => A.gantisandi(1), 300); },
  pintu(j, pesan) { window.Pintu[j](pesan); }
};

/* ---------- pendengar ---------- */
function pasangJendela() { $('#panel')?.addEventListener('cancel', e => { e.preventDefault(); A.tutuppanel(); }); $('#panel')?.addEventListener('click', e => { if (e.target.id === 'panel') A.tutuppanel(); }); $('#dlg')?.addEventListener('click', e => { if (e.target.id === 'dlg' && !isianKotor(e.target).length) tutupDlg(); }); $('#dlg')?.addEventListener('close', () => { dlgHidup = null; }); }
document.addEventListener('click', e => {
  const w = e.target.closest('[data-kirimwa]'); if (w) Pesan.tandai(w.dataset.kirimwa);
  for (const [d, a] of [['#profil', '[data-a=profil]'], ['#hasil', '.crw']]) { const x = $(d); if (x && !x.hidden && !e.target.closest(d) && !e.target.closest(a)) x.hidden = true; }
  const b = e.target.closest('[data-a]'); if (!b || b.disabled || Seret.baruSaja) return; const f = A[b.dataset.a]; if (!f) return;
  const r = f(b.dataset.v, b, e); if (r?.then) { b.classList.add('sibuk'); r.catch(gagal).finally(() => b.classList.remove('sibuk')); }
});
document.addEventListener('submit', e => { const f = e.target.closest('form[data-f]'); if (f) { e.preventDefault(); kirimForm(f); } });
document.addEventListener('input', e => {
  const t = e.target; if (t.dataset.uang != null) { const n = angkaDari(t.value); t.value = n ? n.toLocaleString('id-ID') : ''; }
  if (t.dataset.cari) { U.cari[t.dataset.cari] = t.value; clearTimeout(U.tc); U.tc = setTimeout(() => Layar.gambar(), 120); } if (t.id === 'cepat') cariCepat(t.value); if (t.dataset.i && C[t.dataset.i]) C[t.dataset.i](t, e);
});
document.addEventListener('change', e => { const t = e.target; if (t.tagName === 'SELECT') t.dataset.kotor = 1; if (t.dataset.c && C[t.dataset.c]) { const r = C[t.dataset.c](t); r?.catch?.(gagal); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#dlg')?.open && Kulit.kanan) Kulit.tutupKanan(); if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && $('#cepat')) { e.preventDefault(); $('#cepat').focus(); } });

function cariCepat(q) {
  const d = $('#hasil'); q = q.trim().toLowerCase(); if (q.length < 2) { d.hidden = true; return; } const a = [], m = (...x) => x.some(s => String(s || '').toLowerCase().includes(q));
  if (level('papan') || level('klien')) T('proyek').filter(p => m(p.nama, p.kode, klP(p).nama_usaha)).slice(0, 6).forEach(p => a.push(['papan', p.nama, `${klP(p).nama_usaha}, ${th(p.tahap).nama}`, 'proyek', p.id]));
  if (level('klien')) T('klien').filter(k => m(k.nama_usaha, k.kontak)).slice(0, 5).forEach(k => a.push(['klien', k.nama_usaha, k.kontak, 'klienr', k.id])); if (level('calon')) T('calon_klien').filter(k => m(k.nama_usaha, k.kontak)).slice(0, 5).forEach(k => a.push(['calon', k.nama_usaha, k.status, 'calonr', k.id]));
  if (level('tagihan')) T('tagihan').filter(i => m(i.nomor, i.uraian)).slice(0, 5).forEach(i => a.push(['tagihan', i.nomor, `${i.uraian}, ${rp(i.jumlah)}`, 'invoice', i.id])); if (level('brankas')) window.Brankas?.cari(q).slice(0, 5).forEach(x => a.push(['brankas', x.layanan, x.pengguna, 'buka', 'brankas']));
  d.innerHTML = a.map(x => `<button data-a="${x[3]}" data-v="${x[4]}">${ik(x[0])}<span>${esc(x[1])}<small class="k">${esc(x[2])}</small></span></button>`).join('') || '<p class="k" style="padding:12px">Tidak ditemukan. Coba kata lain.</p>'; d.hidden = false;
}

/* ---------- seret kartu: tetikus langsung, HP tekan lama ---------- */
const Seret = {
  jalan: null, baruSaja: false, tunda: 0,
  pasang(papan) {
    papan.addEventListener('pointerdown', e => {
      const k = e.target.closest('.krt[data-id]'); if (!k || e.button || k.dataset.kunci) return; const x0 = e.clientX, y0 = e.clientY, hp = e.pointerType !== 'mouse'; let t, mulai = false, kl2, dx, dy, sasar, raf;
      const angkat = () => { mulai = true; this.jalan = k; const r = k.getBoundingClientRect(); dx = x0 - r.left; dy = y0 - r.top; kl2 = k.cloneNode(true); kl2.classList.add('terbang'); kl2.style.width = r.width + 'px'; document.body.append(kl2); k.classList.add('angkat'); papan.style.scrollSnapType = 'none'; if (hp) navigator.vibrate?.(15); pindah(x0, y0); gulir(); };
      const pindah = (x, y) => { kl2.style.left = x - dx + 'px'; kl2.style.top = y - dy + 'px'; const c = document.elementFromPoint(x, y)?.closest('.col'); if (c !== sasar) { sasar?.classList.remove('sasar'); sasar = c; if (c && !c.contains(k)) c.classList.add('sasar'); } this.x = x; };
      const gulir = () => { if (!mulai) return; const r = papan.getBoundingClientRect(), t0 = 70, v = this.x < r.left + t0 ? -1 : this.x > r.right - t0 ? 1 : 0; if (v) papan.scrollLeft += v * 11; raf = requestAnimationFrame(gulir); };
      const gerak = ev => { if (mulai) { ev.preventDefault(); pindah(ev.clientX, ev.clientY); return; } const j = Math.hypot(ev.clientX - x0, ev.clientY - y0); if (hp) { if (j > 9) selesai(); } else if (j > 6) angkat(); };
      const tahan = ev => { if (mulai) ev.preventDefault(); };
      const selesai = ev => { clearTimeout(t); cancelAnimationFrame(raf); removeEventListener('pointermove', gerak); removeEventListener('pointerup', selesai); removeEventListener('pointercancel', selesai); document.removeEventListener('touchmove', tahan); if (!mulai) return; mulai = false; kl2.remove(); k.classList.remove('angkat'); sasar?.classList.remove('sasar'); papan.style.scrollSnapType = ''; this.jalan = null; this.baruSaja = true; setTimeout(() => this.baruSaja = false, 60); const tj = sasar?.dataset.t; if (ev?.type === 'pointerup' && tj && !sasar.contains(k)) papan.dataset.jenis === 'calon' ? A.seretcalon?.(k.dataset.id, tj) : mintaPindah(pr(k.dataset.id), +tj); if (this.tunda) { this.tunda = 0; Layar.gambar(); } };
      addEventListener('pointermove', gerak, { passive: false }); addEventListener('pointerup', selesai); addEventListener('pointercancel', selesai); document.addEventListener('touchmove', tahan, { passive: false }); if (hp) t = setTimeout(angkat, 380);
    });
  }
};
