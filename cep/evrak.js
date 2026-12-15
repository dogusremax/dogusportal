/* Doğuş Cep · Evraklarım (Umut 15.12): Drive'daki "RE-MAX Doğuş - <ad>" klasörü Cep içinde, alt klasörler alt başlık.
   Liste ve dosya Danışman Takip sunucusundan gelir (Evrak.js: cepEvrak / cepEvrakAc); Drive paylaşımı gerekmez.
   Danışman yalnız kendi klasörünü görür; yönetici danışman seçer. */
const EV = { veri: null, kim: '', yuk: false, ara: '', hata: '', acilan: '' };
const EV_IK = { yetki: '📝', yer: '🏠', kira: '🔑', tahliye: '📤', dekont: '🧾', fatura: '💳', kapora: '💰', satis: '🤝', es: '💍', teklif: '✉️' };
function evIkon(ad) {
  const a = String(ad).toLocaleLowerCase('tr');
  return /yetki/.test(a) ? EV_IK.yetki : /yer g/.test(a) ? EV_IK.yer : /kira s/.test(a) ? EV_IK.kira : /tahliye/.test(a) ? EV_IK.tahliye : /dekont/.test(a) ? EV_IK.dekont : /fatura/.test(a) ? EV_IK.fatura : /cayma|kapora/.test(a) ? EV_IK.kapora : /alım satım|satış/.test(a) ? EV_IK.satis : /eş rıza/.test(a) ? EV_IK.es : /teklif/.test(a) ? EV_IK.teklif : '📄';
}
async function evYukle(zorla) {
  if (EV.yuk) return; EV.yuk = true; EV.hata = '';
  try {
    const r = await pfApi('cepEvrak', { kim: EV.kim, zorla: zorla ? 1 : 0 });
    if (r && r.success) EV.veri = r; else EV.hata = (r && r.error) || 'Evraklar alınamadı.';
  } catch (e) { EV.hata = 'Bağlantı yok, tekrar dene.'; }
  EV.yuk = false; if (S.sekme === 'evrak') ciz();
}
const evAd = (ad, kisi) => String(ad).replace(/\.(pdf|jpe?g|png|heic|docx?)$/i, '').replace(new RegExp('\\s*_\\s*' + (kisi || '§').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$'), '').replace(/\s+_\s+/g, ' · ').replace(/_/g, ' ');
const evBoy = b => b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
function vEvrak() {
  if (!EV.veri && !EV.yuk && !EV.hata) evYukle();
  const v = EV.veri || {}, yon = CO() && CO().isAdmin, kisi = (CO() && !yon && CO().name) || '';
  const q = EV.ara.trim().toLocaleLowerCase('tr');
  const sec = yon ? `<label class="evsec">Danışman <select id="evKim"><option value="">Seç…</option>${(v.danismanlar || []).map(d => `<option value="${esc(d.id)}" ${d.id === EV.kim ? 'selected' : ''}>${esc(d.ad)}</option>`).join('')}</select></label>` : '';
  let govde;
  if (EV.hata) govde = `<p class="mesaj hata">${esc(EV.hata)}</p><button class="ana" type="button" data-evyenile="1">Tekrar dene</button>`;
  else if (!EV.veri || EV.yuk && !v.bolumler) govde = '<div class="iskelet"><i></i><i></i><i class="h"></i></div>';
  else if (yon && !EV.kim) govde = '<p class="not">Evraklarını görmek istediğiniz danışmanı seçin.</p>';
  else if (v.yok || !(v.bolumler || []).length) govde = '<p class="not">Henüz Drive klasöründe evrak yok. Matbu\'da hazırlanan ve yüklenen evraklar burada otomatik görünür.</p>';
  else govde = v.bolumler.map((b, i) => {
    const L = q ? b.dosyalar.filter(d => (d.ad + ' ' + d.yol).toLocaleLowerCase('tr').includes(q)) : b.dosyalar;
    if (q && !L.length) return '';
    return `<details class="evbol" ${q || i === 0 ? 'open' : ''}><summary><span class="evik">${evIkon(b.ad)}</span><b>${esc(b.ad)}</b><em>${b.adet}</em></summary>
      ${L.length ? L.map(d => `<button type="button" class="evdos" data-evac="${esc(d.id)}"><span class="evtip">${/pdf/.test(d.tip) ? 'PDF' : /image/.test(d.tip) ? 'FOTO' : 'DOSYA'}</span><span class="f"><b>${esc(evAd(d.ad, kisi))}</b><small>${esc([TRT(d.t.slice(0, 10)), d.yol, d.b ? evBoy(d.b) : ''].filter(Boolean).join(' · '))}</small></span>${EV.acilan === d.id ? '<i class="evyuk">Açılıyor…</i>' : '<i class="evok">›</i>'}</button>`).join('') : '<p class="not">Bu klasör boş.</p>'}
      ${b.adet > b.dosyalar.length ? `<p class="not">Son ${b.dosyalar.length} evrak gösteriliyor.</p>` : ''}</details>`;
  }).join('') || '<p class="not">Aramaya uyan evrak yok.</p>';
  return `<header class="ust"><div><div class="alt">Drive'a girmeden tüm işlem evrakların</div><h1>Evraklarım</h1></div></header>
  <section class="kart evkart">${sec}<input id="evAra" class="evara" type="search" placeholder="Evrak ara: müşteri adı, adres, tür…" value="${esc(EV.ara)}" autocomplete="off">${govde}</section>`;
}
async function evAc(id) {
  const w = window.open('', '_blank'); EV.acilan = id; ciz();
  try {
    const r = await pfApi('cepEvrakAc', { id });
    if (!r || !r.success) throw new Error((r && r.error) || 'açılamadı');
    const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u8], { type: r.tip }));
    if (w) w.location.href = url; else location.href = url;
  } catch (e) { if (w) w.close(); EV.hata = 'Evrak açılamadı: ' + e.message; }
  EV.acilan = ''; ciz();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-evac],[data-evyenile]'); if (!b) return;
  if (b.dataset.evac) evAc(b.dataset.evac); else { EV.veri = null; evYukle(true); ciz(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'evAra') { EV.ara = e.target.value; const p = e.target.selectionStart; ciz(); const i = $('#evAra'); if (i) { i.focus(); i.setSelectionRange(p, p); } }
});
document.addEventListener('change', e => { if (e.target.id === 'evKim') { EV.kim = e.target.value; EV.veri = { danismanlar: (EV.veri || {}).danismanlar }; EV.ara = ''; if (EV.kim) { EV.veri.bolumler = null; evYukle(); } ciz(); } });
