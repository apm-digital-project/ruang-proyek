/* inti.js — data di browser, sambungan ke server, dan aturan yang dipakai semua halaman.
 * Pindah menu tidak pernah menunggu server: semua halaman digambar dari data yang sudah ada di sini. */
const VERSI = '1.3.1';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jeda = ms => new Promise(r => setTimeout(r, ms)), acakId = () => 'x' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), hari = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const tgl = s => s ? `${+s.slice(8, 10)} ${BLN[s.slice(5, 7) - 1]} ${s.slice(0, 4)}` : '-', tglp = s => s ? `${+s.slice(8, 10)} ${BLN[s.slice(5, 7) - 1]}` : '-', wkt = s => s ? `${s.slice(0, 10) === hari() ? 'Hari ini' : s.slice(0, 10) === hari(-1) ? 'Kemarin' : tgl(s)}${s.length > 10 ? ', ' + s.slice(11, 16) : ''}` : '-';
const beda = s => s ? Math.round((Date.UTC(s.slice(0, 4), s.slice(5, 7) - 1, s.slice(8, 10)) - Date.UTC(...hari().split('-').map((x, i) => i === 1 ? x - 1 : +x))) / 864e5) : 9999;
const rp = n => (n < 0 ? '-' : '') + 'Rp ' + Math.abs(Math.round(n || 0)).toLocaleString('id-ID'), jt = n => { const a = Math.abs(n); return a >= 1e9 ? (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M' : a >= 1e6 ? (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt' : a >= 1e3 ? Math.round(n / 1e3) + ' rb' : String(n); };
const jml = (a, k = 'jumlah') => a.reduce((s, x) => s + (+x[k] || 0), 0), inis = s => String(s || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const hp62 = s => String(s || '').replace(/\D/g, '').replace(/^0/, '62').replace(/^8/, '628'), waLink = (n, t) => `https://wa.me/${n ? hp62(n) : ''}?text=${encodeURIComponent(t || '')}`;
const angkaDari = s => +String(s || '').replace(/[^\d]/g, '') || 0;

/* ---------- penyimpanan per perangkat: sesi biasa hilang saat tab ditutup, "Tetap masuk" bertahan ---------- */
const DEMO = !!window.RP_DEMO, KUNCI = DEMO ? 'rpdemo_' : 'rp_';
const Simpan = {
  tetap: false,
  w() { return this.tetap ? localStorage : sessionStorage; },
  set(k, v) { try { this.w().setItem(KUNCI + k, typeof v === 'string' ? v : JSON.stringify(v)); } catch { } },
  get(k) { try { return sessionStorage.getItem(KUNCI + k) ?? localStorage.getItem(KUNCI + k); } catch { return null; } },
  json(k) { try { return JSON.parse(this.get(k)); } catch { return null; } },
  del(k) { try { sessionStorage.removeItem(KUNCI + k); localStorage.removeItem(KUNCI + k); } catch { } }
};
const Suka = { d: (() => { try { return JSON.parse(localStorage.getItem(KUNCI + 'suka')) || {}; } catch { return {}; } })(), set(k, v) { this.d[k] = v; try { localStorage.setItem(KUNCI + 'suka', JSON.stringify(this.d)); } catch { } } };

/* ---------- sambungan ke server ---------- */
class Galat extends Error { constructor(e) { super(e.message); this.code = e.code; this.data = e.data; } }
const API = {
  token: '', jalan: 0,
  siap() { return DEMO || /^https:\/\/script\.google\.com\/.+\/exec$/.test(window.RP?.GAS_URL || '') || /^http:\/\/localhost/.test(window.RP?.GAS_URL || ''); },
  async kirim(req, coba, ulang) {
    if (window.RP_KIRIM) return window.RP_KIRIM(req);
    if (!this.siap()) throw new Galat({ code: 'CONFIG', message: 'Alamat server belum diisi. Buka berkas js/config.js, lalu tempel URL /exec dari Apps Script.' });
    const c = new AbortController, t = setTimeout(() => c.abort(), 45000);
    try {
      const r = await fetch(window.RP.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c.signal });
      const j = JSON.parse(await r.text());
      if (!j.ok && j.error?.code === 'SIBUK' && coba < 3) { await jeda(700 * (coba + 1)); return this.kirim(req, coba + 1, ulang); }
      return j;
    } catch (e) {
      if (e instanceof Galat) throw e;
      if (ulang && coba < 2) { await jeda(600 * (coba + 1)); return this.kirim(req, coba + 1, ulang); }
      throw new Galat({ code: 'JARINGAN', message: navigator.onLine === false ? 'Tidak ada internet. Perubahan belum tersimpan.' : e.name === 'AbortError' ? 'Server terlalu lama menjawab. Coba lagi.' : 'Tidak bisa terhubung ke server. Coba lagi.' });
    } finally { clearTimeout(t); }
  },
  async panggil(action, payload, { ulang = true, token } = {}) {
    const r = await this.kirim({ action, token: token ?? this.token, payload: payload || {} }, 0, ulang);
    if (r.tokenBaru) { this.token = r.tokenBaru; Simpan.set(D.portal ? 'ktok' : 'tok', r.tokenBaru); }
    if (!r.ok) { if (r.error.code === 'SESI') Sesi.habis(r.error.message); throw new Galat(r.error); }
    D.putus = false; return r;
  }
};
const baca = async (a, p) => (await API.panggil(a, p)).data;

/* ---------- gudang data di browser ---------- */
const D = { t: {}, me: null, izin: {}, v: {}, bawaan: {}, n: 0, putus: false, sinkron: 0, portal: null, _i: {}, _m: {} };
const T = t => D.t[t] || [], idx = t => { const c = D._i[t]; if (c && c.n === D.n) return c.m; const m = new Map(T(t).map(r => [r.id, r])); D._i[t] = { n: D.n, m }; return m; }, ambil = (t, id) => idx(t).get(id);
const ingat = (k, f) => { const c = D._m[k]; if (c && c.n === D.n) return c.v; const v = f(); D._m[k] = { n: D.n, v }; return v; };
const kelompok = (t, k = 'proyek_id') => ingat('g' + t + k, () => { const m = new Map; for (const r of T(t)) { const x = m.get(r[k]); x ? x.push(r) : m.set(r[k], [r]); } return m; }), milik = (t, id, k) => kelompok(t, k).get(id) || [];
const berubahD = () => { D.n++; };
const gabung = (ubah, hapus) => { for (const t in ubah || {}) { const m = new Map(T(t).map((r, i) => [r.id, i])), a = [...T(t)]; for (const r of ubah[t]) m.has(r.id) ? a[m.get(r.id)] = r : a.push(r); D.t[t] = a; } for (const t in hapus || {}) { const h = new Set(hapus[t]); if (D.t[t]) D.t[t] = T(t).filter(r => !h.has(r.id)); } berubahD(); };
const pasangPotret = p => { D.me = p.me; D.izin = p.izin; D.bawaan = p.bawaan; D.v = p.v; Object.assign(D.t, p.t); D.sinkron = Date.now(); berubahD(); simpanPotret(); };
let tSimpan; const simpanPotret = () => { clearTimeout(tSimpan); tSimpan = setTimeout(() => Simpan.set('potret', { me: D.me, izin: D.izin, bawaan: D.bawaan, v: D.v, t: D.t }), 500); };
const set = k => ingat('set', () => Object.assign({}, D.bawaan, Object.fromEntries(T('pengaturan').map(r => [r.id, r.nilai]))))[k];
const level = m => D.izin[m] || 0, owner = () => D.me?.peran === 'Owner';

/* Setiap simpan: layar berubah dulu (opt), lalu server. Bila server menolak, layar dikembalikan seperti semula. */
let nTulis = 0;
async function tulis(aksi, isi, { opt, senyap } = {}) {
  const lama = [];
  for (const [t, id, x] of opt || []) { const r = ambil(t, id); if (r) { lama.push([t, { ...r }]); Object.assign(r, x); } }
  if (lama.length) { berubahD(); Layar.gambar(); }
  nTulis++; if (!senyap) Layar.sinkron(1);
  try {
    const r = await API.panggil(aksi, { ...isi, _sekali: acakId() }, { ulang: false });
    if (r.v) for (const k in r.v) if (D.v[k] === r.v[k][0]) D.v[k] = r.v[k][1];          // versi hanya diterima bila tidak ada perubahan orang lain yang terlewat
    if (r.portal) { D.portal = r.portal; Simpan.set('portal', r.portal); }
    gabung(r.ubah, r.hapus); D.sinkron = Date.now(); if (!D.portal) simpanPotret();
    if (r.brankas) window.Brankas?.pasang(r.brankas);
    if (r.wa?.length) Pesan.siap(r.wa);
    if (r.nq) kuras();
    Layar.gambar(); return r;
  } catch (e) {
    for (const [t, r] of lama) { const x = ambil(t, r.id); if (x) Object.assign(x, r); }
    if (lama.length) berubahD(); if (e.code === 'JARINGAN') D.putus = true; Layar.gambar(); if (e.code === 'BENTROK') Sesi.cek(1); throw e;
  } finally { nTulis--; if (!nTulis) Layar.sinkron(0); }
}
let tKuras; const kuras = () => { clearTimeout(tKuras); tKuras = setTimeout(() => { if (!D.portal) tulis('notif.kuras', {}, { senyap: 1 }).catch(() => { }); }, 700); };

const Sesi = {
  async cek(paksa) {                                                                     // cek ringan: hanya tabel yang berubah yang dikirim
    if (!API.token || nTulis && !paksa) return;
    try {
      if (D.portal) { const p = await baca('portal.data', { vd: D.portal.vd }); if (!p.sama) { D.portal = p; Simpan.set('portal', p); Layar.gambar(1); } return; }
      const n = nTulis, p = await baca('data.cek', { v: D.v }); if (nTulis !== n) return; D.sinkron = Date.now();
      if (!p.sama) { pasangPotret(p); Layar.gambar(1); } else Layar.status();
    } catch (e) { if (e.code === 'JARINGAN') { D.putus = true; Layar.status(); } }
  },
  mulai() { let akhir = Date.now(), gerak = Date.now(); for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => gerak = Date.now(), { passive: true }); setInterval(() => { if (document.hidden || !API.token) return; const j = Date.now() - gerak > 120000 ? 180000 : 60000; if (Date.now() - akhir >= j) { akhir = Date.now(); this.cek(); } }, 5000); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - akhir > 30000) { akhir = Date.now(); this.cek(); } }); addEventListener('online', () => { D.putus = false; this.cek(); }); addEventListener('offline', () => { D.putus = true; Layar.status(); }); },
  keluar() { ['tok', 'potret', 'ktok', 'portal'].forEach(k => Simpan.del(k)); API.token = ''; Object.assign(D, { t: {}, me: null, izin: {}, v: {}, portal: null }); berubahD(); window.Brankas?.kunciPaksa(); },
  habis(m) { if (!API.token) return; const k = !!D.portal; this.keluar(); Layar.pintu(k ? 'klien' : 'tim', m); }
};

/* ---------- aturan yang sama dengan server, supaya jawaban muncul seketika. Server tetap memeriksa ulang. ---------- */
const POKOK = ['DP', 'Termin', 'Pelunasan', 'Biaya awal', 'Bayar penuh'], MODEL = ['Custom', 'Beli putus', 'Langganan'], PLAT = ['Web + PWA', 'Android (APK)', 'Web + Android'];
const JAKUN = ['Login admin', 'Hosting', 'Backend', 'Email', 'Database', 'Domain', 'WhatsApp API', 'AI API', 'Lainnya'], SUMBER = ['Iklan', 'Halaman jualan', 'WhatsApp', 'Rekomendasi', 'Facebook', 'Instagram', 'TikTok', 'Lainnya'];
const SAL = { wa: 'WhatsApp', fb: 'Facebook', ig: 'Instagram', tt: 'TikTok', tg: 'Telegram', x: 'X', email: 'Email', qr: 'Kode QR', langsung: 'Langsung' };
const kl = id => ambil('klien', id) || { nama_usaha: 'Klien', kontak: '', wa: '' }, pr = id => ambil('proyek', id), klP = p => kl(p?.klien_id), th = n => ambil('tahap', String(n)) || { nama: 'Tahap ' + n, persen: 0 }, org = id => ambil('pengguna', id)?.nama || 'Belum dipilih';
const persen = p => p.persen_manual !== '' && p.persen_manual != null ? +p.persen_manual : th(p.tahap).persen, aktif = () => T('proyek').filter(p => p.status === 'Aktif'), jalan = () => aktif().filter(p => p.tahap < 8);
const tkP = id => milik('tiket', id), tkBuka = id => tkP(id).filter(t => t.status !== 'Selesai'), inv = id => milik('tagihan', id), telat = i => i.status === 'Terkirim' && beda(i.jatuh_tempo) < 0, belum = i => i.status === 'Terkirim' || i.status === 'Diperiksa';
const putaran = p => p.tahap <= 4 ? 1 : p.tahap === 5 ? 2 : 3, garansi = p => p.tahap === 8 && p.garansi_sampai && beda(p.garansi_sampai) >= 0;
function syarat(p, dari, ke) {
  const a = [];
  for (let t = dari + 1; t <= ke; t++) {
    if (t === 2) a.push(['DP, biaya awal, atau bayar penuh sudah lunas', p.dp_lunas]);
    if (t === 3 && p.model === 'Custom') a.push(['Klien sudah menyetujui PRD & desain', !!p.desain_disetujui_pada]);
    if (t === 7) a.push(['Semua tiket sudah selesai', !tkBuka(p.id).length], ['Klien sudah menyetujui hasil', !!p.hasil_disetujui_pada]);
    if (t === 8) a.push(['Semua tagihan lunas', p.lunas], ['Ada rilis berstatus Final', milik('rilis', p.id).some(r => r.status === 'Final')], ['Akun proyek tercatat lengkap' + (p.akun_kurang?.length ? ` (kurang: ${p.akun_kurang.join(', ')})` : ''), !p.akun_kurang?.length]);
  }
  return a;
}
/* uang */
const lunasD = ingatT => T('tagihan').filter(i => i.status === 'Lunas'), bl0 = n => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - n); return iso(d).slice(0, 7); }, deret = n => Array.from({ length: n }, (_, i) => bl0(n - 1 - i)), nmBl = k => BLN[k.slice(5) - 1], nmBlP = k => `${nmBl(k)} ${k.slice(0, 4)}`;
const masukBl = k => ingat('mb' + k, () => jml(T('tagihan').filter(i => i.status === 'Lunas' && i.dibayar_pada.startsWith(k)))), keluarBl = k => ingat('kb' + k, () => jml(T('biaya').filter(b => b.tanggal.startsWith(k)))), labaBl = k => masukBl(k) - keluarBl(k);
const masa = () => ingat('masa', () => [...T('masa_berlaku').map(m => ({ ...m, h: m.habis_pada })), ...aktif().filter(p => garansi(p)).map(p => ({ id: 'g' + p.id, garansi: p.id, proyek_id: p.id, jenis: 'Garansi', nama: p.nama, h: p.garansi_sampai, biaya: 0 }))].sort((a, b) => a.h < b.h ? -1 : 1));
