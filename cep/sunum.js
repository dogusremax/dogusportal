/* Doğuş Cep · Kayıtlı 1. ve 2. sunum (Umut 16.12: "1. sunum ve 2. sunum kayıt formu yapalım. sunum yapılan kişi isim soy isim
   telefon numarası. sunum yapılan bahse konu adres vs. burayı da artık forma bağlayalım. tamamlanırsa puan alınacak";
   "imzalı sunum fikri olmaz. müşteriden imza almıyoruz.")
   Kaydet › Sunum: 1. sunum = kişi, cep tel, kısa adres. 2. sunum = kendi kayıtlı 1. sunumlarından biri (kişi ve adres oradan gelir).
   İkisinde de isteğe bağlı not ve hatırlatma. Puan 10, kayıtla.
   Yönetici listesi (Uygulamalar › Yönetim › Sunum kayıtları, sekme 'snyon'): yalnız Umut ve Makbule. Umut 27.12: kişi, telefon, adres danışmana
   özel; yöneticiye danışman, tür, zaman, yer ve kontrol sonucu gelir, etki aramaları da bu listede (sunucu CepKayitOzel.js).
   Sunucu: danisman-takip CepSunum.js (action cepSunumKayit; islem 'yonetici'). Veri DT tablosu "CepSunum" sayfası. */
const SN = { tur: 'sunum1', bag: '', gonder: false, yon: null, yonT: 0, yonYuk: false, yonHata: '', donem: 'ay', kisi: '', yturu: '' };
const SN_YON_ID = ['umut', 'makbule'];
const SN_SAAT = 48, SN_IKINCI_GUN = 90, SN_ARA_SAAT = 12;
const snYetkili = () => !!(CO() && CO().isAdmin && SN_YON_ID.includes(CO().id));
const snVeri = () => (S.sunum || { kayitlar: [] });
const snLink = a => /^https?:\/\//i.test(String(a || ''));
const snAdresYaz = a => { if (!snLink(a)) return a; const m = String(a).match(/(\d{7,})/); return 'İlan linki' + (m ? ' · ' + m[1] : ''); };
const snGun = iso => { if (!iso) return ''; const d = new Date(iso); return `${d.getDate()} ${AYLAR[d.getMonth()]}`; };
/* 2. sunumu yazılabilecek kendi 1. sunumları (90 gün, henüz 2. sunumu yok) */
const snAcik = () => (snVeri().kayitlar || []).filter(x => x.tur === 'sunum1' && !x.ikinci && Date.now() - new Date(x.zaman).getTime() < SN_IKINCI_GUN * 864e5);
function snHafta(k) { return S.kayitlar.filter(x => x.k === k && /^(sunum1|sunum2)$/.test(x.o || x.t) && haftaKey(x.ts) === BU()).length; }

/* ── Kaydet › Sunum ── */
/* Umut 28.12: kısa form. Kişi (tek kutuda ad soyad), telefon, kısa adres, not ve hatırlatma. Yer ve Satılık/Kiralık sorulmaz;
   sunum zamanı kayıt anıdır (sunucu yazar). Hatırlatma seçimi etki.js'teki etHatAyarla ile ortak. */
const SN_HAT = [['', 'Yok'], ['tarih', 'Tarih seç']];   // Umut 28.12: yalnız bu ikisi
/* Kısa formların ortak alanları (Sunum: on='sn', Kıbrıs sunumu: on='kb', Etki çevresi: on='et') */
const snAlan = (ad, ic) => `<div class="kyadim snalan">${ad ? `<div class="kybas">${ad}</div>` : ''}${ic}</div>`;
const snKisiAlan = (ad, on, d = {}) => snAlan(ad, `<input id="${on}AdSoyad" data-sngir="${on}" required data-min="5" autocomplete="off" autocapitalize="words" placeholder="Ad soyad" aria-label="Ad soyad" value="${esc(d.ad || '')}">
      <div id="${on}Oneri" class="snoneri" aria-label="Kayıtlı müşteriler"></div>
      <input id="${on}Tel" type="tel" inputmode="tel" required autocomplete="off" placeholder="${on === 'et' ? 'Telefon' : 'Cep telefonu'}" aria-label="Telefon" value="${esc(d.tel || '')}">${d.ek || ''}`);
const snNotAlan = (on, not = '') => snAlan('Not <em class="etist">isteğe bağlı</em>', `<textarea id="${on}Not" rows="2" maxlength="300" placeholder="Görüşmeden kısa not" aria-label="Not">${esc(not)}</textarea>`)
  + snAlan('Hatırlatma <em class="etist">isteğe bağlı</em>', `<input type="hidden" id="etHatSec" value=""><div class="kycip snhat" role="radiogroup" aria-label="Hatırlatma" data-etcip="etHatSec">${SN_HAT.map(([v, a]) => `<button type="button" role="radio" aria-checked="${!v}" data-etsec="${v}">${a}</button>`).join('')}</div>
    <div class="ethatsat" id="etHatSat" hidden><input id="etHat" type="date" min="${etGunSonra(0)}" aria-label="Hatırlatma tarihi"><input id="etSaat" type="time" value="09:00" aria-label="Hatırlatma saati"></div><p class="ethatyaz" id="etHatYaz" hidden></p>`);
const snAyir = on => { const as = $(`#${on}AdSoyad`).value.trim().split(/\s+/), soyad = as.length > 1 ? as.pop() : ''; return { ad: as.join(' '), soyad, tel: $(`#${on}Tel`).value }; };
/* yazılan ada uyan kendi kayıtlı müşterileri (en çok 3; Sunum'da önce mülk sahipleri) */
function snOner(on) {
  const el = $(`#${on}Oneri`), g = $(`#${on}AdSoyad`); if (!el || !g) return;
  const q = araNrm(g.value.trim()), sahip = m => on === 'sn' && /sahib/i.test(m.tip || '') ? 0 : 1;
  const L = q.length < 2 || S.goz ? [] : (K.liste || []).filter(m => m.tel && araNrm(m.ad).split(/\s+/).some((_, i, a) => a.slice(i).join(' ').startsWith(q)) && !(araNrm(m.ad) === q && $(`#${on}Tel`).value.trim())).sort((a, b) => sahip(a) - sahip(b)).slice(0, 3);
  el.innerHTML = L.map(m => `<button type="button" data-snkayitli="${esc(m.id)}" data-snon="${on}">${esc(m.ad)}<em>${esc(m.tip || 'Müşteri')}</em></button>`).join('');
}
function snForm(k) {
  const V = snVeri(), iki = SN.tur === 'sunum2';
  setTimeout(kyDurum, 0);
  const tur = `<div class="sntur" role="radiogroup" aria-label="Sunum türü">${[['sunum1', '1. sunum'], ['sunum2', '2. sunum']].map(([v, a]) => `<button type="button" role="radio" aria-checked="${SN.tur === v}" data-snt="${v}">${a}</button>`).join('')}</div>`;
  let ic;
  if (iki) {
    const A = snAcik();
    ic = snAlan('Hangi 1. sunumun devamı', `<input id="snBag" class="kbgizli" required data-min="1" tabindex="-1" aria-hidden="true" value="${esc(SN.bag)}">
      ${A.length ? `<div class="snbirler" role="radiogroup" aria-label="1. sunum">${A.map(x => `<button type="button" role="radio" class="snbir" aria-checked="${SN.bag === x.id}" data-snbag="${esc(x.id)}"><span class="etbas" aria-hidden="true">${esc((x.ad || '?').charAt(0))}</span><span class="f"><b>${esc(x.ad + ' ' + x.soyad)}</b><small>${esc(snAdresYaz(x.adres))}</small></span><small class="etzaman">1. sunum<br>${esc(snGun(x.zaman))}</small></button>`).join('')}</div>`
        : '<p class="not snbos">Son 90 günde 2. sunumu bekleyen kayıtlı 1. sunum yok. 2. sunum, Cep\'e kaydedilmiş bir 1. sunumun devamı olarak girilir.</p>'}`);
  } else {
    ic = snKisiAlan('Kişi', 'sn')
      + snAlan('Mülk', `<input id="snAdres" data-ses required data-min="5" maxlength="160" autocomplete="off" placeholder="Kısa adres, örn. Özbey Sk. 12/4" aria-label="Sunum yapılan mülkün kısa adresi">`);
  }
  const form = `<form id="snForm" class="kart form kyform snsade" novalidate>
    ${tur}${ic}${snNotAlan('sn')}
    <button class="ana kykaydet" type="submit"><span>Kaydet</span><em>+10 puan</em></button>
    <p id="snMesaj" class="mesaj" role="status"></p>
    <p class="snozel"><span aria-hidden="true">🔒</span> Kişi, telefon ve adresi yalnız siz görebilirsiniz.</p></form>`;
  const L = (V.kayitlar || []).slice(0, 6);
  const son = L.length ? `<details class="bgrup snson" data-bgrup="snson"${BG_ACIK.snson ? ' open' : ''}><summary><span class="f"><b>Son sunumlar</b><small>Bu hafta ${snHafta(k)}</small></span><i class="bgok" aria-hidden="true"></i></summary><div class="snsonl">${L.map(x => `<div class="etsatir"><span class="etbas" aria-hidden="true">${x.tur === 'sunum2' ? '2' : '1'}</span><div class="f"><b>${esc(x.ad + ' ' + (x.soyad || ''))}</b><small>${esc(snAdresYaz(x.adres))}</small></div><small class="etzaman">${esc(snGun(x.zaman))}${x.tur === 'sunum1' && !x.ikinci ? '<br><i>2. bekliyor</i>' : ''}</small></div>`).join('')}</div></details>` : '';
  return form + son;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.snt) { if (SN.tur !== d.snt) { SN.tur = d.snt; SN.bag = ''; ciz(); } return; }
  if (d.snbag !== undefined) { SN.bag = d.snbag; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); const i = $('#snBag'); if (i) i.value = SN.bag; kyDurum(); return; }
  if (d.snkayitli !== undefined) { const m = (K.liste || []).find(x => x.id === d.snkayitli); if (!m) return; const on = d.snon; $(`#${on}AdSoyad`).value = m.ad; $(`#${on}Tel`).value = typeof etBicim === 'function' ? etBicim(m.tel) : m.tel; snOner(on); kyDurum(); return; }
  if (d.sndonem) { SN.donem = d.sndonem; ciz(); return; }
  if (d.snkisi !== undefined) { SN.kisi = d.snkisi; ciz(); return; }
  if (d.snyturu !== undefined) { SN.yturu = d.snyturu; ciz(); return; }
  if (d.snyenile) { snYonYukle(true); return; }
});
document.addEventListener('input', e => { if (e.target.dataset.sngir) snOner(e.target.dataset.sngir); });
document.addEventListener('focusin', e => { if (e.target.dataset.sngir && !K.liste) { const on = e.target.dataset.sngir; kisiOnbellek(); if (!K.liste) kisiYukle().then(() => snOner(on)).catch(() => {}); } });
document.addEventListener('input', e => { if (e.target.id === 'snTel' && typeof etBicim === 'function') { const p = e.target.selectionStart === e.target.value.length; e.target.value = etBicim(e.target.value); if (p) e.target.setSelectionRange(e.target.value.length, e.target.value.length); } });
document.addEventListener('submit', async e => {
  const f = e.target; if (f.id !== 'snForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const yaz = (t, iyi) => { const m = $('#snMesaj'); if (m) { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  if (S.goz) return yaz('Önizleme: danışman gözüyle bakarken kayıt yapılmaz.');
  if (SN.gonder) return;
  const v = { tur: SN.tur, not: $('#snNot').value.trim(), ...etHatOku() };
  if (etHatGecti(v)) return yaz(ET_GECTI);
  if (SN.tur === 'sunum2') {
    if (!SN.bag) return yaz('Hangi 1. sunumun devamı olduğunu seçin.');
    const b1 = (snVeri().kayitlar || []).find(x => x.id === SN.bag);
    if (b1 && Date.now() - new Date(b1.zaman) < SN_ARA_SAAT * 36e5) return yaz(`2. sunum, 1. sunumdan ayrı bir görüşme olmalı (en az ${SN_ARA_SAAT} saat sonra).`);
    v.bag = SN.bag;
  } else {
    Object.assign(v, { ...snAyir('sn'), adres: $('#snAdres').value.trim() });
    if (v.ad.length < 2 || v.soyad.length < 2) return yaz('Sunum yapılan kişinin adı ve soyadı birlikte gerekli.');
    if (String(v.tel).replace(/\D/g, '').replace(/^90(?=\d{10}$)/, '').replace(/^0/, '').length !== 10) return yaz('Cep telefonu 10 haneli olmalı (0 ( 5xx ) xxx xx xx).');
    { const h = typeof kfTelHata === 'function' ? kfTelHata(v.tel, v.ad + ' ' + v.soyad) : ''; if (h) return yaz('Telefon: ' + h + '.'); }   // ortak kimlik filtresi
    if (v.adres.length < 5) return yaz('Sunum yapılan mülkün kısa adresini yazın.');
  }
  SN.gonder = true; const btn = f.querySelector('button[type=submit]'); btn.disabled = true; yaz('Kaydediliyor…', 1);
  try {
    const r = await pfApi('cepSunumKayit', v);
    if (!r || !r.success) { yaz((r && r.error) || 'Kaydedilemedi.'); return; }
    const V = snVeri(), kx = r.kayit;
    if (kx.tur === 'sunum2') (V.kayitlar || []).forEach(x => { if (x.id === kx.bag) x.ikinci = true; });
    V.kayitlar = [kx, ...(V.kayitlar || [])]; S.sunum = V;
    SN.bag = '';
    S.kayitlar.push({ id: r.aktivite, k: CO().id, t: kx.tur, o: kx.tur, ts: new Date().toISOString(), mulk: kx.adres.slice(0, 60) });
    const ok = '✓ Kaydedildi, 10 puan hesabınıza yazıldı.' + (r.takvim ? ' Hatırlatma Takvimim\'e eklendi.' : '');
    if (r.takvim) tkYukle(true);
    ciz(); yaz(ok, 1);
    veriAl().then(() => yaz(ok, 1)).catch(() => {});
  } catch (x) { yaz('Bağlantı hatası, tekrar deneyin.'); }
  finally { SN.gonder = false; const b2 = $('#snForm button[type=submit]'); if (b2) b2.disabled = false; }
}, true);

/* ── Yönetici: Sunum kayıtları (yalnız Umut ve Makbule) ── */
async function snYonYukle(zorla) {
  if (!snYetkili() || S.goz || SN.yonYuk) return;
  if (!zorla && SN.yon && Date.now() - SN.yonT < 60000) return;
  SN.yonYuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepSunumKayit', { islem: 'yonetici' }); if (r && r.success) { SN.yon = r.liste || []; SN.yonT = Date.now(); SN.yonHata = ''; } else SN.yonHata = (r && r.error) || 'Liste alınamadı.'; }
  catch (e) { SN.yonHata = 'Bağlantı hatası, yenileyin.'; }
  SN.yonYuk = false; if (S.sekme === 'snyon') ciz();
}
function vSunumYon() {
  if (!snYetkili() || S.goz) return `<header class="ust"><div><h1>Sunum ve etki kayıtları</h1></div></header><section class="kart"><p class="not">Bu liste yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!SN.yon && !SN.yonYuk && !SN.yonHata) setTimeout(snYonYukle, 0);
  const T = SN.yon || [], wk = BU(), ay = new Date().toISOString().slice(0, 7);
  const donemde = x => SN.donem === 'hafta' ? haftaKey(x.zaman) === wk : SN.donem === 'ay' ? String(x.zaman).slice(0, 7) === ay : true;
  const D = T.filter(donemde), D2 = D.filter(x => !SN.yturu || x.tur === SN.yturu), L = D2.filter(x => !SN.kisi || x.d === SN.kisi);
  const birler = D.filter(x => x.tur === 'sunum1'), donen = birler.filter(x => x.ikinci).length;
  const kisiSay = {}; D2.forEach(x => { kisiSay[x.d] = (kisiSay[x.d] || 0) + 1; });
  const kisiler = Object.keys(kisiSay).sort((a, b) => kisiSay[b] - kisiSay[a]);
  const kutu = [[D.filter(x => x.tur === 'sunum1').length, '1. sunum'], [D.filter(x => x.tur === 'sunum2').length, '2. sunum'], [birler.length ? '%' + Math.round(donen * 100 / birler.length) : '–', '2. sunuma dönen'], [D.filter(x => x.tur === 'etki').length, 'Etki araması'], [D.length, 'Toplam kayıt'], [D.filter(x => x.kontrol).length, 'Kontrol gerekli']];
  const hero = `<section class="kart mthero bvip kbhero">
    <div class="mthbas"><div><small>Sunum ve etki · RE/MAX Doğuş</small><h1>Sunum ve etki kayıtları</h1><p class="mtnob">Danışmanların kayıtlı sunumları ve etki aramaları: kaç kayıt, bilgiler doğru mu</p></div>
    <button class="mtyen${SN.yonYuk ? ' don' : ''}" data-snyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${SN.yon ? `<div class="mthsay kbsay snsay">${kutu.map(([n, a]) => `<div><b>${n}</b><span>${a}</span></div>`).join('')}</div>` : '<div class="mthsay iskelet"><i></i><i></i></div>'}
    ${SN.yonHata ? `<p class="mthata">${esc(SN.yonHata)}</p>` : ''}</section>`;
  const seg = `<nav class="mtseg kbseg" role="tablist">${[['hafta', 'Bu hafta'], ['ay', 'Bu ay'], ['tum', 'Tümü']].map(([id, ad]) => `<button role="tab" data-sndonem="${id}" aria-selected="${SN.donem === id}"><span>${ad}</span></button>`).join('')}</nav>`;
  const turf = `<div class="kycip kbkisi">${[['', 'Hepsi'], ['sunum1', '1. sunum'], ['sunum2', '2. sunum'], ['etki', 'Etki araması']].map(([v, a]) => `<button type="button" role="radio" aria-checked="${SN.yturu === v}" data-snyturu="${v}">${a}</button>`).join('')}</div>`;
  const filtre = kisiler.length > 1 ? `<div class="kycip kbkisi"><button type="button" role="radio" aria-checked="${!SN.kisi}" data-snkisi="">Tümü <em>${D2.length}</em></button>${kisiler.map(k => `<button type="button" role="radio" aria-checked="${SN.kisi === k}" data-snkisi="${esc(k)}">${esc(KISA(k))} <em>${kisiSay[k]}</em></button>`).join('')}</div>` : '';
  const TUR_AD = { sunum1: ['1. sunum', 'mavi'], sunum2: ['2. sunum', 'turuncu'], etki: ['Etki araması', ''] };
  const satir = x => `<div class="kbysat snysat"><div class="kbykim">${FOTO(x.d)}<div class="f"><b>${esc(KISA(x.d))}</b><small>${esc(kbZamanYaz(x.zaman))}</small></div></div>
    <div class="kbyyer"><span class="pill ${TUR_AD[x.tur][1]}">${TUR_AD[x.tur][0]}</span>${x.ikinci ? '<span class="pill yesil">2. yapıldı</span>' : ''}${x.tekrar ? '<span class="pill">aynı hafta tekrar</span>' : ''}</div>
    ${kbKontrol(x)}
    <div class="kbyyer">${x.yer ? `<span class="pill">${esc(x.yer)}</span>` : ''}${x.islem ? `<span class="pill">${esc(x.islem)}</span>` : ''}</div></div>`;
  const liste = !SN.yon ? '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>'
    : `<section class="kart kbyliste"><div class="sb"><h2>${SN.kisi ? esc(KISI[SN.kisi] || SN.kisi) : 'Kayıtlar'}</h2><b class="num">${L.length}</b></div>
      <div class="kbybas snybas" aria-hidden="true"><span>Danışman · zaman</span><span>Tür</span><span>Bilgi kontrolü</span><span>Yer · işlem</span></div>
      ${L.length ? L.map(satir).join('') : `<p class="not">${T.length ? 'Bu dönemde kayıt yok.' : 'Henüz kayıtlı sunum yok. Danışmanlar Kaydet › Sunum ya da Etki çevresi formundan girdikçe burada görünür.'}</p>`}${kbOzelNot}</section>`;
  return hero + seg + turf + filtre + liste;
}
