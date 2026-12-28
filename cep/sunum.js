/* Doğuş Cep · Kayıtlı 1. ve 2. sunum (Umut 16.12: "1. sunum ve 2. sunum kayıt formu yapalım. sunum yapılan kişi isim soy isim
   telefon numarası. sunum yapılan bahse konu adres vs. burayı da artık forma bağlayalım. tamamlanırsa puan alınacak";
   "imzalı sunum fikri olmaz. müşteriden imza almıyoruz.")
   Kaydet › Sunum: 1. sunum = tür, kişi (ad, soyad, cep tel), mülk (adres ya da ilan linki + Satılık/Kiralık, portföyden seçilebilir),
   yer ve zaman. 2. sunum = kendi kayıtlı 1. sunumlarından biri seçilir (kişi ve adres oradan gelir) + yer ve zaman. Puan 10, kayıtla.
   Yönetici listesi (Uygulamalar › Yönetim › Sunum kayıtları, sekme 'snyon'): yalnız Umut ve Makbule. Umut 27.12: kişi, telefon, adres danışmana
   özel; yöneticiye danışman, tür, zaman, yer ve kontrol sonucu gelir, etki aramaları da bu listede (sunucu CepKayitOzel.js).
   Sunucu: danisman-takip CepSunum.js (action cepSunumKayit; islem 'yonetici'). Veri DT tablosu "CepSunum" sayfası. */
const SN = { tur: 'sunum1', bag: '', yer: '', islem: '', gonder: false, yon: null, yonT: 0, yonYuk: false, yonHata: '', donem: 'ay', kisi: '', yturu: '' };
const SN_YER = ['Mülkte', 'Ofiste', 'Başka bir yer', 'Görüntülü görüşme'];
const SN_YON_ID = ['umut', 'makbule'];
const SN_SAAT = 48, SN_IKINCI_GUN = 90, SN_ARA_SAAT = 12;
const snYetkili = () => !!(CO() && CO().isAdmin && SN_YON_ID.includes(CO().id));
const snVeri = () => (S.sunum || { yerler: SN_YER, kayitlar: [] });
const snLink = a => /^https?:\/\//i.test(String(a || ''));
const snAdresYaz = a => { if (!snLink(a)) return a; const m = String(a).match(/(\d{7,})/); return 'İlan linki' + (m ? ' · ' + m[1] : ''); };
const snGun = iso => { if (!iso) return ''; const d = new Date(iso); return `${d.getDate()} ${AYLAR[d.getMonth()]}`; };
/* 2. sunumu yazılabilecek kendi 1. sunumları (90 gün, henüz 2. sunumu yok) */
const snAcik = () => (snVeri().kayitlar || []).filter(x => x.tur === 'sunum1' && !x.ikinci && Date.now() - new Date(x.zaman).getTime() < SN_IKINCI_GUN * 864e5);
function snHafta(k) { return S.kayitlar.filter(x => x.k === k && /^(sunum1|sunum2)$/.test(x.o || x.t) && haftaKey(x.ts) === BU()).length; }

/* ── Kaydet › Sunum ── */
function snForm(k) {
  const V = snVeri(), iki = SN.tur === 'sunum2';
  setTimeout(kyDurum, 0);
  const turAdim = `<div class="kycip" role="radiogroup" aria-label="Sunum türü">${[['sunum1', '1. sunum'], ['sunum2', '2. sunum']].map(([v, a]) => `<button type="button" role="radio" aria-checked="${SN.tur === v}" data-snt="${v}">${a}<em>+10</em></button>`).join('')}</div>
    <small class="kyalt snalt">${iki ? 'Kayıtlı 1. sunumunuzun devamı; kişi ve adres oradan gelir.' : 'Mülk sahibiyle ilk sunum görüşmesi.'}</small>`;
  const yerAdim = `<input id="snYer" class="kbgizli" required data-min="1" tabindex="-1" aria-hidden="true" value="${esc(SN.yer)}">
    <div class="kycip" role="radiogroup" aria-label="Sunumun yeri">${(V.yerler || SN_YER).map(y => `<button type="button" role="radio" aria-checked="${SN.yer === y}" data-snyer="${esc(y)}">${esc(y)}</button>`).join('')}</div>
    <label class="ettel kbzaman"><span>Ne zaman</span><input id="snZaman" type="datetime-local" required value="${kbSimdi()}" max="${kbSimdi()}"></label>`;
  let adimlar;
  if (iki) {
    const A = snAcik();
    const sec = `<input id="snBag" class="kbgizli" required data-min="1" tabindex="-1" aria-hidden="true" value="${esc(SN.bag)}">
      ${A.length ? `<div class="snbirler" role="radiogroup" aria-label="1. sunum">${A.map(x => `<button type="button" role="radio" class="snbir" aria-checked="${SN.bag === x.id}" data-snbag="${esc(x.id)}"><span class="etbas" aria-hidden="true">${esc((x.ad || '?').charAt(0))}</span><span class="f"><b>${esc(x.ad + ' ' + x.soyad)}</b><small>${esc(snAdresYaz(x.adres))}</small></span><small class="etzaman">1. sunum<br>${esc(snGun(x.zaman))}</small></button>`).join('')}</div>`
        : '<p class="not snbos">Son 90 günde 2. sunumu bekleyen kayıtlı 1. sunum yok. 2. sunum, Cep\'e kaydedilmiş bir 1. sunumun devamı olarak girilir.</p>'}`;
    adimlar = kyAdim(1, 'Sunum türü', turAdim) + kyAdim(2, 'Hangi 1. sunumun devamı', sec) + kyAdim(3, 'Sunumun yeri ve zamanı', yerAdim);
  } else {
    const kisi = `<div class="etkisi"><label><span>Ad</span><input id="snAd" required data-min="2" autocomplete="off" autocapitalize="words" placeholder="Ahmet"></label><label><span>Soyad</span><input id="snSoyad" required data-min="2" autocomplete="off" autocapitalize="words" placeholder="Yılmaz"></label></div>
      <label class="ettel"><span>Cep telefonu</span><input id="snTel" type="tel" inputmode="tel" required autocomplete="off" placeholder="0 ( 5xx ) xxx xx xx"></label>`;
    const P = (typeof PF !== 'undefined' && PF.liste ? PF.liste.filter(p => !(typeof pfKapali === 'function' && pfKapali(p))) : []).slice(0, 6);
    const mulk = `<input id="snAdres" data-ses required data-min="8" autocomplete="off" placeholder="Örn: Fikirtepe 3. Etap A3 Blok D:12 ya da ilan linki">
      ${P.length ? `<small class="kyalt">Portföylerimden seç</small><div class="kycip snpf">${P.map((p, i) => `<button type="button" data-snpf="${i}">${esc(typeof pfKisaAdres === 'function' ? pfKisaAdres(p.adres) : p.adres)}</button>`).join('')}</div>` : ''}
      <input id="snIslem" class="kbgizli" required data-min="1" tabindex="-1" aria-hidden="true" value="${esc(SN.islem)}">
      <div class="kycip snislem" role="radiogroup" aria-label="İşlem">${['Satılık', 'Kiralık'].map(v => `<button type="button" role="radio" aria-checked="${SN.islem === v}" data-snislem="${v}">${v}</button>`).join('')}</div>`;
    adimlar = kyAdim(1, 'Sunum türü', turAdim) + kyAdim(2, 'Sunum yapılan kişi', kisi) + kyAdim(3, 'Sunum yapılan mülk', mulk) + kyAdim(4, 'Sunumun yeri ve zamanı', yerAdim);
  }
  const form = `<form id="snForm" class="kart form kyform" novalidate>
    <div class="kyust"><span class="kyik">📝</span><div><h2>Sunum</h2><small>Kime, hangi mülk için sunum yapıldığıyla kaydedilir; form tamamlanınca puan hemen yazılır.</small></div></div>
    ${adimlar}
    <button class="ana kykaydet" type="submit"><span>Kaydet</span><em>+10 puan</em></button>
    <p id="snMesaj" class="mesaj" role="status"></p></form>`;
  const L = (V.kayitlar || []).slice(0, 6);
  const yan = `<aside class="kart kyyan"><div class="sb"><h2>Bu hafta</h2><b class="num">${snHafta(k)}</b></div>
    <ul class="kykural"><li><b>👤 Kime, hangi mülk</b><span>Kişinin adı, soyadı, cep telefonu ve mülkün adresi olmadan sunum puan getirmez.</span></li><li><b>2️⃣ 2. sunum</b><span>Kayıtlı 1. sunumun devamıdır: en az ${SN_ARA_SAAT} saat sonra, en çok ${SN_IKINCI_GUN} gün içinde, her 1. sunuma bir kez.</span></li><li><b>🔁 Tekrar yok</b><span>Aynı kişiye aynı mülk için ikinci 1. sunum açılmaz. Ofis ve ekip numaraları kabul edilmez.</span></li><li><b>⏱ ${SN_SAAT} saat</b><span>Kayıt, sunumdan sonraki ${SN_SAAT} saat içinde girilmeli.</span></li><li><b>🔒 Gizli</b><span>Kişi bilgisi yalnız kaydeden danışmanda görünür; yönetim yalnız sayıyı ve kontrol sonucunu görür.</span></li></ul>
    <h2 class="etalt">Son sunumlar</h2>${L.length ? L.map(x => `<div class="etsatir"><span class="etbas" aria-hidden="true">${x.tur === 'sunum2' ? '2' : '1'}</span><div class="f"><b>${esc(x.ad + ' ' + (x.soyad || ''))}</b><small>${esc(snAdresYaz(x.adres))}</small></div><small class="etzaman">${esc(snGun(x.zaman))}${x.tur === 'sunum1' && !x.ikinci ? '<br><i>2. bekliyor</i>' : ''}</small></div>`).join('') : '<p class="not">Son 90 günde kayıt yok.</p>'}</aside>`;
  return form + yan;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.snt) { if (SN.tur !== d.snt) { SN.tur = d.snt; SN.bag = ''; ciz(); } return; }
  if (d.snbag !== undefined) { SN.bag = d.snbag; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); const i = $('#snBag'); if (i) i.value = SN.bag; kyDurum(); return; }
  if (d.snyer !== undefined) { SN.yer = d.snyer; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); const i = $('#snYer'); if (i) i.value = SN.yer; kyDurum(); return; }
  if (d.snislem !== undefined) { SN.islem = d.snislem; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); const i = $('#snIslem'); if (i) i.value = SN.islem; kyDurum(); return; }
  if (d.snpf !== undefined) {
    const P = PF.liste.filter(p => !(typeof pfKapali === 'function' && pfKapali(p))), p = P[+d.snpf]; if (!p) return;
    $('#snAdres').value = (typeof pfKisaAdres === 'function' ? pfKisaAdres(p.adres) : p.adres) || '';
    if (p.tur) { SN.islem = p.tur; $('#snIslem').value = p.tur; document.querySelectorAll('[data-snislem]').forEach(x => x.setAttribute('aria-checked', x.dataset.snislem === p.tur)); }
    const ms = String(p.malSahibi || '').trim().split(/\s+/);
    if (ms.length > 1 && !$('#snAd').value.trim()) { $('#snSoyad').value = ms.pop(); $('#snAd').value = ms.join(' '); }
    if (p.tel && !$('#snTel').value.trim() && typeof etBicim === 'function') $('#snTel').value = etBicim(p.tel);
    kyDurum(); return;
  }
  if (d.sndonem) { SN.donem = d.sndonem; ciz(); return; }
  if (d.snkisi !== undefined) { SN.kisi = d.snkisi; ciz(); return; }
  if (d.snyturu !== undefined) { SN.yturu = d.snyturu; ciz(); return; }
  if (d.snyenile) { snYonYukle(true); return; }
});
document.addEventListener('input', e => { if (e.target.id === 'snTel' && typeof etBicim === 'function') { const p = e.target.selectionStart === e.target.value.length; e.target.value = etBicim(e.target.value); if (p) e.target.setSelectionRange(e.target.value.length, e.target.value.length); } });
document.addEventListener('submit', async e => {
  const f = e.target; if (f.id !== 'snForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const yaz = (t, iyi) => { const m = $('#snMesaj'); if (m) { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  if (S.goz) return yaz('Önizleme: danışman gözüyle bakarken kayıt yapılmaz.');
  if (SN.gonder) return;
  const v = { tur: SN.tur, yer: SN.yer, zaman: $('#snZaman').value };
  if (SN.tur === 'sunum2') {
    if (!SN.bag) return yaz('Hangi 1. sunumun devamı olduğunu seçin.');
    const b1 = (snVeri().kayitlar || []).find(x => x.id === SN.bag);
    if (b1 && new Date(v.zaman) - new Date(b1.zaman) < SN_ARA_SAAT * 36e5) return yaz(`2. sunum, 1. sunumdan ayrı bir görüşme olmalı (en az ${SN_ARA_SAAT} saat sonra).`);
    v.bag = SN.bag;
  } else {
    Object.assign(v, { ad: $('#snAd').value.trim(), soyad: $('#snSoyad').value.trim(), tel: $('#snTel').value, adres: $('#snAdres').value.trim(), islem: SN.islem });
    if (v.ad.length < 2 || v.soyad.length < 2) return yaz('Sunum yapılan kişinin adı ve soyadı gerekli.');
    if (String(v.tel).replace(/\D/g, '').replace(/^90(?=\d{10}$)/, '').replace(/^0/, '').length !== 10) return yaz('Cep telefonu 10 haneli olmalı (0 ( 5xx ) xxx xx xx).');
    { const h = typeof kfTelHata === 'function' ? kfTelHata(v.tel, v.ad + ' ' + v.soyad) : ''; if (h) return yaz('Telefon: ' + h + '.'); }   // ortak kimlik filtresi
    if (v.adres.length < 8) return yaz('Sunum yapılan mülkün adresini ya da ilan linkini yazın.');
    if (!v.islem) return yaz('Satılık mı, kiralık mı seçin.');
  }
  if (!v.yer) return yaz('Sunumun nerede yapıldığını seçin.');
  const z = new Date(v.zaman); if (isNaN(z)) return yaz('Sunumun zamanını seçin.');
  if (Date.now() - z > SN_SAAT * 36e5) return yaz(`Sunum son ${SN_SAAT} saat içinde yapılmış olmalı.`);
  SN.gonder = true; const btn = f.querySelector('button[type=submit]'); btn.disabled = true; yaz('Kaydediliyor…', 1);
  try {
    const r = await pfApi('cepSunumKayit', { ...v, zaman: z.toISOString() });
    if (!r || !r.success) { yaz((r && r.error) || 'Kaydedilemedi.'); return; }
    const V = snVeri(), kx = r.kayit;
    if (kx.tur === 'sunum2') (V.kayitlar || []).forEach(x => { if (x.id === kx.bag) x.ikinci = true; });
    V.kayitlar = [kx, ...(V.kayitlar || [])]; S.sunum = V;
    SN.bag = ''; SN.yer = ''; SN.islem = '';
    S.kayitlar.push({ id: r.aktivite, k: CO().id, t: kx.tur, o: kx.tur, ts: new Date().toISOString(), mulk: kx.adres.slice(0, 60) });
    ciz(); yaz('✓ Kaydedildi, 10 puan hesabınıza yazıldı.', 1);
    veriAl().then(() => yaz('✓ Kaydedildi, 10 puan hesabınıza yazıldı.', 1)).catch(() => {});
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
