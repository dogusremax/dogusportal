/* Doğuş Cep · Referans takibi (Umut 13.12): müşterinin kimden geldiği kişi detayında kaydedilir
   ("kisi:<id>" = Kişiler'deki biri, ya da serbest ad). Referansla gelen kişinin işlemi sonuçlanınca
   (Müşteri Takip "İşlem sonuçlandı" notu, son 30 gün) referans verene teşekkür hatırlatması çıkar. Veri: DT CepKisiEk.
   Hiçbir mesaj otomatik gitmez. */
const RF = { duzenle: false };
const RF_GOR = 'cep_ref_gor_v1';
const rfGor = () => { try { return JSON.parse(localStorage.getItem(RF_GOR) || '{}'); } catch (e) { return {}; } };
function rfKim(ref) {   // → {ad, m (kişi kaydı ya da null)}
  if (!ref) return null;
  if (ref.startsWith('kisi:')) { const m = (K.liste || []).find(x => x.id === ref.slice(5)); return m ? { ad: m.ad || 'Kişi', m } : { ad: 'Silinmiş kişi', m: null }; }
  return { ad: ref, m: null };
}
const rfRef = id => ((OG.ek || {})[id] || {}).referans || '';
function rfGetirdikleri(m) { return (K.liste || []).filter(x => rfRef(x.id) === 'kisi:' + m.id); }
/* Teşekkür bekleyenler: referansla gelen + son 30 günde işlemi sonuçlanan */
function rfTesekkurler() {
  if (!K.liste || !OG.ek) return [];
  const g = rfGor();
  return K.liste.map(m => {
    const ref = rfRef(m.id), it = typeof ogIslemTarih === 'function' ? ogIslemTarih(m) : '';
    if (!ref || !/^\d{4}-\d{2}-\d{2}$/.test(it) || gunFark(it) > 30 || g[m.id + '|' + it]) return null;
    return { m, it, kim: rfKim(ref) };
  }).filter(Boolean);
}
function rfKisiAlan(m) {
  if (!CO() || CO().isAdmin || S.goz) return '';
  if (!OG.ek && typeof ogYukle === 'function') ogYukle();
  const ref = rfRef(m.id), kim = rfKim(ref), L = rfGetirdikleri(m);
  const getirdi = L.length ? `<span>🤝 Yönlendirdikleri: ${L.map(x => `<button class="link" type="button" data-kisi="${esc(x.id)}">${esc(x.ad || 'Kişi')}</button>`).join(', ')}</span>` : '';
  if (RF.duzenle === m.id) {
    const sec = (K.liste || []).filter(x => x.id !== m.id).sort((a, b) => String(a.ad).localeCompare(String(b.ad), 'tr'));
    return `<div class="ogalan"><b>🤝 Bu kişi kimin referansıyla geldi?</b>
      <select id="rfKisi"><option value="">Kişilerimden seç…</option>${sec.map(x => `<option value="kisi:${esc(x.id)}" ${ref === 'kisi:' + x.id ? 'selected' : ''}>${esc(x.ad || 'İsimsiz')}</option>`).join('')}</select>
      <input id="rfAd" placeholder="ya da adını yaz (Kişiler'de yoksa)" value="${ref && !ref.startsWith('kisi:') ? esc(ref) : ''}">
      <div class="ikili-b"><button class="ana" type="button" data-rfkaydet="1">Kaydet</button><button class="ana ikincil" type="button" data-rfvazgec="1">${ref ? 'Kaldır' : 'Vazgeç'}</button></div><p id="rfMesaj" class="mesaj" role="status"></p>${getirdi}</div>`;
  }
  return `<div class="ogalan"><span>🤝 Referans: ${kim ? (kim.m ? `<button class="link" type="button" data-kisi="${esc(kim.m.id)}">${esc(kim.ad)}</button>` : `<b>${esc(kim.ad)}</b>`) : '<em>yok</em>'} <button class="link" type="button" data-rfduzenle="1">${ref ? 'Değiştir' : 'Ekle'}</button></span>${getirdi}</div>`;
}
function bugunRefKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  const L = rfTesekkurler(); if (!L.length) return '';
  return `<section class="kart ogkart"><h2>🤝 Referansına teşekkür et</h2><p class="not">Yönlendirdiği müşterinin işlemi kapandı. Bir teşekkür, yeni referans getirir.</p>
    ${L.slice(0, 4).map(o => `<div class="ogsatir"><span class="uyana"><b>${esc(o.kim.ad)}</b><small>${esc(o.m.ad || 'Müşteri')} · işlem ${esc(pfGun(o.it))}</small></span><span class="rfbtn">${o.kim.m && o.kim.m.tel ? `<button class="ogkutla" data-rftesekkur="${esc(o.m.id)}">Teşekkür et</button>` : ''}<button class="link" data-rfgor="${esc(o.m.id + '|' + o.it)}">Tamam</button></span></div>`).join('')}</section>`;
}
async function rfYaz(referans) {
  const p = $('#rfMesaj'); if (p) { p.textContent = 'Kaydediliyor…'; p.className = 'mesaj'; }
  try {
    const r = await pfApi('cepKisiEk', { islem: 'yaz', kisiId: K.acik, referans });
    if (!r || !r.success) throw new Error((r && r.error) || 'Kaydedilemedi');
    OG.ek = OG.ek || {}; const e = OG.ek[K.acik] = OG.ek[K.acik] || {}; if (referans) e.referans = referans; else delete e.referans;
    try { localStorage.setItem(OGV, JSON.stringify({ id: CO().id, t: Date.now(), v: OG.ek })); } catch (x) {}
    RF.duzenle = false; ciz();
  } catch (x) { if (p) { p.textContent = x.message || 'Bağlantı hatası, tekrar deneyebilirsiniz.'; p.className = 'mesaj hata'; } }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.rfduzenle) { RF.duzenle = K.acik; ciz(); return; }
  if (d.rfvazgec) { if (rfRef(K.acik)) rfYaz(''); else { RF.duzenle = false; ciz(); } return; }
  if (d.rfkaydet) {
    const ad = (($('#rfAd') || {}).value || '').trim(), sec = ($('#rfKisi') || {}).value || '', v = sec || ad;
    if (!v) { const p = $('#rfMesaj'); if (p) { p.textContent = 'Kişi seçimi ya da ad gerekli.'; p.className = 'mesaj hata'; } return; }
    rfYaz(v); return;
  }
  if (d.rfgor) { const g = rfGor(); g[d.rfgor] = 1; try { localStorage.setItem(RF_GOR, JSON.stringify(g)); } catch (x) {} ciz(); return; }
  if (d.rftesekkur) {
    const m = (K.liste || []).find(x => x.id === d.rftesekkur), kim = m && rfKim(rfRef(m.id)); if (!kim || !kim.m) return;
    hmAc({ ad: String(kim.ad).split(' ')[0], tel: kim.m.tel, getirilen: String(m.ad || '').split(' ')[0] }, 'bugun');
    const s = hmBul('referans'); if (s) { HM.sec = 'referans'; HM.metin = s[2](HM.kisi).replace(/ {2,}/g, ' '); ciz(); }
  }
});
