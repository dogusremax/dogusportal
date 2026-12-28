/* Doğuş Cep · Kişiler (Ajanda özellikleri, Umut 13.12): Müşteri Takip'teki kendi müşterilerin,
   Bugün konuşulacaklar, Sessiz kalanlar, site talepleri ve tek ekrandan not. Veri Müşteri Takip tablosunda kalır. */
const CO = () => (window.cepOturum ? window.cepOturum() : null);
const MT_API = 'https://script.google.com/macros/s/AKfycbxO_8XnwUg88hl54DVwovsWRQmPF7_4kLuNNCsUXCrgDAEjZigdC_26ITobSAaAU2lG/exec';
const KV = 'cep_kisi_v1';
const K = { liste: null, yukleniyor: false, hata: '', seg: 'bugun', ara: '', acik: null, yeni: false, t: 0 };
/* Talep filtresi (Umut 20.12): ofisten gelen talep yanlış numara / yalnız bilgi / ulaşılamadı çıkarsa danışman tek dokunuşla
   bildirir. Not "TALEP SORUNLU: …" diye başlar, kategori Kayıp / Bıraktı; sunucu (TalepFiltre.js) talebi ofisin Kontrol listesine alır. */
const TALEP_SORUN = ['Yanlış numara', 'Sadece bilgi istedi, aranmak istemiyor', 'Ulaşılamadı (3 deneme)'];
function talepSorunAlan(notlar) {
  if (!/^\[(Site talebi|WhatsApp|Ofis verdi) · /.test(String(notlar || ''))) return '';
  return `<div class="tsorun"><small>Ofisten gelen talep sorunlu mu? Seçilirse ofise bildirilir:</small><div class="kcip kucuk">${TALEP_SORUN.map(c => `<button type="button" data-tsorun="${esc(c)}">${c}</button>`).join('')}</div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tsorun]'); if (!b) return;
  const f = b.closest('form'); if (!f) return;
  const kat = [...f.querySelectorAll('[data-kkat],[data-mtkat]')].find(x => (x.dataset.kkat || x.dataset.mtkat) === 'Kayıp / Bıraktı');
  if (kat) kat.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === kat)));
  const t = f.querySelector('textarea'); if (t) { t.value = 'TALEP SORUNLU: ' + b.dataset.tsorun; t.focus(); }
});
const NOT_KAT = ['Aradım', 'WhatsApp', 'SMS / Mesaj', 'Randevu', 'Gezdirdim', 'Pazarlık', 'Yetki görüşmesi', 'İşlem sonuçlandı', 'Kayıp / Bıraktı', 'Diğer'];
const SONRAKI = ['Arayacağım', 'Yer göstereceğim', 'Teklif ileteceğim', 'Rapor hazırlayıp teslim edeceğim'];
const SICAKAD = { sicak: ['Sıcak', '#C81E2A'], ilik: ['Ilık', '#B45309'], soguk: ['Soğuk', '#1D4ED8'], olu: ['Ölü', '#5F6676'] };
const SESSIZ_GUN = 14;

async function mtApi(fn, a) {
  const r = await fetch(MT_API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ fn, t: CO().token, a: a || {} }) });
  return r.json();
}
const bugunYmd = () => yerel(simdi()).toISOString().slice(0, 10);
const gunFark = ymd => { const t = Date.parse(String(ymd || '').slice(0, 10) + 'T00:00:00Z'); return isNaN(t) ? 999 : Math.round((Date.parse(bugunYmd() + 'T00:00:00Z') - t) / 864e5); };
const onceYaz = g => g <= 0 ? 'bugün' : g === 1 ? 'dün' : g < 999 ? g + ' gün önce' : '';
const telAra = t => 'tel:' + String(t || '').replace(/[^\d+]/g, '');
const telWa = t => { let d = String(t || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '9' + d; else if (d.length === 10) d = '90' + d; return 'https://wa.me/' + d; };

function kisiOnbellek() {
  try { const c = JSON.parse(localStorage.getItem(KV)); if (c && CO() && c.id === CO().id && Date.now() - c.t < 3 * 864e5) { K.liste = c.v; K.t = c.t; } } catch (e) {}
}
async function kisiYukle(zorla) {
  if (!CO() || CO().isAdmin || K.yukleniyor) return;
  if (!zorla && K.liste && Date.now() - K.t < 60000) return;
  if (!zorla && K.hataT && Date.now() - K.hataT < 30000) return;   // sunucu/internet hatasında 30 sn bekle: ekran yeniden çiz-yükle döngüsüne girmesin
  K.yukleniyor = true; K.hataT = 0;
  try {
    const r = await mtApi('liste');
    if (r && r.ok) { K.liste = r.musteriler || []; K.t = Date.now(); K.hata = ''; try { localStorage.setItem(KV, JSON.stringify({ id: CO().id, t: K.t, v: K.liste })); } catch (e) {} }
    else K.hata = (r && r.hata) || 'Kişiler alınamadı.';
  } catch (e) { K.hata = 'Kişiler alınamadı. İnternet bağlantınızı kontrol edebilirsiniz.'; }
  K.yukleniyor = false; if (K.hata) K.hataT = Date.now();
  if (S.sekme === 'kisi' || S.sekme === 'bugun') ciz();
}

/* Bugün konuşulacaklar: takip tarihi bugün ya da geçmiş, o tarihten sonra not düşülmemiş. Sessiz: 14+ gün temas yok. */
function kisiGruplar() {
  const L = (K.liste || []).filter(m => m.durum !== 'Tamamlandı'), bugun = bugunYmd();
  const bugunL = [], sessizL = [];
  for (const m of L) {
    const tk = String(m.takip || '').slice(0, 10), son = String(m.sonTemas || '').slice(0, 10);
    m._gun = gunFark(son);
    if (/^\d{4}-\d{2}-\d{2}$/.test(tk) && tk <= bugun && !(son > tk || (son === tk && m.takipSayisi && String(m.sonTemas).length > 10 && m.takipler && m.takipler[0] && String(m.takipler[0].tarih).slice(0, 10) === tk && !m.takipler[0].hatirlat))) { m._gecikme = gunFark(tk); bugunL.push(m); }
    else if (m._gun >= SESSIZ_GUN) sessizL.push(m);
  }
  bugunL.sort((a, b) => b._gecikme - a._gecikme);
  sessizL.sort((a, b) => b._gun - a._gun);
  return { tum: L, bugun: bugunL, sessiz: sessizL };
}
function sicakNokta(m) { const s = SICAKAD[m.sicaklik] || SICAKAD.olu; return `<i class="snokta" style="background:${s[1]}" title="${s[0]}"></i>`; }
function kisiSatir(m, alt) {
  return `<div class="ksatir"><button class="kbil" data-kisi="${esc(m.id)}"><span class="kav" style="--r:${(SICAKAD[m.sicaklik] || SICAKAD.olu)[1]}">${esc(String(m.ad || '?').trim().charAt(0).toLocaleUpperCase('tr'))}</span><span class="f"><b>${esc(m.ad || 'İsimsiz')}</b><small>${alt}</small></span></button>
  ${m.tel ? `<a class="kik" href="${telAra(m.tel)}" aria-label="Ara"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></a><a class="kik wa" href="${telWa(m.tel)}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 2 2.5 4.3 5 5l1.2-1.2 1.8.8-.4 1.6c-3.5.6-8-3.6-7.6-7.4l1.6-.4.8 1.8z"/></svg></a>` : ''}</div>`;
}
function kisiAlt(m, tur) {
  const tip = String(m.tip || '').replace(' adayı', '');
  if (tur === 'bugun') return `${m._gecikme > 0 ? `<em class="gec">${m._gecikme} gün gecikti</em> · ` : ''}${esc(sonNotOzet(m) || tip)}`;
  if (tur === 'sessiz') return `<em class="ses">${m._gun >= 999 ? 'hiç konuşulmadı' : m._gun + ' gündür sessiz'}</em> · ${esc(tip)}`;
  return `${sicakNokta(m)}${esc(tip)}${m.bolge ? ' · ' + esc(m.bolge) : ''} · ${onceYaz(m._gun)}`;
}
function sonNotOzet(m) { const t = m.takipler && m.takipler[0]; return t ? (t.sonrakiAdim || t.detay || '').slice(0, 60) : ''; }

/* Bugün ekranındaki özet kartı */
function bugunKisiKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  if (!K.liste) { kisiYukle(); return `<section class="kart"><div class="sb"><h2>Bugün konuşulacaklar</h2></div><div class="iskelet"><i></i><i></i></div></section>`; }
  const g = kisiGruplar();
  const b = g.bugun.slice(0, 3), s = g.sessiz.slice(0, 3);
  return `<section class="kart"><div class="sb"><h2>Bugün konuşulacaklar</h2><button class="link" data-kseg="bugun">${g.bugun.length ? 'Tümü (' + g.bugun.length + ')' : 'Kişiler'}</button></div>
    ${b.length ? b.map(m => kisiSatir(m, kisiAlt(m, 'bugun'))).join('') : '<p class="not">Bugün için planlı görüşmeniz yok. Sessiz kalanlar listesine bakabilirsiniz.</p>'}
    ${s.length ? `<div class="sb ara-b"><h3>Sessiz kalanlar</h3><button class="link" data-kseg="sessiz">Tümü (${g.sessiz.length})</button></div>${s.map(m => kisiSatir(m, kisiAlt(m, 'sessiz'))).join('')}` : ''}
  </section>`;
}

function vKisiler(k) {
  if (S.goz) return `<header class="ust"><div><div class="alt">Müşteri bilgisi gizli</div><h1>Kişiler</h1></div></header><section class="kart"><p class="not">Danışman gözüyle bakarken kişiler gösterilmez.</p></section>${S.talepler.some(t => t.k === k) ? vTalepIc(k) : ''}`;
  if (K.yeni) return vKisiYeni();
  if (K.acik) { const m = (K.liste || []).find(x => x.id === K.acik); if (m) return vKisiDetay(m); K.acik = null; }
  if (!K.liste) kisiYukle();
  const g = K.liste ? kisiGruplar() : { tum: [], bugun: [], sessiz: [] };
  const talepSay = S.talepler.filter(t => t.k === k && !t.not).length;
  /* Umut 28.12 sadeleştirme: sunucu bu listeyi boş gönderiyor (ofisin verdiği müşteri Müşteri Takip'e düşer); boşken sekme çıkmaz */
  const talepVar = S.talepler.some(t => t.k === k);
  if (K.seg === 'talep' && !talepVar) K.seg = 'bugun';
  const segler = [['bugun', 'Bugün', g.bugun.length], ['sessiz', 'Sessiz', g.sessiz.length], ...(talepVar ? [['talep', 'Talepler', talepSay]] : []), ['tum', 'Tümü', g.tum.length]];
  let L = K.seg === 'bugun' ? g.bugun : K.seg === 'sessiz' ? g.sessiz : g.tum;
  const q = K.ara.trim().toLocaleLowerCase('tr');
  if (q) L = (K.liste || []).filter(m => [m.ad, m.tel, m.notlar, m.bolge].join(' ').toLocaleLowerCase('tr').includes(q) || String(m.tel).replace(/\D/g, '').includes(q.replace(/\D/g, '') || '§'));
  const bos = { bugun: 'Bugün için planlı görüşmeniz yok. Not düşerken "Sonraki adım" tarihi seçilirse o gün burada çıkar.', sessiz: `${SESSIZ_GUN} günden uzun sessiz kalan müşteriniz yok. Harika.`, tum: 'Henüz müşteri kaydınız yok. "Yeni kişi" ile ekleyebilirsiniz.' };
  return `<header class="ust"><div><div class="alt">Müşterileriniz ve takip</div><h1>Kişiler</h1></div></header>
  <div class="kseg" role="tablist">${segler.map(([id, ad, n]) => `<button role="tab" data-kseg="${id}" aria-selected="${K.seg === id && !q}">${ad}${n ? ` <span>${n}</span>` : ''}</button>`).join('')}</div>
  ${K.seg === 'talep' && !q ? vTalepIc(k) : `<section class="kart kliste"><div class="karasat"><input class="karama" id="kAra" type="search" placeholder="İsim, telefon ya da not ara" value="${esc(K.ara)}" autocomplete="off"><button class="kyeni" data-kyeni="1" aria-label="Yeni kişi">+ Yeni</button></div>
    ${K.hata && !K.liste ? `<p class="mesaj hata">${esc(K.hata)}</p><button class="ana" data-kyenile="1">Tekrar dene</button>` : !K.liste ? '<div class="iskelet"><i></i><i></i><i class="h"></i></div>' : L.length ? L.map(m => kisiSatir(m, kisiAlt(m, q ? 'tum' : K.seg))).join('') : `<p class="not">${q ? 'Bulunamadı.' : bos[K.seg]}</p>`}
  </section>`}`;
}
function vTalepIc(k) {
  const L = S.talepler.filter(t => t.k === k);
  return L.length ? L.map(t => `<section class="kart"><div class="sb"><b>${esc(t.ad)}</b><small>${esc(t.tarih || '')}</small></div><p class="not">${esc(t.tur || '')}</p><p class="alinti">${esc(t.mesaj || '')}</p>${t.tel ? `<div class="ikili-b"><a class="ana" href="${telAra(t.tel)}">Ara</a><a class="ana ikincil" href="${telWa(t.tel)}" target="_blank" rel="noopener">WhatsApp</a></div><div class="not">Telefon: <b>${esc(t.tel)}</b></div>` : ''}</section>`).join('') : '<section class="kart"><p class="not">Size atanmış site talebi yok. Site talepleri havuz hakkı sahiplerine sırayla düşer.</p></section>';
}
function vKisiDetay(m) {
  const tip = String(m.tip || '');
  const bilgi = [['Bölge', m.bolge], ['Emlak', m.emlak], ['Bütçe', [m.butceMin, m.butceMax].filter(Boolean).map(TLF).join(' – ')], ['Oda', m.odalar], ['Kayıt', TRT(String(m.tarih || '').slice(0, 10))]].filter(x => x[1]);
  const T = m.takipler || [];
  return `<div class="kgeri"><button class="link" data-kkapat="1">‹ Kişiler</button></div>
  <section class="kart kdetay"><div class="kbas"><span class="kav buyuk" style="--r:${(SICAKAD[m.sicaklik] || SICAKAD.olu)[1]}">${esc(String(m.ad || '?').charAt(0).toLocaleUpperCase('tr'))}</span><div><h2>${esc(m.ad || 'İsimsiz')}</h2><small>${esc(tip)} · son temas ${onceYaz(gunFark(m.sonTemas))}</small></div></div>
    ${m.tel ? `<div class="ikili-b"><a class="ana" href="${telAra(m.tel)}">Ara</a><a class="ana ikincil" href="${telWa(m.tel)}" target="_blank" rel="noopener">WhatsApp</a></div>` : ''}
    <button class="hmbtn" type="button" data-hmac="kisi">💬 Hazır mesaj gönder</button>
    <div class="ksicak">${Object.entries(SICAKAD).filter(([id]) => id !== 'olu').map(([id, [ad]]) => `<button data-ksicak="${id}" aria-pressed="${m.sicaklikElle === id}">${ad}</button>`).join('')}<button data-ksicak="" aria-pressed="${!m.sicaklikElle}">Otomatik</button></div>
    ${bilgi.length ? `<dl class="kbilgi">${bilgi.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}
    ${m.notlar ? `<p class="alinti">${esc(m.notlar)}</p>` : ''}
    ${typeof ogKisiAlan === 'function' ? ogKisiAlan(m) : ''}
    ${typeof krKisiAlan === 'function' ? krKisiAlan(m) : ''}
    ${typeof rfKisiAlan === 'function' ? rfKisiAlan(m) : ''}
    ${typeof TK !== 'undefined' && TK.liste ? (() => { const R = TK.liste.filter(r => r.kisiId === m.id && !r.bitti && r.tarih >= bugunYmd()); return R.length ? `<div class="kranv"><b>Randevular</b>${R.map(r => `<span>📅 ${esc(tkGunAdi(r.tarih))}${r.saat ? ' ' + esc(r.saat) : ''} · ${esc(r.baslik)}</span>`).join('')}</div>` : ''; })() : ''}
  </section>
  ${typeof pfUygunKart === 'function' ? pfUygunKart(m) : ''}
  ${typeof fuKisiKart === 'function' ? fuKisiKart(m) : ''}
  <form id="kNotForm" class="kart form"><h2>Konuştum, not düş</h2>
    <div class="kcip" id="kKat">${NOT_KAT.map((c, i) => `<button type="button" data-kkat="${esc(c)}" aria-pressed="${K.notKat ? c === K.notKat : i === 0}">${c}</button>`).join('')}</div>
    ${talepSorunAlan(m.notlar)}
    <label>Ne oldu?<textarea id="kDetay" rows="3" required placeholder="Örn: Cumartesi 14:00 randevu verdik, fiyatı düşürmeye razı"></textarea></label>
    <label>Sonraki adım <span class="ipucu">isteğe bağlı</span><textarea id="kSonraki" rows="2" placeholder="Örn: Yeni fiyatla tekrar arayacağım"></textarea></label>
    <div class="kcip kucuk">${SONRAKI.map(c => `<button type="button" data-ksonraki="${esc(c)}">${c}</button>`).join('')}</div>
    <label>Ne zaman tekrar konuşulacak? <span class="ipucu">o gün "Bugün konuşulacaklar"da çıkar</span></label>
    <div class="kcip" id="kGun">${[['', 'Yok'], [1, 'Yarın'], [3, '3 gün'], [7, '1 hafta'], [14, '2 hafta']].map(([g, ad], i) => `<button type="button" data-kgun="${g}" aria-pressed="${i === 0}">${ad}</button>`).join('')}</div>
    <button class="ana" type="submit">Notu kaydet</button><p id="kMesaj" class="mesaj" role="status"></p>
  </form>
  <section class="kart"><h2>Görüşme geçmişi</h2>${T.length ? T.map(t => `<div class="kgecmis"><div class="sb"><b>${esc(t.kategori || 'Not')}</b><small>${esc(TRT(String(t.tarih || '').slice(0, 16)))}</small></div>${t.detay ? `<p>${esc(t.detay)}</p>` : ''}${t.sonrakiAdim ? `<p class="kson">→ ${esc(t.sonrakiAdim)}${t.hatirlat ? ' · ' + esc(String(t.hatirlat).slice(0, 10)) : ''}</p>` : ''}</div>`).join('') : '<p class="not">Henüz not yok.</p>'}</section>`;
}
function vKisiYeni() {
  return `<div class="kgeri"><button class="link" data-kkapat="1">‹ Kişiler</button></div>
  <form id="kYeniForm" class="kart form"><h2>Yeni kişi</h2>
    <div class="kcip" id="kTip">${['Alıcı adayı', 'Kiracı adayı', 'Mülk sahibi'].map((c, i) => `<button type="button" data-ktip="${c}" aria-pressed="${i === 0}">${c}</button>`).join('')}</div>
    <label>Ad soyad<input id="kAd" data-ses required autocomplete="off"></label>
    <label>Telefon<input id="kTel" type="tel" inputmode="tel" required placeholder="0 ( 5xx ) xxx xx xx"></label>
    <label>Bölge <span class="ipucu">isteğe bağlı</span><input id="kBolge" data-ses placeholder="Fikirtepe, Kadıköy"></label>
    <label>Not<textarea id="kNot" rows="3" placeholder="Örn: 3+1 arıyor, otopark şart, bütçesi 9M"></textarea></label>
    <button class="ana" type="submit">Kişiyi ekle</button><p class="not">Kayıt Müşteri Takip'e yazılır, yeni müşteri puanınız oradaki kuralla verilir.</p><p id="kMesaj" class="mesaj" role="status"></p>
  </form>`;
}

/* olaylar */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  const sec = (grup, el) => { grup.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === el ? 'true' : 'false')); };
  if (d.kseg !== undefined) { K.seg = d.kseg; K.ara = ''; K.acik = null; K.yeni = false; S.sekme = 'kisi'; kisiYukle(); ciz(); window.scrollTo(0, 0); }
  else if (d.kisi) { K.acik = d.kisi; K.yeni = false; K.notKat = null; S.sekme = 'kisi'; ciz(); window.scrollTo(0, 0); }
  else if (d.kkapat) { K.acik = null; K.yeni = false; K.notKat = null; ciz(); window.scrollTo(0, 0); }
  else if (d.kyeni) { if (S.goz) return; K.yeni = true; ciz(); window.scrollTo(0, 0); }
  else if (d.kyenile) { K.hata = ''; K.liste = null; kisiYukle(true); ciz(); }
  else if (d.kkat !== undefined) sec(b.parentNode, b);
  else if (d.ktip !== undefined) sec(b.parentNode, b);
  else if (d.kgun !== undefined) sec(b.parentNode, b);
  else if (d.ksonraki) { const t = $('#kSonraki'); if (t) { t.value = d.ksonraki; t.focus(); } }
  else if (d.ksicak !== undefined && K.acik) {
    const m = (K.liste || []).find(x => x.id === K.acik); if (!m) return;
    m.sicaklikElle = d.ksicak; m.sicaklik = d.ksicak || m.sicaklikOto; ciz();
    mtApi('sicaklik', { id: m.id, deger: d.ksicak }).catch(() => {});
  }
});
document.addEventListener('input', e => { if (e.target.id === 'kAra') { K.ara = e.target.value; const pos = e.target.selectionStart; ciz(); const i = $('#kAra'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} } } });
document.addEventListener('submit', async e => {
  const f = e.target; if (f.id !== 'kNotForm' && f.id !== 'kYeniForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const btn = f.querySelector('button[type=submit]'), msj = $('#kMesaj');
  const yaz = (m, iyi) => { if (msj) { msj.textContent = m; msj.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  const secili = id => { const x = $(id + ' button[aria-pressed=true]'); return x ? x.dataset : {}; };
  btn.disabled = true;
  try {
    if (f.id === 'kNotForm') {
      const detay = $('#kDetay').value.trim(); if (!detay) { yaz('Kısa bir not gerekli, yazabilir ya da söyleyebilirsiniz.'); btn.disabled = false; return; }
      const g = secili('#kGun').kgun; let hatirlat = '';
      if (g) { const t = new Date(Date.parse(bugunYmd() + 'T10:00:00Z') + (+g) * 864e5); hatirlat = t.toISOString().slice(0, 10) + ' 10:00'; }
      const mAd = ((K.liste || []).find(x => x.id === K.acik) || {}).ad || 'Müşteri';
      const r = await kyDene('mt', 'not', { id: K.acik, kategori: secili('#kKat').kkat || 'Diğer', detay, sonraki: $('#kSonraki').value.trim(), hatirlat }, 'Not: ' + mAd);
      if (!r.ok) { yaz(r.hata || 'Kaydedilemedi.'); btn.disabled = false; return; }
      const m = (K.liste || []).find(x => x.id === K.acik), simdiYaz = yerel(simdi()).toISOString().slice(0, 16).replace('T', ' ');
      K.notKat = null;
      if (m) { m.takipler = [{ kategori: secili('#kKat').kkat, detay, sonrakiAdim: $('#kSonraki').value.trim(), tarih: simdiYaz, hatirlat }, ...(m.takipler || [])]; m.sonTemas = simdiYaz; m.takipSayisi = (m.takipSayisi || 0) + 1; if (hatirlat) m.takip = hatirlat.slice(0, 10); if (m.durum === 'Yeni') m.durum = 'Takipte'; m.sicaklikOto = 'sicak'; if (!m.sicaklikElle) m.sicaklik = 'sicak'; }
      try { localStorage.setItem(KV, JSON.stringify({ id: CO().id, t: Date.now(), v: K.liste })); } catch (x) {}
      S.kayitlar.push({ id: r.id, k: CO().id, t: 'musteri', ts: simdi() });   // kota halkası anında dolsun (sunucu da yazar)
      ciz(); window.scrollTo(0, 0);
      const m2 = $('#kMesaj'); if (m2 && r.kuyruk) { m2.textContent = 'İnternet yok: not telefonda saklandı, bağlantı gelince gönderilecek.'; m2.className = 'mesaj iyi'; } else if (m2) { m2.textContent = 'Not kaydedildi' + (r.puan ? ', +' + r.puan + ' puan.' : '.') + (r.puanNeden ? ' ' + r.puanNeden : ''); m2.className = 'mesaj iyi'; }
    } else {
      { const h = typeof kfTelHata === 'function' && $('#kTel').value.trim() ? kfTelHata($('#kTel').value.trim(), $('#kAd').value.trim()) : ''; if (h) { yaz('Telefon: ' + h + '.'); btn.disabled = false; return; } }   // ortak kimlik filtresi (16.12)
      const r = await kyDene('mt', 'yeni', { tip: secili('#kTip').ktip, ad: $('#kAd').value.trim(), tel: $('#kTel').value.trim(), bolge: $('#kBolge').value.trim(), notlar: $('#kNot').value.trim() }, 'Yeni kişi: ' + $('#kAd').value.trim());
      if (!r.ok) { yaz(r.hata || 'Kaydedilemedi.'); btn.disabled = false; return; }
      if (r.kuyruk) { K.yeni = false; K.acik = null; ciz(); window.scrollTo(0, 0); return; }
      K.yeni = false; K.acik = r.id; await kisiYukle(true); if (!(K.liste || []).some(x => x.id === r.id)) K.acik = null; ciz(); window.scrollTo(0, 0);
    }
  } catch (x) { yaz('Bağlantı hatası, tekrar deneyebilirsiniz.'); btn.disabled = false; }
}, true);
