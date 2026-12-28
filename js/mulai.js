/* mulai.js — urutan membuka aplikasi. Bila sudah pernah masuk, layar langsung tampil dari data tersimpan. */
const siapkanLatar = () => { const f = () => { if (level('brankas') && !Brankas.d) Brankas.muat(); if (level('jualan') && !JL.data) JL.muat(); }; if (level('brankas') || level('jualan')) (window.requestIdleCallback || (g => setTimeout(g, 1500)))(f, { timeout: 4000 }); };
async function mulai() {
  pasangTema(); bacaJalur(); if (!DEMO && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => { });
  Sesi.mulai(); try { Simpan.tetap = !!localStorage.getItem(KUNCI + 'tok') || !!localStorage.getItem(KUNCI + 'ktok'); } catch { }
  if (U.pub === 'k') { const t = Simpan.get('ktok'), p = Simpan.json('portal'); if (t && p && Simpan.get('kkode') === U.arg[0]) { API.token = t; D.portal = p; Portal.gambar(); Sesi.cek(1); return; } return Pintu.klien(); }
  if (U.pub) return Publik[U.pub]();
  const t = Simpan.get('tok'), p = Simpan.json('potret'); if (!t) return Pintu.tim(); API.token = t;
  if (p?.me) { Object.assign(D, { me: p.me, izin: p.izin, bawaan: p.bawaan, v: p.v, t: p.t }); berubahD(); Layar.tim(); Sesi.cek(1); siapkanLatar(); return; }
  try { pasangPotret(await baca('data.muat')); Layar.tim(); siapkanLatar(); } catch (e) { if (e.code !== 'SESI') Pintu.tim(e.message); }
}
if (!window.RP_TUNDA) mulai();
