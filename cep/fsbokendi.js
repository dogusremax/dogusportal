/* Doğuş Cep · Kendi bulduğum FSBO ilanı (Umut 17.12: "fsbo işi sadece bizim güncel listelerimizle yapılıyor. başka bir bölgede
   bizim vermediğimiz fsbo ları da kendileri ilan numarası linki bilgileri notları her ne varsa kayıt edebilmeliler").
   Kaydet › FSBO › "Kendi ilanımı ekle": ilan no ya da link zorunlu; başlık/bölge, tür, fiyat, oda, m², mal sahibi (isteğe bağlı),
   ilk arama sonucu ve not (isteğe bağlı). Sunucu: Danışman Takip CepFsboKendi.js (action cepFsboKendi), "CepFsboKendi" sayfası.
   Eklenen ilan "Aradığım ilanlar"da "Kendi ilanım" etiketiyle takipte durur. Umut 17.12 "kendi fsbo ekleyince fsbo yapmış kabul
   edilecek": ilk arama sonucu FSBO kotasına bir kez sayılır (mal sahibi telefonu yazılıysa, haftada en çok 5 kendi ilan); takip notu
   +1 müşteri takip. Telefonsuz ilan (Umut 29.12): "Mesaj attım" yalnız takip kaydı, hiçbir kotaya yazılmaz; yalnız Randevu sayılır.
   Danışman yalnız kendi eklediklerini görür; Umut ve Makbule Yönetim'de hepsini görür. */
const FSK = { acik: false, gonder: false, tur: 'Satılık', sonuc: '', siteAd: 'sahibinden.com' };
/* Umut 21.12: site seçilir, ilan numarası o sitenin biçimine göre kontrol edilir (sunucuda CEP_FSBO_KENDI_SITE_ ile aynı) */
const FSK_SITE = { 'sahibinden.com': [/^\d{9,11}$/, 'Örn: 1287766554', '10 haneli rakam'], 'Hepsiemlak': [/^\d{4,9}-\d{1,6}$|^\d{6,12}$/, 'Örn: 141906-1234', 'örn. 141906-1234'], 'Emlakjet': [/^\d{6,10}$/, 'Örn: 15123456', '6-10 haneli rakam'], 'Zingat': [/^\d{5,10}$/, 'Örn: 3456789', '5-10 haneli rakam'], 'Diğer': [/^[A-Za-z0-9-]{4,20}$/, 'İlan numarası', '4-20 karakter'] };
const fskNoTemiz = (site, no) => { let n = String(no || '').replace(/\s+/g, '').replace(/^#/, ''); if (site !== 'Diğer' && site !== 'Hepsiemlak') n = n.replace(/\./g, ''); return n; };
const fskNoGecerli = (site, no) => !!FSK_SITE[site] && FSK_SITE[site][0].test(fskNoTemiz(site, no));
const FSK_SONUC = [['', 'Henüz aramadım'], ['Ulaşıldı', 'Ulaşıldı'], ['Ulaşılamadı', 'Ulaşılamadı'], ['Randevu', 'Randevu'], ['İstemiyor', 'İstemiyor']];
/* Telefonsuz ilanda arama yerine mesaj sonuçları (Umut 29.12) */
const FSK_SONUC_MSJ = [['', 'Henüz yazmadım'], ['Mesaj attım', 'Mesaj attım'], ['Randevu', 'Randevu'], ['İstemiyor', 'İstemiyor']];
const fskSonucCip = tel => (tel ? FSK_SONUC : FSK_SONUC_MSJ).map(([v, a]) => `<button type="button" role="radio" aria-checked="${v === FSK.sonuc}" data-fsksec="${esc(v)}">${a}</button>`).join('');
const fskSayilir = (tel, sonuc) => !!sonuc && sonuc !== 'Mesaj attım' && (!!tel || sonuc === 'Randevu');
/* Link kaydedilmiyor (Umut 21.12); sahibinden ilanı numarasından açılır */
const fskIlanLink = f => f.link || ((f.siteAd || 'sahibinden.com') === 'sahibinden.com' && /^\d{9,11}$/.test(String(f.no || '')) ? `https://www.sahibinden.com/ilan/${f.no}/detay` : '');
const fskNo = (no, link) => { const d = String(no || '').replace(/\D/g, ''); if (d.length >= 5) return d; const m = /(\d{6,12})(?:\/detay|\/?$)/.exec(String(link || '').split(/[?#]/)[0]) || /-(\d{6,12})\b/.exec(String(link || '')); return m ? m[1] : ''; };
const fskLinkA = l => String(l || '').toLowerCase().replace(/^https?:\/\/(www\.|m\.)?/, '').split(/[?#]/)[0].replace(/\/+$/, '');
/* Danışman gözüyle önizlemede yönetici tüm listeyi alır; ekranda yalnız o danışmanınkiler */
const fskBenim = k => (S.fsboKendi || []).filter(x => !x.k || x.k === k);
function fskAcButon() {
  return `<div class="fskbar"><div class="f"><b>Listede olmayan bir ilan mı buldunuz?</b><small>Başka bölge dahil, kendi bulduğunuz ilanı (sahibinden, Hepsiemlak, Emlakjet…) ekleyip takip edin.</small></div><button type="button" class="fskac${FSK.acik ? ' acik' : ''}" data-fskac="1" aria-expanded="${FSK.acik}">${FSK.acik ? 'Kapat' : '+ Kendi ilanımı ekle'}</button></div>`;
}
function fskForm() {
  if (!FSK.acik) return '';
  const cip = (ad, L, sec) => `<div class="kycip" role="radiogroup" data-fskcip="${ad}">${L.map(([v, a]) => `<button type="button" role="radio" aria-checked="${v === sec}" data-fsksec="${esc(v)}">${a}</button>`).join('')}</div>`;
  const ist = (n, b, ic) => kyAdim(n, b + ' <em class="etist">isteğe bağlı</em>', ic).replace(`data-ky="${n}"`, `data-ky="${n}" data-istege="1"`);
  return `<form id="fskForm" class="fskform" novalidate>
    ${kyAdim(1, 'İlan', `${cip('siteAd', Object.keys(FSK_SITE).map(x => [x, x]), FSK.siteAd)}<label class="fsktek fskno1"><span>İlan numarası</span><input id="fskNo" inputmode="${FSK.siteAd === 'Diğer' || FSK.siteAd === 'Hepsiemlak' ? 'text' : 'numeric'}" maxlength="20" autocomplete="off" placeholder="${esc(FSK_SITE[FSK.siteAd][1])}"></label><small class="kyalt" id="fskNoYaz">${esc(FSK.siteAd)} ilan numarası (${esc(FSK_SITE[FSK.siteAd][2])}). İlan yayından kalksa da kayıt numarayla durur; aynı ilan ekipte bir kez kaydedilir.</small>`)}
    ${kyAdim(2, 'İlan bilgisi', `<label class="fsktek"><span>Başlık</span><input id="fskBaslik" maxlength="120" autocomplete="off" placeholder="Örn: Sahibinden 3+1 bahçe katı"></label>
      <label class="fsktek"><span>Bölge / adres</span><input id="fskSite" maxlength="120" autocomplete="off" placeholder="Örn: Ataşehir, Barbaros Mh."></label>
      ${cip('tur', [['Satılık', 'Satılık'], ['Kiralık', 'Kiralık']], FSK.tur)}
      <div class="fskuc"><label><span>Fiyat (TL)</span><input id="fskFiyat" inputmode="numeric" autocomplete="off" placeholder="8.500.000"></label><label><span>Oda</span><input id="fskOda" maxlength="10" autocomplete="off" placeholder="3+1"></label><label><span>m²</span><input id="fskM2" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="120"></label></div>`)}
    ${kyAdim(3, 'Mal sahibi', `<div class="fskiki"><label><span>Adı soyadı</span><input id="fskSahip" maxlength="60" autocomplete="off" autocapitalize="words" placeholder="Ahmet Yılmaz"></label><label><span>Telefon <em class="etist">varsa</em></span><input id="fskTel" type="tel" inputmode="tel" autocomplete="off" placeholder="0 ( 5xx ) xxx xx xx"></label></div>`)}
    ${ist(4, 'Sonuç ve not', `<div class="kycip" role="radiogroup" id="fskSonuc" data-fskcip="sonuc" data-tel="0">${fskSonucCip(false)}</div><textarea id="fskNot" rows="3" maxlength="500" placeholder="İlan ve mal sahibi hakkında ne varsa: örn. yurt dışında yaşıyor, Ocak'ta tekrar arayalım"></textarea>`)}
    <button class="ana kykaydet" type="submit"><span>Kaydet ve takibe al</span><em id="fskArti" hidden>FSBO +1</em></button>
    <p class="not fskbilgi">Telefon yazılıysa arama sonucu FSBO kotanıza bir kez sayılır. Telefon yoksa "Mesaj attım" yalnız takip için kaydedilir; kotaya yalnız randevu sayılır. Haftada en çok 5 kendi ilan sayılır. Telefonu yazılı mal sahibi, randevuda Müşteri Takip'inize eklenir.</p>
    <p id="fskMesaj" class="mesaj" role="status"></p></form>`;
}
/* "Aradığım ilanlar" kartı (kabuk.js'teki ofis ilanı kartıyla aynı dil, düğmeler data-fskendi) */
function fskKart(f, SON, FS_RENK, telL) {
  const meta = [f.site, f.oda, f.m2 && f.m2 + ' m²', f.no && (f.siteAd || 'sahibinden.com') + ' · ' + f.no].filter(Boolean).join(' · '), sn = (f.son || {}).s || '', st = String((f.son || {}).t || '');
  const gec = (f.gecmis || []).filter(g => g.s), tl = !!f.tel, ac = tl ? f.link : fskIlanLink(f), sec = tl ? SON : FSK_SONUC_MSJ.slice(1).map(([s]) => [s, s === 'Randevu' ? 'yesil' : s === 'İstemiyor' ? 'kirmizi' : '']);
  return `<article class="fsilan fstk fskendi">
    <div class="fsbas"><b>${esc(f.baslik || f.site || 'İlan ' + (f.no || ''))}</b><span class="fsdurum ${FS_RENK[sn] || ''}">${esc(sn || (tl ? 'Aranmadı' : 'Yazılmadı'))}</span></div>
    ${meta ? `<small class="fsmeta">${esc(meta)}</small>` : ''}
    <div class="fsfiyat"><b>${f.fiyat ? esc(TLF(f.fiyat)) : '<span class="fsfyok">Fiyat yazılmadı</span>'}</b>${st ? `<span>${sn ? (tl ? 'Son arama' : 'Son işlem') : 'Eklendi'} ${esc(tarihYaz(st.slice(0, 10)))}${st.length > 10 ? ' ' + esc(st.slice(11, 16)) : ''}</span>` : ''}</div>
    <div class="fsrozet"><span class="mor">Kendi ilanım</span>${f.tur ? `<span class="${f.tur === 'Kiralık' ? 'turuncu' : 'mavi'}">${esc(f.tur)}</span>` : ''}${gec.length > 1 ? `<span class="gri">Geçmiş: ${gec.map(g => esc(g.s) + ' ' + esc(tarihYaz(String(g.t).slice(0, 10)))).join(' → ')}</span>` : ''}</div>
    <div class="fseylem">${f.tel ? `<a class="fsara" href="tel:${esc(telL(f.tel))}">Ara · ${esc(f.sahip ? f.sahip + ' · ' : '')}${esc(TELF(f.tel))}</a>${ac ? `<a class="fsac" href="${esc(ac)}" target="_blank" rel="noopener">İlanı aç</a>` : ''}` : ac ? `<a class="fsara" href="${esc(ac)}" target="_blank" rel="noopener">İlana git, mesaj at</a><span class="fstelyok">Telefon yok</span>` : `<span class="fstelyok">Telefon yok; ilanı ${esc(f.siteAd && f.siteAd !== 'Diğer' ? f.siteAd : 'kendi sitesi')} üzerinden numarasıyla açıp mesaj atabilirsiniz.</span>`}</div>
    ${(f.son || {}).n ? `<p class="fsnot"><b>Son not:</b> ${esc(f.son.n)}</p>` : f.ilkNot ? `<p class="fsnot"><b>Not:</b> ${esc(f.ilkNot)}</p>` : ''}
    <div class="fssonuc"><span>${tl ? 'Takip notu ekle <em>+1 müşteri takip</em>' : 'Mesaj sonucu <em>kota: yalnız randevu</em>'}</span><textarea class="fsnotgir" id="fsknot-${esc(f.id)}" rows="2" maxlength="200" placeholder="${tl ? 'Ne konuştunuz? Örn: fiyatta esnek, eşiyle görüşüp dönecek' : 'İsteğe bağlı not. Örn: mesajı okudu, akşam dönecek'}"></textarea><div class="fsbtn">${sec.map(([s, c]) => `<button class="${c}${s === sn ? ' secili' : ''}" data-fskendi="${esc(f.id)}" data-sonuc="${s}">${s}</button>`).join('')}</div><small class="fsuyari" id="fskuy-${esc(f.id)}" role="status"></small><button type="button" class="fskkaldir" data-fskkaldir="${esc(f.id)}">Listemden kaldır</button></div>
  </article>`;
}
/* Yönetim (Umut, Makbule): danışmanların kendi eklediği tüm FSBO ilanları */
function yonetimFsboKendiKart() {
  if (!CO() || !CO().isAdmin || S.goz) return '';
  const L = S.fsboKendi || [];
  const R = { 'Randevu': 'yesil', 'İstemiyor': 'kirmizi', 'Ulaşıldı': 'mavi', 'Ulaşılamadı': 'gri', 'Mesaj attım': 'mavi' };
  const say = {}; L.forEach(x => { say[x.k] = (say[x.k] || 0) + 1; });
  return `<section class="kart fskyon"><h2>Danışmanların kendi FSBO ilanları <em class="fssay">${L.length}</em></h2><p class="not">Ofis listesi dışında danışmanın kendi bulup eklediği ilanlar. İlk arama FSBO kotasına sayılır (haftada en çok 5); telefonsuz ilanda yalnız randevu sayılır, mesaj sayılmaz.</p>
  ${L.length ? `<div class="fskozet">${Object.keys(say).map(k => `<span>${esc(typeof KISA === "function" ? KISA(k) : (KISI[k] || k))} <b>${say[k]}</b></span>`).join('')}</div>
  <div class="scroll"><table class="t"><thead><tr><th scope="col">Danışman</th><th scope="col">İlan</th><th scope="col">Fiyat</th><th scope="col">Son durum</th><th scope="col">Tarih</th></tr></thead><tbody>
  ${L.slice(0, 60).map(x => `<tr><th scope="row">${esc(x.dad || KISI[x.k] || x.k)}</th><td>${x.link ? `<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.baslik || x.no || 'İlan')}</a>` : esc(x.baslik || x.no)}<small class="fskno">${esc([x.site, x.no && (x.siteAd || 'sahibinden.com') + ' ' + x.no].filter(Boolean).join(' · '))}</small></td><td>${x.fiyat ? esc(TLF(x.fiyat)) : ''}</td><td><span class="fsdurum ${R[(x.son || {}).s] || ''}">${esc((x.son || {}).s || 'Aranmadı')}</span></td><td>${esc(tarihYaz(String((x.son || {}).t || x.eklendi || '').slice(0, 10)))}</td></tr>`).join('')}</tbody></table></div>` : '<p class="not">Henüz kendi ilanını ekleyen danışman yok.</p>'}</section>`;
}
function fskDurum() {
  const f = document.getElementById('fskForm'); if (!f) return;
  const v = id => (document.getElementById(id) || {}).value || '';
  const a = n => f.querySelector(`.kyadim[data-ky="${n}"]`);
  a(1).classList.toggle('tamam', fskNoGecerli(FSK.siteAd, v('fskNo')));
  a(2).classList.toggle('tamam', v('fskBaslik').trim().length >= 3 || v('fskSite').trim().length >= 3);
  a(3).classList.toggle('tamam', fskAdSoyad(v('fskSahip')));
  const tel = v('fskTel').replace(/\D/g, '').length > 1, sg = document.getElementById('fskSonuc');
  if (sg && sg.dataset.tel !== (tel ? '1' : '0')) {   // telefon yazılınca arama, silinince mesaj sonuçları
    if (!(tel ? FSK_SONUC : FSK_SONUC_MSJ).some(x => x[0] === FSK.sonuc)) FSK.sonuc = '';
    sg.dataset.tel = tel ? '1' : '0'; sg.innerHTML = fskSonucCip(tel);
  }
  const ar = document.getElementById('fskArti'); if (ar) ar.hidden = !fskSayilir(tel, FSK.sonuc);
  a(4).classList.toggle('tamam', !!(FSK.sonuc || v('fskNot').trim()));
  f.classList.toggle('hazir', [1, 2, 3].every(n => a(n).classList.contains('tamam')));
}
document.addEventListener('input', e => { if (e.target.closest && e.target.closest('#fskForm')) { if (e.target.id === 'fskTel' && typeof etBicim === 'function') e.target.value = etBicim(e.target.value); fskDurum(); } });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.fskac) { FSK.acik = !FSK.acik; ciz(); if (FSK.acik) setTimeout(() => { const i = document.getElementById('fskNo'); if (i) { i.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 50); return; }
  if (d.fsksec !== undefined) {
    const g = b.closest('[data-fskcip]'); FSK[g.dataset.fskcip] = d.fsksec;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b));
    if (g.dataset.fskcip === 'siteAd') { const i = document.getElementById('fskNo'), y = document.getElementById('fskNoYaz'), k = FSK_SITE[d.fsksec]; i.placeholder = k[1]; i.inputMode = d.fsksec === 'Diğer' || d.fsksec === 'Hepsiemlak' ? 'text' : 'numeric'; y.textContent = d.fsksec + ' ilan numarası (' + k[2] + '). İlan yayından kalksa da kayıt numarayla durur; aynı ilan ekipte bir kez kaydedilir.'; }
    fskDurum(); return;
  }
  if (d.fskkaldir) {
    if (S.goz) { b.textContent = 'Önizleme: kayıt yapılmaz'; b.disabled = true; return; }
    if (b.dataset.onay !== '1') { b.dataset.onay = '1'; b.textContent = 'Emin misiniz? Kaldırmak için tekrar dokunun'; return; }
    b.disabled = true;
    const r = await pfApi('cepFsboKendi', { islem: 'kaldir', ilan: d.fskkaldir }).catch(() => ({}));
    if (r && r.success) { S.fsboKendi = (S.fsboKendi || []).filter(x => x.id !== d.fskkaldir); ciz(); if (typeof kyToast === 'function') kyToast('İlan listenizden kaldırıldı.'); }
    else { b.disabled = false; b.textContent = (r && r.error) || 'Kaldırılamadı, tekrar deneyin'; }
    return;
  }
  if (d.fskendi) {
    if (S.goz) { b.textContent = 'Önizleme: kayıt yapılmaz'; b.disabled = true; return; }
    const ta = document.getElementById('fsknot-' + d.fskendi), uy = document.getElementById('fskuy-' + d.fskendi), not = (ta ? ta.value : '').replace(/\s+/g, ' ').trim();
    b.disabled = true;
    const f = (S.fsboKendi || []).find(x => x.id === d.fskendi) || {};
    const r = await kyDene('dt', 'cepFsboKendi', { islem: 'takip', ilan: d.fskendi, sonuc: d.sonuc, not }, 'Kendi FSBO: ' + (f.baslik || f.no || '')).catch(() => ({}));
    if (r && r.success) {
      const sim = r.t || fsSimdi(), g = not ? { s: d.sonuc, t: sim, n: not } : { s: d.sonuc, t: sim };
      f.son = g; f.gecmis = [...(f.gecmis || []), g].slice(-6); S.fsboKendi = [f, ...(S.fsboKendi || []).filter(x => x !== f)];
      if (r.puan) S.kayitlar.push({ id: r.id || ('fsk' + Date.now()), k: CO().id, t: 'musteri', o: 'musteri_not', ts: new Date().toISOString() });
      if (r.kota && r.kota.id) S.kayitlar.push({ id: r.kota.id, k: CO().id, t: 'fsbo', o: 'fzbo', ts: r.kota.ts, ilan: d.fskendi });
      ciz(); if (typeof kyToast === 'function') kyToast(fskKotaMesaj(r.kota, r.puan, d.sonuc === 'Randevu' && r.mt));
    } else { b.disabled = false; if (uy) { uy.textContent = (r && r.error) || 'Kaydedilemedi, tekrar deneyin.'; uy.className = 'fsuyari hata'; } }
  }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fskForm') return; e.preventDefault(); e.stopImmediatePropagation();
  const yaz = (t, iyi) => { const m = document.getElementById('fskMesaj'); if (m) { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  if (S.goz) { yaz('Önizleme: danışman gözüyle bakarken kayıt yapılmaz.'); return; }
  if (FSK.gonder) return;
  const v = id => (document.getElementById(id).value || '').trim();
  const x = { siteAd: FSK.siteAd, no: fskNoTemiz(FSK.siteAd, v('fskNo')), link: '', baslik: v('fskBaslik'), site: v('fskSite'), tur: FSK.tur, fiyat: v('fskFiyat').replace(/\D/g, ''), oda: v('fskOda'), m2: v('fskM2').replace(/\D/g, ''), sahip: v('fskSahip'), tel: v('fskTel'), sonuc: FSK.sonuc, not: v('fskNot') };
  if (!fskNoGecerli(x.siteAd, x.no)) { yaz(x.siteAd + ' ilan numarası biçimi tutmuyor (' + FSK_SITE[x.siteAd][2] + ').'); return; }   // Umut 21.12: link yok, site + ilan numarası
  if (!fskAdSoyad(x.sahip)) { yaz('Mal sahibinin adı ve soyadı gerekli.'); return; }
  if (x.baslik.length < 3 && x.site.length < 3) { yaz('Kısa bir başlık ya da bölge/adres yazın.'); return; }
  if (x.tel) { const h = typeof kfTelHata === 'function' ? kfTelHata(x.tel, x.sahip, { sabit: 1 }) : ''; if (h) { yaz('Telefon: ' + h + '.'); return; } }   // ortak kimlik filtresi
  // Ofisin listesindeki ya da daha önce eklediğiniz ilan: sunucuya gitmeden uyar (sunucu ekipteki tüm kayıtlara da bakar)
  const no = x.no;
  if (x.siteAd === 'sahibinden.com' && [...(S.fsboListe || []), ...(S.fsboDusen || []), ...(S.fsboTakip || [])].some(f => String(f.id || '').replace(/\D/g, '') === no)) { yaz('Bu ilan ofisin FSBO listesinde. Yukarıdaki listeden ya da "Aradığım ilanlar"dan arayın; kotanıza oradan sayılır.'); return; }
  if (fskBenim(CO().id).some(f => String(f.no || '') === no && (f.siteAd || 'sahibinden.com') === x.siteAd)) { yaz('Bu ilanı zaten eklemişsiniz; "Aradığım ilanlar"da duruyor.'); return; }
  FSK.gonder = true; yaz('Kaydediliyor…', 1);
  try {
    const r = await pfApi('cepFsboKendi', { islem: 'ekle', ...x });
    if (!r || !r.success) { yaz((r && r.error) || 'Kaydedilemedi.'); return; }
    S.fsboKendi = [r.ilan, ...(S.fsboKendi || [])]; FSK.acik = false; FSK.sonuc = ''; FSK.tur = 'Satılık'; FSK.siteAd = 'sahibinden.com';
    if (r.kota && r.kota.id) S.kayitlar.push({ id: r.kota.id, k: CO().id, t: 'fsbo', o: 'fzbo', ts: r.kota.ts, ilan: r.ilan.id });
    ciz(); if (typeof kyToast === 'function') kyToast(fskKotaMesaj(r.kota, false, !!r.mt, 1));
    setTimeout(() => { const k = document.querySelector('.fskendi'); if (k) k.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80);
  } catch (z) { yaz('Bağlantı hatası, tekrar deneyin.'); }
  finally { FSK.gonder = false; }
});
function fskKotaMesaj(k, puan, mt, yeni) {
  const m = [yeni ? 'İlan "Aradığım ilanlar"a eklendi.' : 'Takip kaydedildi.'];
  if (k && k.id) m.push('FSBO +1.'); else if (k && k.yok === 'telefon') m.push('Telefonsuz ilanda kotaya yalnız randevu sayılır.'); else if (k && k.yok === 'mesaj') m.push('Mesaj kotaya sayılmaz; randevu alırsanız sayılır.'); else if (k && k.yok === 'sinir') m.push('Bu hafta ' + k.sinir + ' kendi ilan sayıldı; kotaya eklenmedi.');
  if (puan) m.push('+1 müşteri takip.');
  if (mt) m.push('Mal sahibi Müşteri Takip\'inize eklendi.');
  return m.join(' ');
}
/* Umut 17.12: mal sahibinin adı ve soyadı zorunlu (en az iki kelime) */
function fskAdSoyad(s) { return String(s || '').trim().split(/\s+/).filter(w => w.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, '').length >= 2).length >= 2; }
