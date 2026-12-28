/* Doğuş Cep · Müşterilerim (Umut 15.12): "Kapanışlarda kiracı, mülk sahibi, alıcı bilgileri kayıtlı; kontrat ve tahliye
   taahhüdü bitmeden gelen bildirimleri Cep'te görebilecekleri bir alan + kayıtlı tüm müşterilerine özel günlerde kişiye
   özel mesaj." Üç sekme:
   - Sözleşmeler: Kira Takip'teki aktif kira sözleşmeleri (kira.js KR.liste), yenileme ve tahliye taahhüdü tarihleri, hepsi.
   - Kapanışlar: KAPANIŞ FORMU'ndaki kendi kapanışları (DT cepMusteri: ad, telefon, adres, tür, tarih; TC/tutar yok).
   - Özel gün: yılbaşı, bayramlar, ev yıl dönümü. Kapanış müşterileri + Müşteri Takip kişileri telefonla tekilleşir,
     her kişiye adıyla WhatsApp metni açılır. Toplu otomatik gönderim yok; gönderilenler telefonda işaretlenir. */
const MU = { liste: null, yuk: false, t: 0, hata: '', seg: 'soz', gun: null, kaynak: 'hepsi' };
const MUV = 'cep_musteri_v1', MU_GON = 'cep_ozelmsj_v1', MU_MET = 'cep_ozelmet_v1';
try { const c = JSON.parse(localStorage.getItem(MUV)); if (c && Date.now() - c.t < 864e5) { MU.liste = c.v; MU.uid = c.id; } } catch (e) {}
async function muYukle(zorla) {
  if (!CO() || CO().isAdmin || S.goz || MU.yuk) return;
  if (MU.uid && MU.uid !== CO().id) MU.liste = null;
  if (!zorla && Date.now() - MU.t < (MU.liste ? 10 * 60e3 : 60e3)) return;   // hata olsa da en çok dakikada bir dener
  MU.yuk = true;
  try {
    const r = await pfApi('cepMusteri');
    if (r && r.success) { MU.liste = r.kapanislar || []; MU.uid = CO().id; MU.hata = ''; try { localStorage.setItem(MUV, JSON.stringify({ id: CO().id, t: Date.now(), v: MU.liste })); } catch (e) {} }
    else MU.hata = (r && r.error) || 'Kapanışlar alınamadı.';
  } catch (e) { if (!MU.liste) MU.hata = 'Bağlantı yok, tekrar deneyebilirsiniz.'; }
  MU.t = Date.now(); MU.yuk = false;
  if (S.sekme === 'mkap') ciz();
}
const muTel10 = t => String(t || '').replace(/\D/g, '').slice(-10);
const muIlkAd = ad => { const s = String(ad || '').trim().split(/\s+/)[0] || ''; return s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1).toLocaleLowerCase('tr') : ''; };
const muKiralik = x => /kira/i.test(x.tur || '');
const muKalan = ymd => -gunFark(ymd);   // gelecekteki tarihe kaç gün var
const muGunYil = ymd => pfGun(ymd) + (String(ymd).slice(0, 4) !== bugunYmd().slice(0, 4) ? ' ' + String(ymd).slice(0, 4) : '');

/* ── Sözleşmeler: yenileme + tahliye taahhüdü, tüm aktif sözleşmeler tarihe göre */
function muSozOlaylar() {
  const L = [];
  (KR.liste || []).filter(k => k.durum === 'Aktif').forEach(k => {
    const y = krYenileme(k); if (y) L.push({ k, tur: 'yenileme', tarih: y.tarih, gun: y.gun, y });
    if (k.taahhut && /^\d{4}-\d{2}-\d{2}$/.test(k.tahliye || '') && muKalan(k.tahliye) >= -30) L.push({ k, tur: 'tahliye', tarih: k.tahliye, gun: muKalan(k.tahliye), y });
  });
  return L.sort((a, b) => a.gun - b.gun);
}

/* Kompakt kişi simgeleri (Umut 15.12 "listenin sağ sonuna arama logo whatsapp logo", "üstlerinde alıcı satıcı yazabilir") */
const MU_ARA_SVG = '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>', MU_WA_SVG = '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 2 2.5 4.3 5 5l1.2-1.2 1.8.8-.4 1.6c-3.5.6-8-3.6-7.6-7.4l1.6-.4.8 1.8z"/></svg>';
function muIkon(rol, tel, waAttr) {
  if (!tel) return '';
  const wa = waAttr ? `<button type="button" class="kik wa" ${waAttr} aria-label="${esc(rol)} WhatsApp">${MU_WA_SVG}</button>` : `<a class="kik wa" href="${telWa(tel)}" target="_blank" rel="noopener" aria-label="${esc(rol)} WhatsApp">${MU_WA_SVG}</a>`;
  return `<span class="muik"><small>${esc(rol)}</small><span><a class="kik" href="${telAra(tel)}" aria-label="${esc(rol)} ara">${MU_ARA_SVG}</a>${wa}</span></span>`;
}
function muSozSatir(o) {
  const k = o.k, yakin = o.gun <= 70, gecti = o.gun < 0;
  const ne = o.tur === 'tahliye' ? '🚪 Tahliye taahhüdü' : `🔑 Kira yenileme · ${o.y.yil}. yıl`;
  const ne2 = gecti ? `${-o.gun} gün geçti` : o.gun === 0 ? 'bugün' : `${o.gun} gün kaldı`;
  return `<div class="krsatir musatir"><div class="f"><b>${esc(pfKisaAdres(k.adres))}</b><small>Kiracı ${esc(k.kiraci || '-')} · Ev sahibi ${esc(k.sahip || '-')}</small>
    <span class="krtarih" style="${yakin ? '' : 'color:#5F6676'}">${ne} · ${esc(muGunYil(o.tarih))} · ${ne2}</span></div>
    <div class="muikler">${muIkon('Kiracı', k.kiraciTel, o.tur === 'yenileme' ? `data-mukr="${esc(k.id)}|kiraci"` : '')}${muIkon('Ev sahibi', k.sahipTel, `data-mukr="${esc(k.id)}|sahip"`)}</div></div>`;
}
function muSoz() {
  if (!KR.oranlar && typeof krOranYukle === 'function') krOranYukle();
  krYukle();
  if (!KR.liste) return '<section class="kart"><div class="iskelet"><i></i><i></i></div></section>';
  const L = muSozOlaylar(), yakin = L.filter(o => o.gun <= 70), uzak = L.filter(o => o.gun > 70);
  if (!L.length) return '<section class="kart"><p class="not">Kira Takip\'te size ait aktif kira sözleşmesi yok. Kiralık kapanış formu doldurulunca sözleşme buraya kendiliğinden gelir.</p></section>';
  return `${yakin.length ? `<section class="kart krkart"><div class="sb"><h2>70 gün içinde</h2><b class="num">${yakin.length}</b></div>${yakin.map(muSozSatir).join('')}</section>` : ''}
    ${uzak.length ? `<section class="kart"><div class="sb"><h2>Sonraki tarihler</h2><b class="num">${uzak.length}</b></div>${uzak.map(muSozSatir).join('')}</section>` : ''}
    <p class="not kucuk">Kira yenilemesi 70 ve 7 gün kala e-postana da gelir. Sözleşmeler Kira Takip tablosundan gelir; bir eksik ya da yanlış görürsen ofise haber ver.</p>`;
}

/* ── Kapanışlar */
function muKisiSatir(ad, tel, rol) {
  if (!ad && !tel) return '';
  return `<div class="ksatir"><div class="kbil"><span class="kav">${esc(String(ad || '?').trim().charAt(0).toLocaleUpperCase('tr'))}</span><span class="f"><b>${esc(ad || 'İsimsiz')}</b><small>${esc(rol)}</small></span></div>
  ${tel ? `<a class="kik" href="${telAra(tel)}" aria-label="Ara"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></a><a class="kik wa" href="${telWa(tel)}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 2 2.5 4.3 5 5l1.2-1.2 1.8.8-.4 1.6c-3.5.6-8-3.6-7.6-7.4l1.6-.4.8 1.8z"/></svg></a>` : ''}</div>`;
}
function muKap() {
  muYukle();
  if (!MU.liste) return MU.hata ? `<section class="kart"><p class="mesaj hata">${esc(MU.hata)}</p></section>` : '<section class="kart"><div class="iskelet"><i></i><i></i></div></section>';
  if (!MU.liste.length) return '<section class="kart"><p class="not">Kapanış formunda size ait kapanış yok.</p></section>';
  return `<section class="kart"><div class="sb"><h2>Kapanışlarım</h2><b class="num">${MU.liste.length}</b></div>${MU.liste.map(x => { const kir = muKiralik(x); return `<div class="krsatir musatir"><div class="f"><b>${esc(pfKisaAdres(x.adres) || 'Adres yok')}</b><small>${esc([kir ? 'Ev sahibi ' + (x.sahip || '-') : 'Satıcı ' + (x.sahip || '-'), (kir ? 'Kiracı ' : 'Alıcı ') + (x.alici || '-')].join(' · '))}</small><span class="krtarih" style="color:#5F6676">${esc(x.tur || '')} · ${esc(muGunYil(x.tarih))}</span></div>
    <div class="muikler">${muIkon(kir ? 'Ev sahibi' : 'Satıcı', x.sahipTel)}${muIkon(kir ? 'Kiracı' : 'Alıcı', x.aliciTel)}</div></div>`; }).join('')}</section>`;
}

/* ── Özel gün mesajı */
const MU_GUNLER = [   // dini bayram tarihleri Diyanet takvimi (2027)
  { id: 'yilbasi', ad: 'Yeni yıl', tarih: y => y + '-01-01', metin: 'Merhaba {ad}, yeni yılınızı en içten dileklerimle kutlarım. Sağlık, huzur ve mutluluk dolu bir yıl dilerim. Ev konusunda bir ihtiyacınız olursa her zaman buradayım.' },
  { id: 'ramazan', ad: 'Ramazan Bayramı', tarih: y => ({ 2027: '2027-03-09' })[y], metin: 'Merhaba {ad}, Ramazan Bayramınızı en içten dileklerimle kutlarım. Sevdiklerinizle birlikte sağlık ve huzur dolu nice bayramlar dilerim.' },
  { id: 'kurban', ad: 'Kurban Bayramı', tarih: y => ({ 2027: '2027-05-16' })[y], metin: 'Merhaba {ad}, Kurban Bayramınızı en içten dileklerimle kutlarım. Sevdiklerinizle birlikte sağlık ve huzur dolu nice bayramlar dilerim.' },
  { id: 'yildonumu', ad: 'Ev yıl dönümü', metin: 'Merhaba {ad}, {adres} adresindeki evinize kavuştuğunuz günün {yil}. yıl dönümü kutlu olsun! Yeni evinizde nice güzel yıllar dilerim. Evle ilgili bir ihtiyacınız ya da ev arayan bir yakınınız olursa her zaman buradayım. 🏠' }
];
function muGunTarih(g) {   // bugünden sonraki (ya da son 3 günkü) tarih
  const b = bugunYmd(), y = +b.slice(0, 4);
  for (const yy of [y, y + 1]) { const t = g.tarih && g.tarih(yy); if (t && muKalan(t) >= -3) return t; }
  return null;
}
function muGunSec() {   // varsayılan: tarihi en yakın özel gün
  if (MU.gun) return MU_GUNLER.find(g => g.id === MU.gun);
  return MU_GUNLER.filter(g => g.tarih && muGunTarih(g)).sort((a, b) => muGunTarih(a) < muGunTarih(b) ? -1 : 1)[0] || MU_GUNLER[0];
}
function muKisiler(g) {   // telefonla tekil alıcı listesi
  const out = new Map(), ekle = (ad, tel, kaynak, ek) => { const t = muTel10(tel); if (t.length < 10 || out.has(t)) return; out.set(t, { ad, tel, kaynak, ...ek }); };
  if (g.id === 'yildonumu') {   // satılık alıcılar, yıl dönümü 30 gün içinde ya da son 7 günde
    (MU.liste || []).filter(x => !muKiralik(x) && x.aliciTel && x.tarih).forEach(x => {
      const b = bugunYmd(), y = +b.slice(0, 4);
      for (const yy of [y - 1, y, y + 1]) { const t = yy + x.tarih.slice(4), k = muKalan(t), yil = yy - +x.tarih.slice(0, 4);
        if (yil >= 1 && k >= -7 && k <= 30) { ekle(x.alici, x.aliciTel, 'Alıcı · ' + pfGun(t), { adres: pfKisaAdres(x.adres), yil, gun: k }); break; } }
    });
    return [...out.values()].sort((a, b) => a.gun - b.gun);
  }
  if (MU.kaynak !== 'takip') (MU.liste || []).forEach(x => { const kir = muKiralik(x); ekle(x.alici, x.aliciTel, kir ? 'Kiracı' : 'Alıcı'); ekle(x.sahip, x.sahipTel, kir ? 'Ev sahibi' : 'Mülk sahibi'); });
  if (MU.kaynak !== 'kapanis') (K.liste || []).forEach(m => ekle(m.ad, m.tel, 'Müşteri Takip'));
  return [...out.values()].sort((a, b) => String(a.ad).localeCompare(String(b.ad), 'tr'));
}
const muGonderilen = () => { try { return JSON.parse(localStorage.getItem(MU_GON) || '{}'); } catch (e) { return {}; } };
const muAnahtar = g => g.id + ':' + (muGunTarih(g) || bugunYmd().slice(0, 4));
function muMetinSablon(g) { try { const m = JSON.parse(localStorage.getItem(MU_MET) || '{}'); return m[g.id] || g.metin; } catch (e) { return g.metin; } }
function muMetin(g, k) {
  return muMetinSablon(g).replace(/\{ad\}/g, muIlkAd(k.ad)).replace(/Merhaba ,/g, 'Merhaba,').replace(/\{adres\}/g, k.adres || '').replace(/\{yil\}/g, k.yil || '') + '\n\n' + HM_IMZA();
}
function muOzel() {
  muYukle(); if (!K.liste && Date.now() - (MU.kT || 0) > 60e3) { MU.kT = Date.now(); Promise.resolve(kisiYukle()).then(() => { if (S.sekme === 'mkap' && K.liste) ciz(); }); }
  const g = muGunSec(), t = muGunTarih(g), L = muKisiler(g), gon = muGonderilen()[muAnahtar(g)] || {}, n = L.filter(k => gon[muTel10(k.tel)]).length;
  return `<div class="kseg" role="tablist" style="flex-wrap:wrap">${MU_GUNLER.map(x => `<button role="tab" data-mugun="${x.id}" aria-selected="${x.id === g.id}">${x.ad}</button>`).join('')}</div>
    <section class="kart"><div class="sb"><h2>${esc(g.ad)}</h2><small class="not">${t ? esc(pfGun(t)) + (muKalan(t) > 0 ? ' · ' + muKalan(t) + ' gün kaldı' : muKalan(t) === 0 ? ' · bugün' : '') : g.id === 'yildonumu' ? 'önümüzdeki 30 gün' : ''}</small></div>
      <p class="not">Mesajı istediğin gibi düzelt; <b>{ad}</b> her kişinin adıyla değişir. Her kişide WhatsApp simgesine dokununca WhatsApp o kişiye bu metinle açılır.</p>
      <textarea id="muMetin" class="hmmetin" rows="5">${esc(muMetinSablon(g))}</textarea>
      ${g.id !== 'yildonumu' ? `<div class="seg" style="margin-top:10px">${[['hepsi', 'Hepsi'], ['kapanis', 'Kapanış'], ['takip', 'Müşteri Takip']].map(([id, ad]) => `<button type="button" data-mukaynak="${id}" aria-selected="${MU.kaynak === id}">${ad}</button>`).join('')}</div>` : ''}
    </section>
    <section class="kart"><div class="sb"><h2>Kime</h2><b class="num">${n}/${L.length}</b></div>
      ${!MU.liste || !K.liste ? '<p class="not">Liste yükleniyor…</p>' : ''}
      ${L.length ? L.map(k => { const tt = muTel10(k.tel), ok = gon[tt]; return `<div class="ksatir"><div class="kbil"><span class="kav">${ok ? '✓' : esc(String(k.ad || '?').trim().charAt(0).toLocaleUpperCase('tr'))}</span><span class="f"><b>${esc(k.ad || 'İsimsiz')}</b><small>${esc(k.kaynak)}${ok ? ' · gönderildi' : ''}</small></span></div>
        <span class="muik"><small>${ok ? 'Gönderildi' : 'Mesaj'}</small><span><a class="kik" href="${telAra(k.tel)}" aria-label="Ara">${MU_ARA_SVG}</a><a class="kik wa" href="${esc(hmWa(k.tel, muMetin(g, k)))}" target="_blank" rel="noopener" data-mugon="${tt}" aria-label="WhatsApp'tan gönder">${MU_WA_SVG}</a></span></span></div>`; }).join('')
        : MU.liste && K.liste ? `<p class="not">${g.id === 'yildonumu' ? 'Önümüzdeki 30 günde ev yıl dönümü olan alıcın yok.' : 'Telefonu kayıtlı müşteri yok.'}</p>` : ''}
    </section>`;
}

function vMusterilerim() {
  if (S.goz) return `<header class="ust"><div><h1>Müşterilerim</h1></div></header><section class="kart"><p class="not">Danışman gözüyle bakarken müşteri bilgisi gösterilmez.</p></section>`;
  const seg = [['soz', 'Sözleşmeler'], ['kap', 'Kapanışlar'], ['ozel', 'Özel gün']];
  return `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>
    <header class="ust"><div><div class="alt">Kapanış müşterileriniz, kira ve tahliye tarihleri</div><h1>Müşterilerim</h1></div></header>
    <div class="seg" role="tablist" style="margin-bottom:12px">${seg.map(([id, ad]) => `<button role="tab" data-museg="${id}" aria-selected="${MU.seg === id}">${ad}</button>`).join('')}</div>
    ${MU.seg === 'kap' ? muKap() : MU.seg === 'ozel' ? muOzel() : muSoz()}`;
}

document.addEventListener('click', e => {
  const a = e.target.closest('[data-mugon]');
  if (a) { const g = muGunSec(), m = muGonderilen(), k = muAnahtar(g); (m[k] = m[k] || {})[a.dataset.mugon] = Date.now(); try { localStorage.setItem(MU_GON, JSON.stringify(m)); } catch (x) {} setTimeout(() => { if (S.sekme === 'mkap') ciz(); }, 300); return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.museg) { MU.seg = d.museg; ciz(); return; }
  if (d.mugun) { MU.gun = d.mugun; ciz(); return; }
  if (d.mukaynak) { MU.kaynak = d.mukaynak; ciz(); return; }
  if (d.mukr) {
    const [id, kime] = d.mukr.split('|'), k = (KR.liste || []).find(x => x.id === id); if (!k) return;
    hmAc({ ad: muIlkAd(kime === 'kiraci' ? k.kiraci : k.sahip), tel: kime === 'kiraci' ? k.kiraciTel : k.sahipTel }, 'mkap');
    HM.sec = 'kira'; HM.metin = krMesaj(k, krYenileme(k), kime); ciz();
  }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'muMetin') return;
  const g = muGunSec(); let m = {}; try { m = JSON.parse(localStorage.getItem(MU_MET) || '{}'); } catch (x) {}
  m[g.id] = e.target.value; try { localStorage.setItem(MU_MET, JSON.stringify(m)); } catch (x) {}
  clearTimeout(MU.yazT); MU.yazT = setTimeout(() => { if (S.sekme === 'mkap') { const p = e.target.selectionStart; ciz(); const t = document.getElementById('muMetin'); if (t) { t.focus(); t.setSelectionRange(p, p); } } }, 800);
});
