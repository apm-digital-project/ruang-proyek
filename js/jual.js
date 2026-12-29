/* jual.js — halaman jualan publik. Isinya tampil dari berkas ini dulu, lalu disamakan dengan versi yang diterbitkan. */
(function () {
  var $ = function (s) { return document.querySelector(s); }, q = new URLSearchParams(location.search), SAL = ['wa', 'fb', 'ig', 'tt', 'tg', 'x', 'email', 'qr'], dari = SAL.indexOf(q.get('dari')) >= 0 ? q.get('dari') : 'langsung', tim = q.get('tim') === '1';
  var BAWAAN = { judul: 'Wujudkan aplikasi usaha Anda tanpa ribet', kalimat: 'Kami membuat aplikasi web dan Android sesuai alur kerja usaha Anda, lengkap dengan panduan pasang dan pendampingan.', tombol: 'Konsultasi gratis', warna: '#010821', wa: '', paket: [['Custom', 'mulai Rp 5.000.000', 'Dibuat khusus sesuai alur kerja usaha Anda', false], ['Beli putus', 'Rp 4.500.000', 'Aplikasi siap pakai, jadi milik Anda', true], ['Langganan', 'Rp 250.000 per bulan', 'Biaya ringan, dukungan selama aktif', false]] };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function api(aksi, isi) { if (window.RP_KIRIM) return Promise.resolve(window.RP_KIRIM({ action: aksi, payload: isi })); var u = window.RP && window.RP.GAS_URL; if (!/^https?:/.test(u || '')) return Promise.reject(new Error('Alamat server belum diisi.')); return fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: aksi, payload: isi || {} }) }).then(function (r) { return r.json(); }); }
  function terang(c) { var v = [1, 3, 5].map(function (i) { var x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2] > .36; }
  function gambar(i, x) {
    x = x || {}; var w = /^#[0-9a-f]{6}$/i.test(i.warna) ? i.warna : '#010821', t = terang(w), r = document.documentElement.style; r.setProperty('--w', w); r.setProperty('--t', t ? '#0f1a44' : '#fff'); if (window.RPC) RPC.studio(w).forEach(function (c, n) { r.setProperty('--s' + n, c); }); (t ? ['#a8854a', '#7d6236', '#121b2d'] : ['#c9a86a', '#9a7c45', '#f2ede1']).forEach(function (c, n) { $('#l' + (n + 1)).setAttribute('fill', c); });
    $('#judul').textContent = i.judul; $('#kalimat').textContent = i.kalimat; $('#tombol').textContent = i.tombol; if (x.usaha) { $('#usaha').textContent = x.usaha; $('#kaki').textContent = x.usaha + ', ' + (x.moto || ''); } if (x.moto) $('#moto').textContent = x.moto;
    $('#paket').innerHTML = (i.paket || []).map(function (p, n) { return '<article' + (p[3] ? ' class="top"' : '') + '><h3>' + esc(p[0]) + (p[3] ? '<em>Paling diminati</em>' : '') + '</h3><b>' + esc(p[1]) + '</b><p>' + esc(p[2]) + '</p><button data-p="' + n + '">Pilih paket ini</button></article>'; }).join('');
    pamer(i.contoh); contoh(i.contoh);
    var s = $('#pilih'), lama = s.value; s.innerHTML = '<option>Belum tahu</option>' + (i.paket || []).map(function (p) { return '<option>' + esc(p[0]) + '</option>'; }).join(''); if (lama) s.value = lama;
    var n = String(i.wa || x.wa || '').replace(/\D/g, '').replace(/^0/, '62'); if (n) { $('#wa').hidden = false; $('#wa').href = 'https://wa.me/' + n + '?text=' + encodeURIComponent('Halo, saya ingin konsultasi pembuatan aplikasi.'); }
  }
  /* ---------- contoh aplikasi: satu panggung laptop, tablet, dan HP untuk tiap kategori.
     Kategori digeser dengan jari, ditarik dengan tetikus, atau memakai tombol panah. Nama aplikasi ditekan untuk mengganti isi layarnya. */
  var C = { K: [], pilih: [], foto: {}, diam: false, kini: 0 }, rel = $('#rel'), tenang = matchMedia('(prefers-reduced-motion:reduce)');
  function kartu() { return [].slice.call(rel.children); }
  function pusat(k) { return k.offsetLeft - rel.offsetLeft + k.offsetWidth / 2 - rel.clientWidth / 2; }
  function apl(n) { return C.K[n].a[C.pilih[n]]; }
  /* panggung di bagian atas: layar asli Ruang Proyek dulu, lalu beberapa contoh aplikasi bergantian */
  var PM = { a: [], n: -1, tampak: true };
  function pamer(semua) {
    if (!window.RPC) return; var G = RPC.isi(semua), pil = ['kasir', 'dash', 'salon'].map(function (g) { return G.filter(function (x) { return x.g === g; })[0]; }).filter(Boolean), a = (pil.length ? pil : (G.length ? G : RPC.bawaan).slice(0, 3)).map(function (x) { return { x: { g: x.g }, k: 'Contoh tampilan: ' + x.n }; });
    if (!window.RP_KIRIM) a.unshift({ x: { g: 'dash' }, k: 'Ruang Proyek, aplikasi buatan kami. Data contoh.', f: { l: './img/pamer-l.webp', b: './img/pamer-b.webp', f: './img/pamer-f.webp' } }); PM.a = a; if (PM.n < 0) gantiP(0);
  }
  function gantiP(n) {
    PM.n = n; var i = PM.a[n], w = $('#pamer'), lama = w.lastElementChild, b = document.createElement('div'); b.innerHTML = RPC.pentas(i.x, '#010821', i.f, 0, 1); if (lama) b.className = 'msk'; w.appendChild(b); $('#ktp').textContent = i.k; void b.offsetWidth; b.className = ''; RPC.hidup(b.firstChild, PM.tampak);
    if (lama) { lama.className = 'klr'; setTimeout(function () { RPC.hidup(lama.firstChild, false); lama.remove(); }, 800); }
  }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { PM.tampak = e[0].isIntersecting; var k = $('#pamer').lastElementChild; if (k) RPC.hidup(k.firstChild, PM.tampak); }, { threshold: .15 }).observe($('#pamer'));
  setInterval(function () { if (PM.a.length > 1 && PM.tampak && !document.hidden && !tenang.matches) gantiP((PM.n + 1) % PM.a.length); }, 6500);
  function nyala() { if (window.RPC) kartu().forEach(function (k, n) { RPC.hidup(k.querySelector('rp-pentas'), !!C.tampak && n === C.kini); }); }
  /* hanya kategori yang tampil dan tetangganya yang digambar, supaya HP tetap ringan */
  function gambarP(n, paksa) {
    var k = kartu()[n]; if (!k) return; var x = apl(n), p = k.querySelector('.pgg'), kunci = x.n + '|' + x.g; if (!paksa && p.dataset.isi === kunci) return; p.dataset.isi = kunci;
    p.innerHTML = RPC.pentas(x, RPC.latar(C.K[n].k, n), { l: C.foto[x.l], b: C.foto[x.b], f: C.foto[x.f] }); nyala();
    ['l', 'b', 'f'].forEach(function (j) { var id = x[j]; if (!id || id in C.foto) return; C.foto[id] = ''; var pakai = function (d) { C.foto[id] = d; if (p.dataset.isi === kunci) gambarP(n, true); }, kk = 'rpj_f_' + id, s; try { s = localStorage.getItem(kk); } catch (e) { } if (s) return setTimeout(function () { pakai(s); }); api('publik.foto', { id: id }).then(function (r) { if (r.ok && /^data:image\//.test(r.data)) { pakai(r.data); try { localStorage.setItem(kk, r.data); } catch (e) { } } }).catch(function () { }); });
  }
  function rincian(n) {
    var k = kartu()[n], x = apl(n); k.querySelectorAll('.apl button').forEach(function (b, i) { b.setAttribute('aria-pressed', i === C.pilih[n]); });
    k.querySelector('.rin').innerHTML = '<b>' + esc(x.n) + '</b><p>' + esc(x.d) + '</p><div>' + (/^https:\/\//.test(x.t || '') ? '<a target="_blank" rel="noopener" href="' + esc(x.t) + '">Coba demo</a>' : '') + '<button data-c="' + esc(x.n) + '">Saya mau seperti ini</button></div>';
  }
  function pilihA(n, i) { C.pilih[n] = i; gambarP(n); rincian(n); var p = kartu()[n].querySelector('rp-pentas'); if (!tenang.matches && p.animate) p.shadowRoot.querySelectorAll('.ly').forEach(function (l, j) { l.animate([{ opacity: 0, transform: 'translateY(3%)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: j * 70, fill: 'backwards', easing: 'ease-out' }); }); }
  function atur() {
    var A = kartu(), dekat = 0, jd = 1e9; A.forEach(function (k, n) {
      var d = (pusat(k) - rel.scrollLeft) / k.offsetWidth; if (Math.abs(d) < jd) { jd = Math.abs(d); dekat = n; } if (Math.abs(d) > 1.6) return; gambarP(n);
      var e = Math.max(-1.2, Math.min(1.2, d)), g = tenang.matches ? 0 : 1; k.querySelector('.pgg').style.transform = 'scale(' + (1 - Math.abs(e) * .06 * g).toFixed(3) + ')';
      if (g) k.querySelector('rp-pentas').shadowRoot.querySelectorAll('.dv').forEach(function (v) { var z = +v.dataset.d; v.style.transform = Math.abs(e) < .004 ? '' : 'translateX(' + (e * [0, 5, 13, 24][z]).toFixed(2) + 'em)'; });
      k.querySelector('.ket').style.opacity = Math.max(0, 1 - Math.abs(d) * 1.5).toFixed(2);
    });
    if (dekat !== C.kini || !C.siap) { C.siap = 1; C.kini = dekat; nyala(); A.forEach(function (k, n) { k.querySelector('.ket').inert = n !== dekat; }); [].forEach.call($('#kat').children, function (b, n) { var on = n === dekat; b.setAttribute('aria-pressed', on); if (on && $('#kat').scrollWidth > $('#kat').clientWidth) $('#kat').scrollTo({ left: b.offsetLeft - $('#kat').offsetLeft - ($('#kat').clientWidth - b.offsetWidth) / 2, behavior: tenang.matches ? 'auto' : 'smooth' }); }); }
    $('#nomor').textContent = A.length ? (dekat + 1) + ' dari ' + A.length : ''; $('#kiri').disabled = dekat < 1; $('#kanan').disabled = dekat >= A.length - 1;
  }
  function ke(n, langsung) { var A = kartu(); if (!A.length) return; n = Math.max(0, Math.min(A.length - 1, n)); rel.scrollTo({ left: pusat(A[n]), behavior: langsung || tenang.matches ? 'auto' : 'smooth' }); }
  function contoh(a) {
    if (!window.RPC) return; a = RPC.isi(a); var s = JSON.stringify(a); if (s === C.teks) return; C.teks = s; $('#contoh').hidden = !a.length; if (!a.length) return;
    C.K = RPC.kategori(a).map(function (k) { return { k: k, a: a.filter(function (x) { return x.k === k; }) }; }); C.pilih = C.K.map(function () { return 0; }); C.siap = 0;
    $('#kat').innerHTML = C.K.map(function (k, n) { return '<button data-n="' + n + '" aria-pressed="false">' + esc(k.k) + '</button>'; }).join(''); $('#kat').hidden = $('.navr').hidden = C.K.length < 2;
    $('#catj').textContent = (C.K.length > 1 ? C.K.length + ' bidang, ' : '') + a.length + ' aplikasi. Geser ke kiri atau kanan, lalu tekan nama aplikasinya.';
    rel.innerHTML = C.K.map(function (k, n) { return '<article aria-label="' + esc(k.k) + '"><div class="pgg" style="background:' + RPC.latar(k.k, n) + '"></div><div class="ket"><h3>' + esc(k.k) + '</h3><div class="apl" role="group" aria-label="Aplikasi ' + esc(k.k) + '">' + k.a.map(function (x, i) { return '<button data-i="' + i + '">' + esc(x.n) + '</button>'; }).join('') + '</div><div class="rin"></div></div></article>'; }).join('');
    C.K.forEach(function (k, n) { rincian(n); }); $('#catc').textContent = a.some(function (x) { return !(x.f && x.l && x.b); }) ? 'Contoh tampilan. Nama dan angka di dalam layar adalah karangan.' : ''; ke(0, true); atur();
  }
  (function () {
    var tunggu = 0, T = null, geser = 0; rel.addEventListener('scroll', function () { if (!tunggu) tunggu = requestAnimationFrame(function () { tunggu = 0; atur(); }); }, { passive: true });
    var henti = function () { C.diam = true; };
    $('#kiri').onclick = function () { henti(); ke(C.kini - 1); }; $('#kanan').onclick = function () { henti(); ke(C.kini + 1); };
    rel.addEventListener('keydown', function (e) { if (e.target !== rel || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; e.preventDefault(); henti(); ke(C.kini + (e.key === 'ArrowRight' ? 1 : -1)); });
    $('#kat').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { henti(); ke(+b.dataset.n, Math.abs(b.dataset.n - C.kini) > 3); } });
    rel.addEventListener('click', function (e) { if (Date.now() - geser < 250) return; var k = e.target.closest('article'), n = kartu().indexOf(k), b = e.target.closest('.apl button'); henti(); if (b) pilihA(n, +b.dataset.i); else if (n >= 0 && n !== C.kini) ke(n); });
    /* tarik dengan tetikus: ikut gerakan tangan, lalu berhenti di kategori terdekat sesuai kecepatan lepasnya */
    rel.addEventListener('pointerdown', function (e) { henti(); if (e.pointerType !== 'mouse' || e.button) return; T = { x: e.clientX, s: rel.scrollLeft, v: 0, lx: e.clientX, lt: e.timeStamp, n: C.kini, jauh: false }; });
    addEventListener('pointermove', function (e) { if (!T) return; var g = e.clientX - T.x; if (!T.jauh && Math.abs(g) < 6) return; T.jauh = true; rel.classList.add('tarik'); rel.scrollLeft = T.s - g; var dt = e.timeStamp - T.lt; if (dt > 0) T.v = .7 * (e.clientX - T.lx) / dt + .3 * T.v; T.lx = e.clientX; T.lt = e.timeStamp; });
    var lepas = function (e) { if (!T) return; var t = T; T = null; if (!t.jauh) return; geser = Date.now(); var v = e.timeStamp - t.lt > 90 ? 0 : t.v, n = C.kini, g = e.clientX - t.x; if (n === t.n && (Math.abs(v) > .35 || Math.abs(g) > rel.clientWidth * .16)) n += (Math.abs(v) > .35 ? v : g) < 0 ? 1 : -1; ke(n); setTimeout(function () { rel.classList.remove('tarik'); }, tenang.matches ? 0 : 560); };
    addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas); rel.addEventListener('dragstart', function (e) { e.preventDefault(); });
    addEventListener('resize', function () { ke(C.kini, true); atur(); });
    /* berganti sendiri sebagai petunjuk: semua aplikasi di satu kategori, lalu kategori berikutnya. Berhenti begitu disentuh. */
    C.tampak = !window.IntersectionObserver; if (!C.tampak) new IntersectionObserver(function (x) { C.tampak = x[0].isIntersecting; nyala(); }, { threshold: .3 }).observe(rel);
    setInterval(function () { if (C.diam || !C.tampak || tenang.matches || document.hidden || rel.matches(':hover') || !C.K.length) return; var n = C.kini, i = C.pilih[n] + 1; if (i < C.K[n].a.length) pilihA(n, i); else ke(n + 1 < C.K.length ? n + 1 : 0, n + 1 >= C.K.length); }, 6000);
  })();
  function catat(tombol) { if (tim) return; try { var k = 'rpj_' + dari + (tombol ? '_t' : ''), h = new Date().toISOString().slice(0, 10); if (localStorage.getItem(k) === h) return; localStorage.setItem(k, h); } catch (e) { } api('publik.kunjungan', { dari: dari, tombol: !!tombol }).catch(function () { }); }
  var awal = {}; try { awal = JSON.parse($('#isi').textContent); } catch (e) { } try { if (!awal.judul) awal = (JSON.parse(localStorage.getItem('rpj_isi')) || {}); } catch (e) { }
  /* kunjungan pertama: harga ditahan sampai server menjawab, supaya pengunjung tidak sempat melihat harga bawaan yang lama */
  var baru = !(awal.isi || awal).judul, buka = function () { $('#paket').classList.remove('tunggu'); }, gagalMuat = function () { if (baru && $('#paket').classList.contains('tunggu')) { [].forEach.call(document.querySelectorAll('#paket b'), function (b) { b.textContent = 'Tanya harganya'; }); buka(); } };
  gambar(Object.assign({}, BAWAAN, awal.isi || awal), awal); if (baru) { $('#paket').classList.add('tunggu'); setTimeout(gagalMuat, 9000); }
  api('publik.jualan').then(function (r) { if (!r.ok) gagalMuat(); if (r.ok) { buka(); gambar(Object.assign({}, BAWAAN, r.data.isi), r.data); try { localStorage.setItem('rpj_isi', JSON.stringify(r.data)); } catch (e) { } } }).catch(gagalMuat);
  setTimeout(function () { catat(false); }, 1500);
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) { $('#pilih').selectedIndex = +b.dataset.p + 1; $('#konsultasi').scrollIntoView(); } var c = e.target.closest('[data-c]'); if (c) { var t = $('#f').kebutuhan, aw = 'Saya tertarik aplikasi seperti '; if (!t.value.trim() || t.value.indexOf(aw) === 0) t.value = aw + c.dataset.c + '. '; $('#konsultasi').scrollIntoView(); } if (b || c || e.target.closest('#tombol,#wa')) catat(true); });
  $('#f').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, b = f.querySelector('button'), h = $('#hasil'); if (b.disabled) return; b.disabled = true; b.textContent = 'Mengirim...'; h.innerHTML = '';
    var pk = f.paket.selectedIndex > 0 ? 'Paket ' + f.paket.value + '. ' : '';
    api('publik.konsultasi', { nama: f.nama.value, wa: f.wa.value, usaha: f.usaha.value, kebutuhan: pk + f.kebutuhan.value, situs: f.situs.value, dari: dari }).then(function (r) { if (!r.ok) throw new Error(r.error.message); f.reset(); h.innerHTML = '<p class="pes">Terima kasih. Permintaan Anda sudah kami terima, dan kami akan menghubungi lewat WhatsApp.</p>'; }).catch(function (x) { h.innerHTML = '<p class="pes x">' + esc(/fetch|JSON|network/i.test(x.message) ? 'Tidak bisa terhubung. Periksa internet Anda, lalu coba lagi.' : x.message) + '</p>'; }).then(function () { b.disabled = false; b.textContent = 'Kirim permintaan konsultasi'; });
  });
})();
