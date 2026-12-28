/* Doğuş Cep · Evrak Arşivim (Umut 15.12): Drive'daki "RE-MAX Doğuş - <ad>" klasörü Cep içinde, alt klasörler alt başlık.
   Liste ve dosya Danışman Takip sunucusundan gelir (Evrak.js: cepEvrak / cepEvrakAc); Drive paylaşımı gerekmez.
   Danışman yalnız kendi klasörünü görür; yönetici danışman seçer. */
const EV = { veri: null, kim: '', yuk: false, ara: '', hata: '', acilan: '', bol: '' };
/* Hız (Umut 15.12 "hemen açılmalı"): son liste telefonda saklanır, ekran onunla anında açılır, arkadan tazelenir. */
const EVV = 'cep_evrak_v1';
function evSakla() { try { localStorage.setItem(EVV, JSON.stringify({ id: CO() && CO().id, kim: EV.kim, v: EV.veri })); } catch (e) {} }
try { const c = JSON.parse(localStorage.getItem(EVV)); if (c && c.v && c.v.bolumler) { EV.veri = c.v; EV.kim = c.kim || ''; EV.sakliId = c.id; } } catch (e) {}
const EV_IK = { yetki: '📝', yer: '🏠', kira: '🔑', tahliye: '📤', dekont: '🧾', fatura: '💳', kapora: '💰', satis: '🤝', es: '💍', teklif: '✉️' };
function evIkon(ad) {
  const a = String(ad).toLocaleLowerCase('tr');
  return /yetki/.test(a) ? EV_IK.yetki : /yer g/.test(a) ? EV_IK.yer : /kira s/.test(a) ? EV_IK.kira : /tahliye/.test(a) ? EV_IK.tahliye : /dekont/.test(a) ? EV_IK.dekont : /fatura/.test(a) ? EV_IK.fatura : /cayma|kapora/.test(a) ? EV_IK.kapora : /alım satım|satış/.test(a) ? EV_IK.satis : /eş rıza/.test(a) ? EV_IK.es : /teklif/.test(a) ? EV_IK.teklif : '📄';
}
async function evYukle(zorla) {
  if (EV.yuk) return; EV.yuk = true; EV.hata = '';
  try {
    const r = await pfApi('cepEvrak', { kim: EV.kim, zorla: zorla ? 1 : 0 });
    if (r && r.success) { EV.veri = r; EV.taze = Date.now(); evSakla(); } else if (!EV.veri) EV.hata = (r && r.error) || 'Evraklar alınamadı.';
  } catch (e) { if (!EV.veri) EV.hata = 'Bağlantı yok, tekrar deneyebilirsiniz.'; }
  EV.yuk = false; if (S.sekme === 'evrak') ciz();
}
const evAd = (ad, kisi) => String(ad).replace(/\.(pdf|jpe?g|png|heic|docx?)$/i, '').replace(new RegExp('\\s*_\\s*' + (kisi || '§').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$'), '').replace(/\s+_\s+/g, ' · ').replace(/_/g, ' ');
const evBoy = b => b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
function vEvrak() {
  if (EV.sakliId && CO() && EV.sakliId !== CO().id) { EV.veri = null; EV.sakliId = ''; }
  if (!EV.yuk && Date.now() - (EV.taze || 0) > 60e3) evYukle();   // telefondaki liste hemen, tazesi arkadan
  const v = EV.veri || {}, yon = CO() && CO().isAdmin, kisi = (CO() && !yon && CO().name) || '';
  const sec = yon && !EV.bol ? `<label class="evsec">Danışman <select id="evKim"><option value="">Seç…</option>${(v.danismanlar || []).map(d => `<option value="${esc(d.id)}" ${d.id === EV.kim ? 'selected' : ''}>${esc(d.ad)}</option>`).join('')}</select></label>` : '';
  const B = (v.bolumler || []), b = EV.bol && B.find(x => x.ad === EV.bol);
  let govde;
  if (EV.hata && !B.length) govde = `<p class="mesaj hata">${esc(EV.hata)}</p><button class="ana" type="button" data-evyenile="1">Tekrar dene</button>`;
  else if (!EV.veri || (!v.bolumler && EV.yuk)) govde = '<div class="iskelet"><i></i><i></i><i class="h"></i></div>';
  else if (yon && !EV.kim) govde = '<p class="not">Evraklarını görmek istediğiniz danışmanı seçin.</p>';
  else if (v.yok || !B.length) govde = '<p class="not">Henüz Drive klasöründe evrak yok. Matbu\'da hazırlanan ve yüklenen evraklar burada otomatik görünür.</p>';
  else if (!b) govde = `<div class="evbaslar">${B.map(x => `<button type="button" class="evbas" data-evbol="${esc(x.ad)}"><span class="evik">${evIkon(x.ad)}</span><b>${esc(x.ad)}</b><em>${x.adet}</em><i class="evok">›</i></button>`).join('')}</div>`;
  else {
    const q = EV.ara.trim().toLocaleLowerCase('tr'), L = q ? b.dosyalar.filter(d => (d.ad + ' ' + d.yol).toLocaleLowerCase('tr').includes(q)) : b.dosyalar;
    govde = `<input id="evAra" class="evara" type="search" placeholder="${esc(b.ad)} içinde ara: müşteri, adres, tarih…" value="${esc(EV.ara)}" autocomplete="off">
      <div class="evbol">${L.length ? L.map(d => `<button type="button" class="evdos" data-evac="${esc(d.id)}"><span class="evtip">${/pdf/.test(d.tip) ? 'PDF' : /image/.test(d.tip) ? 'FOTO' : 'DOSYA'}</span><span class="f"><b>${esc(evAd(d.ad, kisi))}</b><small>${esc([TRT(String(d.t).slice(0, 10)), d.yol, d.b ? evBoy(d.b) : ''].filter(Boolean).join(' · '))}</small></span>${EV.acilan === d.id ? '<i class="evyuk">Açılıyor…</i>' : '<i class="evok">›</i>'}</button>`).join('') : `<p class="not">${q ? 'Aramaya uyan evrak yok.' : 'Bu klasör boş.'}</p>`}</div>
      ${b.adet > b.dosyalar.length ? `<p class="not">Son ${b.dosyalar.length} evrak gösteriliyor.</p>` : ''}`;
  }
  const ust = b ? `<div class="kgeri"><button class="link" type="button" data-evbol="">‹ Evrak Arşivim</button></div>` : '';
  return `${ust}<header class="ust"><div><div class="alt">${b ? `${evIkon(b.ad)} ${b.adet} evrak` : 'Drive\'a girmeden tüm işlem evrakların'}</div><h1>${b ? esc(b.ad) : 'Evrak Arşivim'}</h1></div></header>
  <section class="kart evkart">${sec}${govde}</section>`;
}
async function evAc(id, drive) {
  const w = window.open('', '_blank'); EV.acilan = id; ciz();
  try {
    const r = await pfApi('cepEvrakAc', { id });
    if (!r || !r.success) throw new Error((r && r.error) || 'açılamadı');
    const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u8], { type: r.tip }));
    if (w) w.location.href = url; else location.href = url;
  } catch (e) { if (drive) { if (w) w.location.href = drive; else location.href = drive; } else { if (w) w.close(); EV.hata = 'Evrak açılamadı: ' + e.message; } }
  EV.acilan = ''; ciz();
}
/* Portföydeki sözleşme bağlantıları: evrak Drive paylaşımı yerine oturumla açılır, açılamazsa Drive bağlantısına döner (24.12) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-evlink]'), m = a && /\/d\/([\w-]{20,})/.exec(a.href); if (!m) return;
  e.preventDefault(); evAc(m[1], a.href);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-evac],[data-evyenile],[data-evbol]'); if (!b) return;
  if (b.dataset.evbol !== undefined) { EV.bol = b.dataset.evbol; EV.ara = ''; ciz(); window.scrollTo(0, 0); if (EV.bol) setTimeout(() => { const i = $('#evAra'); if (i && matchMedia('(min-width:1100px)').matches) i.focus(); }, 0); return; }
  if (b.dataset.evac) evAc(b.dataset.evac); else { EV.veri = null; evYukle(true); ciz(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'evAra') { EV.ara = e.target.value; const p = e.target.selectionStart; ciz(); const i = $('#evAra'); if (i) { i.focus(); i.setSelectionRange(p, p); } }
});
document.addEventListener('change', e => { if (e.target.id === 'evKim') { EV.kim = e.target.value; EV.veri = { danismanlar: (EV.veri || {}).danismanlar }; EV.ara = ''; EV.bol = ''; EV.taze = 0; if (EV.kim) { EV.veri.bolumler = null; evYukle(); } ciz(); } });
