/* Doğuş Cep · Takvimim, "Söyle, takvime yazsın" (Ajanda özelliği, Umut 13.12).
   Danışman cümleyi söyler ya da yazar: "Yarın 14:00 Fikirtepe'de Ahmet Bey'e yer göstereceğim".
   Tarih/saat/başlık telefonda ayrıştırılır, danışman kontrol eder, Danışman Takip "CepTakvim"e yazılır. */
const TK_API = 'https://script.google.com/macros/s/AKfycbylNnt48KJxD-HBqoopEfYZjv4A06hKo3RjUclILLh9g8bDIno73dDti_PUFECC4F0utg/exec';
const TV = 'cep_takvim_v1';
const TK = { liste: null, yukleniyor: false, hata: '', form: false, cozum: null, t: 0, son: null };
const TK_TUR = { gosterim: 'Gösterim', toplanti: 'Toplantı', arama: 'Arama', gorusme: 'Görüşme', hatirlatma: 'Hatırlatma', diger: 'Randevu' };
const TK_AY = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
const TK_GUN = [['cumartesi', 6], ['pazartesi', 1], ['salı', 2], ['çarşamba', 3], ['perşembe', 4], ['cuma', 5], ['pazar', 0]];
const TK_SAYI = [['on bir', 11], ['on iki', 12], ['on', 10], ['dokuz', 9], ['sekiz', 8], ['yedi', 7], ['altı', 6], ['beş', 5], ['dört', 4], ['üç', 3], ['iki', 2], ['bir', 1]];

async function tkApi(action, veri) {
  const r = await fetch(TK_API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action, token: CO().token, ...(veri || {}) }) });
  return r.json();
}
/* Takvimde işaretle/sil: ağ yoksa sıraya girer. Henüz gönderilmemiş (sıradaki) randevu sıradan güncellenir. */
function tkKyYaz(v, r) {
  if (String(r.id).startsWith('ky_')) {
    const L = kyOku(), x = L.find(y => y.api === 'tk' && y.veri.islem === 'ekle' && y.veri.baslik === r.baslik && y.veri.tarih === r.tarih && y.veri.saat === r.saat);
    if (x) { if (v.islem === 'sil') L.splice(L.indexOf(x), 1); else x.veri.bitti = v.deger; kyYaz(L); }
    return;
  }
  kyDene('tk', 'cepTakvimYaz', v, (v.islem === 'sil' ? 'Takvimden sil: ' : 'Takvim: ') + r.baslik).catch(() => {});
}
function tkOnbellek() { try { const c = JSON.parse(localStorage.getItem(TV)); if (c && CO() && c.id === CO().id && Date.now() - c.t < 3 * 864e5) { TK.liste = c.v; TK.t = c.t; } } catch (e) {} }
function tkSakla() { try { localStorage.setItem(TV, JSON.stringify({ id: CO().id, t: TK.t, v: TK.liste })); } catch (e) {} }
async function tkYukle(zorla) {
  if (!CO() || CO().isAdmin || TK.yukleniyor) return;
  if (!zorla && TK.liste && Date.now() - TK.t < 60000) return;
  TK.yukleniyor = true;
  try { const r = await tkApi('cepTakvim'); if (r && r.success) { TK.liste = r.randevular || []; TK.t = Date.now(); TK.hata = ''; tkSakla(); } else TK.hata = (r && r.error) || 'Takvim alınamadı.'; }
  catch (e) { TK.hata = 'Takvim alınamadı.'; }
  TK.yukleniyor = false;
  if (S.sekme === 'bugun' || S.sekme === 'takvimim') ciz();
}

/* ---- cümle ayrıştırma (Ajanda cozumle'nin sadeleştirilmiş hali) ---- */
const tkP2 = n => (n < 10 ? '0' : '') + n;
const tkYmd = d => d.getUTCFullYear() + '-' + tkP2(d.getUTCMonth() + 1) + '-' + tkP2(d.getUTCDate());
const tkBugun = () => new Date(Date.parse(bugunYmd() + 'T00:00:00Z'));
const tkArti = n => { const d = tkBugun(); d.setUTCDate(d.getUTCDate() + n); return tkYmd(d); };
const tkKel = (kok, ek) => new RegExp('(^|[^a-z0-9çğıöşü])' + kok + (ek || '') + '(?![a-zçğıöşü])', 'i');
function tkCoz(metin) {
  const t = String(metin || '').toLocaleLowerCase('tr').replace(/[’`]/g, "'");
  let tarih = null, sn = null, dk = 0; const sil = [];
  if (/bugün/.test(t)) { tarih = tkArti(0); sil.push(/bugün/gi); }
  else if (/öbür gün|ertesi gün/.test(t)) { tarih = tkArti(2); sil.push(/öbür gün|ertesi gün/gi); }
  else if (/yarın/.test(t)) { tarih = tkArti(1); sil.push(/yarın\w*/gi); }
  if (!tarih) { const m = t.match(/(\d{1,2})\s+(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)\w*/); if (m) { const b = tkBugun(); let d = new Date(Date.UTC(b.getUTCFullYear(), TK_AY.indexOf(m[2]), +m[1])); if (tkYmd(d) < tkYmd(b)) d = new Date(Date.UTC(b.getUTCFullYear() + 1, TK_AY.indexOf(m[2]), +m[1])); tarih = tkYmd(d); sil.push(new RegExp(m[0], 'gi')); } }
  if (!tarih) { const m = t.match(/ay(ın|in)\s+(\d{1,2})('?[a-zçğıöşü]*)?/); if (m) { const b = tkBugun(); let d = new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), +m[2])); if (tkYmd(d) < tkYmd(b)) d = new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth() + 1, +m[2])); tarih = tkYmd(d); sil.push(new RegExp(m[0], 'gi')); } }
  if (!tarih) for (const [ad, g] of TK_GUN) {
    if (tkKel(ad, '\\w*').test(t)) { let f = (g - tkBugun().getUTCDay() + 7) % 7; if (f === 0) f = 7; if (/haftaya|gelecek hafta|önümüzdeki hafta/.test(t) && f < 3) f += 7; tarih = tkArti(f); sil.push(new RegExp('(haftaya |gelecek hafta |önümüzdeki hafta )?' + ad + '\\w*', 'gi')); break; }
  }
  if (!tarih) {
    // 15/12, 15.12.2026 ya da "15.12" (yanında ayrıca saat varsa) tarih sayılır; tek başına "14.30" saattir
    const m = t.match(/\b(\d{1,2})([./])(\d{1,2})(?:[./](\d{2,4}))?\b/);
    if (m && +m[1] >= 1 && +m[1] <= 31 && +m[3] >= 1 && +m[3] <= 12 && (m[2] === '/' || m[4] || /\d:\d{2}|saat|'(de|da|te|ta)\b/.test(t.replace(m[0], '')))) {
      const b = tkBugun(); let d = new Date(Date.UTC(m[4] ? (m[4].length === 2 ? 2000 + +m[4] : +m[4]) : b.getUTCFullYear(), +m[3] - 1, +m[1]));
      if (!m[4] && tkYmd(d) < tkYmd(b)) d.setUTCFullYear(d.getUTCFullYear() + 1);
      tarih = tkYmd(d); sil.push(new RegExp(m[0].replace(/[./]/g, '\\$&'), 'g'));
    }
  }
  let tt = t; for (const r of sil) tt = tt.replace(new RegExp(r.source, 'gi'), ' ');
  const ms = tt.match(/\b(\d{1,2})[:.](\d{2})\b/);
  if (ms && +ms[1] < 24 && +ms[2] < 60) { sn = +ms[1]; dk = +ms[2]; sil.push(new RegExp(ms[0].replace('.', '\\.') + "(\\s?'?(de|da|te|ta)(?![a-zçğıöşü]))?", 'g')); }
  if (sn === null) { const m = tt.match(/saat\s+(\d{1,2})('?(de|da|te|ta)(?![a-zçğıöşü]))?/) || tt.match(/\b(\d{1,2})'?(de|da|te|ta)\b/); if (m && +m[1] < 24) { sn = +m[1]; sil.push(new RegExp(m[0], 'gi')); } }
  if (sn === null) for (const [kw, n] of TK_SAYI) { if (tkKel(kw, "'?(de|da|te|ta)").test(t) || new RegExp('saat\\s+' + kw + '(?![a-zçğıöşü])').test(t) || new RegExp('(^|\\s)' + kw + '\\s+buçuk').test(t)) { sn = n; sil.push(new RegExp('(saat\\s+)?' + kw + "('?(de|da|te|ta))?(?![a-zçğıöşü])", 'gi')); break; } }
  if (sn !== null && /buçuk/.test(t)) { dk = 30; sil.push(/buçuk\w*/gi); }
  const sabah = /sabah/.test(t), ogle = /öğlen|öğle\b/.test(t), ikindi = /öğleden sonra|akşamüstü|ikindi/.test(t), aksam = /akşam|gece/.test(t);
  if (sn === null) { if (sabah) sn = 9; else if (ikindi) sn = 15; else if (ogle) sn = 12; else if (aksam) sn = 19; }
  else if ((ikindi || aksam) && sn < 12) sn += 12; else if (!sabah && !ogle && sn >= 1 && sn <= 7) sn += 12;
  sil.push(/öğleden sonra|akşamüstü|sabah\w*|öğlen\w*|akşam\w*|gece\w*|ikindi\w*|\bsaat\b/gi);
  let tur = 'diger';
  if (/göster|gezdir|yer gös/.test(t)) tur = 'gosterim';
  else if (/toplant|kapanış|tapu|sözleşme|imza|ekspertiz/.test(t)) tur = 'toplanti';
  else if (/(^|\s)ara(\s|$|ya|ma)|telefon|geri dön/.test(t)) tur = 'arama';
  else if (/hatırlat|unutma/.test(t)) tur = 'hatirlatma';
  else if (/görüş|buluş|randevu|sunum/.test(t)) tur = 'gorusme';
  let baslik = String(metin || '');
  for (const r of sil) { try { baslik = baslik.replace(new RegExp(r.source, 'gi'), ' '); } catch (e) {} }
  baslik = baslik.replace(/\b(takvime|takvimime|yaz|ekle|kaydet|hatırlat|bana|lütfen)\b/gi, ' ').replace(/\s+([,.;:!?])/g, '$1').replace(/^[\s,.;:]+|[\s,.;:]+$/g, '').replace(/\s+/g, ' ').trim();
  if (baslik) baslik = baslik.charAt(0).toLocaleUpperCase('tr') + baslik.slice(1);
  return { tarih: tarih || tkArti(0), tarihVar: !!tarih, saat: sn === null ? '' : tkP2(sn % 24) + ':' + tkP2(dk), tur, baslik: baslik || TK_TUR[tur] };
}

/* Söylenen cümlede Kişiler'deki bir müşterinin adı geçiyorsa randevu ona bağlanır */
function tkKisiBul(metin) {
  const L = (typeof K !== 'undefined' && K.liste) || []; if (!L.length) return null;
  const t = ' ' + String(metin || '').toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9 ]+/g, ' ') + ' ';
  const tam = L.filter(m => { const a = String(m.ad || '').toLocaleLowerCase('tr').trim(); return a.length > 3 && t.includes(' ' + a.split(/\s+/).join(' ')); });
  if (tam.length === 1) return tam[0];
  const ilk = L.filter(m => { const a = String(m.ad || '').toLocaleLowerCase('tr').trim().split(/\s+/)[0]; return a && a.length > 2 && new RegExp('(^|\\s)' + a + "('?[a-zçğıöşü]*)?\\s").test(t); });
  return ilk.length === 1 ? ilk[0] : null;
}
const tkSimdiHm = () => yerel(simdi()).toISOString().slice(11, 16);
const tkGecti = r => r.tarih < bugunYmd() || (r.tarih === bugunYmd() && r.saat && r.saat < tkSimdiHm());

/* ---- görünüm ---- */
const tkGunAdi = ymd => { const f = -gunFark(ymd); if (f === 0) return 'Bugün'; if (f === 1) return 'Yarın'; const d = new Date(ymd + 'T00:00:00Z'); return `${d.getUTCDate()} ${TK_AY[d.getUTCMonth()].charAt(0).toLocaleUpperCase('tr') + TK_AY[d.getUTCMonth()].slice(1, 3)} ${['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'][d.getUTCDay()]}`; };
function tkSatir(r) {
  return `<div class="tksatir${r.bitti ? ' bitti' : ''}"><button class="tkkutu" data-tkbitti="${esc(r.id)}" aria-pressed="${r.bitti}" aria-label="Yapıldı"></button><span class="tksaat">${esc(r.saat || 'gün içi')}</span><span class="f"><b>${esc(r.baslik)}</b><small>${esc(TK_TUR[r.tur] || '')}${r.kisiAd ? ' · ' + esc(r.kisiAd) : ''}${r.adres ? ' · 📍 ' + esc(typeof pfKisaAdres === 'function' ? pfKisaAdres(r.adres) : r.adres) : ''}</small></span>${r.kisiId && !r.bitti && tkGecti(r) ? `<button class="tknot" data-tknot="${esc(r.id)}">Nasıl geçti?</button>` : r.kisiId ? `<button class="tkkisi" data-kisi="${esc(r.kisiId)}" aria-label="${esc(r.kisiAd)}">›</button>` : ''}</div>`;
}
function tkSoyleBtn() { return `<button class="tksoyle" data-tksoyle="1"><span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span><b>Söyle, takvime yazsın</b><small>"Yarın 14:00 Fikirtepe'de yer gösterme"</small></button>`; }
function bugunTakvimKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  if (!TK.liste) tkYukle();
  const bugun = bugunYmd(), yarin = tkArti(1);
  const L = (TK.liste || []).filter(r => r.tarih === bugun || r.tarih === yarin);
  const b = L.filter(r => r.tarih === bugun), y = L.filter(r => r.tarih === yarin);
  const nasil = (TK.liste || []).filter(r => r.tarih < bugun && r.kisiId && !r.bitti);
  return `<section class="kart"><div class="sb"><h2>Takvimim</h2><button class="link" data-git="takvimim">Tümü</button></div>
    ${TK.form ? tkForm() : tkSoyleBtn()}
    ${nasil.length ? `<h3 class="tkgun">Nasıl geçti? Not düş</h3>${nasil.map(tkSatir).join('')}` : ''}
    ${b.length ? `<h3 class="tkgun">Bugün</h3>${tkRota(bugun)}${b.map(tkSatir).join('')}` : ''}${y.length ? `<h3 class="tkgun">Yarın</h3>${y.map(tkSatir).join('')}` : ''}
    ${!L.length && !nasil.length && TK.liste && !TK.form ? '<p class="not">Bugün ve yarın için randevun yok.</p>' : ''}
  </section>`;
}
function tkForm() {
  const c = TK.cozum || tkCoz('');
  return `<form id="tkForm" class="form tkform"><label>Ne, ne zaman?<textarea id="tkMetin" rows="2" placeholder="Örn: Yarın saat 2'de Fikirtepe'de Ahmet Bey'e yer göstereceğim">${esc(TK.metin || '')}</textarea></label>
    <div class="tkonizle"><label>Tarih<input id="tkTarih" type="date" value="${c.tarih}"></label><label>Saat<input id="tkSaat" type="time" value="${c.saat}"></label></div>
    <label>Başlık<input id="tkBaslik" value="${esc(c.baslik)}" placeholder="Ne yapılacak?"></label>
    <label>Adres <span class="ipucu">gösterimse yaz, rota çıkar</span><input id="tkAdres" list="tkAdresL" autocomplete="off" value="${esc(TK.adres || '')}" placeholder="Portföy seç ya da adres yaz"></label><datalist id="tkAdresL">${tkAdresOneri()}</datalist>
    <div id="tkKisi">${tkKisiCip()}</div>
    <div class="kcip" id="tkTur">${Object.entries(TK_TUR).map(([id, ad]) => `<button type="button" data-tktur="${id}" aria-pressed="${c.tur === id}">${ad}</button>`).join('')}</div>
    <div class="ikili-b"><button class="ana ikincil" type="button" data-tkiptal="1">Vazgeç</button><button class="ana" type="submit">Takvime yaz</button></div>
    <p id="tkMesaj" class="mesaj" role="status"></p></form>`;
}
/* Gösterim rotası (Umut 13.12): adres önerisi = kendi + ofis portföyleri */
function tkAdresOneri() {
  if (typeof PF === 'undefined') return '';
  const A = [...(PF.liste || []).map(p => p.adres), ...(PF.ofis || []).map(p => p.adres)].filter(Boolean);
  return [...new Set(A)].slice(0, 80).map(a => `<option value="${esc(a)}"></option>`).join('');
}
const tkHarita = a => /istanbul|İstanbul/i.test(a) ? a : a + ', İstanbul';
function tkRota(gun) {
  const L = (TK.liste || []).filter(r => r.tarih === gun && !r.bitti && r.adres && !(gun === bugunYmd() && r.saat && r.saat < tkSimdiHm()));
  if (!L.length) return '';
  const D = L.map(r => tkHarita(r.adres)), son = D[D.length - 1], ara = D.slice(0, -1);
  const url = 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + encodeURIComponent(son) + (ara.length ? '&waypoints=' + encodeURIComponent(ara.join('|')) : '');
  return `<a class="tkrota" href="${url}" target="_blank" rel="noopener"><span>🗺️</span><span class="f"><b>${gun === bugunYmd() ? 'Bugünün' : tkGunAdi(gun) + ' günü'} rotası</b><small>${L.length} durak · ${L.map(r => esc((r.saat ? r.saat + ' ' : '') + String(r.adres).split(/\s+/).slice(0, 2).join(' '))).join(' → ')}</small></span><span>›</span></a>`;
}
function tkKisiCip() {
  const m = TK.kisi; if (!m) return '';
  return `<div class="tkkisicip"><span>👤 ${esc(m.ad)}</span><small>Kişiler'deki müşterine bağlandı</small><button type="button" data-tkkisisil="1" aria-label="Bağlama">✕</button></div>`;
}
function tkGcal(r) {
  const t = r.tarih.replace(/-/g, ''), s = r.saat ? r.saat.replace(':', '') + '00' : '';
  let son = '';
  if (s) { const [h, m] = r.saat.split(':').map(Number), e = h * 60 + m + 60; son = t + 'T' + tkP2(Math.floor(e / 60) % 24) + tkP2(e % 60) + '00'; }
  const d = s ? `${t}T${s}/${son}` : `${t}/${tkYmd(new Date(Date.parse(r.tarih + 'T00:00:00Z') + 864e5)).replace(/-/g, '')}`;
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(r.baslik) + '&dates=' + d + '&ctz=Europe/Istanbul';
}
function vTakvimim() {
  if (S.goz) return `<header class="ust"><div><div class="alt">Kişisel takvim gizli</div><h1>Takvimim</h1></div></header><section class="kart"><p class="not">Danışman gözüyle bakarken kişisel takvim gösterilmez.</p></section>`;
  if (!TK.liste) tkYukle();
  const bugun = bugunYmd(), L = (TK.liste || []).filter(r => r.tarih >= bugun || !r.bitti), gun = {};
  L.forEach(r => (gun[r.tarih] = gun[r.tarih] || []).push(r));
  return `<header class="ust"><div><div class="alt">Randevuların ve hatırlatmaların</div><h1>Takvimim</h1></div></header>
  <section class="kart">${TK.form ? tkForm() : tkSoyleBtn()}${TK.son ? `<p class="mesaj iyi tkson">✓ Takvime yazıldı. <a href="${tkGcal(TK.son)}" target="_blank" rel="noopener">Telefon takvimine de ekle ›</a></p>` : ''}</section>
  ${TK.hata && !TK.liste ? `<section class="kart"><p class="mesaj hata">${esc(TK.hata)}</p></section>` : !TK.liste ? '<section class="kart"><div class="iskelet"><i></i><i></i></div></section>' : Object.keys(gun).length ? Object.keys(gun).sort().map(g => `<section class="kart"><h2 class="${g < bugun ? 'tkgecti' : ''}">${tkGunAdi(g)}${g < bugun ? ' · geçti' : ''}</h2>${g >= bugun ? tkRota(g) : ''}${gun[g].map(r => tkSatir(r) + `<div class="tkalt"><a class="link" href="${tkGcal(r)}" target="_blank" rel="noopener">Telefon takvimine ekle</a><button class="link kirmizi" data-tksil="${esc(r.id)}">Sil</button></div>`).join('')}</section>`).join('') : '<section class="kart"><p class="not">Takvimin boş. Yukarıdaki düğmeye dokunup söyle: "Cuma 11\'de tapu" gibi.</p></section>'}
  <p class="not pfbilgi">Ofisin ortak takvimi (nöbet, toplantı, oda) Uygulamalar › Ofis Takvimi'nde.</p>`;
}
function tkFormAc(dinle) {
  TK.form = true; TK.metin = ''; TK.adres = ''; TK.cozum = tkCoz(''); if (typeof pfYukle === 'function' && typeof PF !== 'undefined' && !PF.liste) pfYukle(); TK.son = null; TK.kisi = null; TK.kisiSil = false; if (typeof kisiYukle === 'function') kisiYukle(); ciz();
  if (dinle) setTimeout(() => { const m = document.querySelector('#tkForm .ses-mik'); if (m) m.click(); else { const t = $('#tkMetin'); if (t) t.focus(); } }, 60);
}

/* olaylar */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tksoyle) { if (S.goz) return; tkFormAc(true); }
  else if (d.tkiptal) { TK.form = false; ciz(); }
  else if (d.tkkisisil) { TK.kisi = null; TK.kisiSil = true; const k = $('#tkKisi'); if (k) k.innerHTML = ''; }
  else if (d.tknot) {
    const r = (TK.liste || []).find(x => x.id === d.tknot); if (!r || S.goz) return;
    r.bitti = true; tkSakla(); tkKyYaz({ islem: 'bitti', id: r.id, deger: true }, r);
    K.acik = r.kisiId; K.yeni = false; K.notKat = r.tur === 'gosterim' ? 'Gezdirdim' : r.tur === 'arama' ? 'Aradım' : 'Randevu'; S.sekme = 'kisi'; ciz(); window.scrollTo(0, 0);
    setTimeout(() => { const f = $('#kNotForm'); if (f) f.scrollIntoView({ block: 'start' }); const t = $('#kDetay'); if (t) t.focus(); }, 80);
  }
  else if (d.tktur) { b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); if (TK.cozum) TK.cozum.tur = d.tktur; }
  else if (d.tkbitti) {
    const r = (TK.liste || []).find(x => x.id === d.tkbitti); if (!r || S.goz) return;
    r.bitti = !r.bitti; tkSakla(); ciz(); tkKyYaz({ islem: 'bitti', id: r.id, deger: r.bitti }, r);
  }
  else if (d.tksil) {
    const r = (TK.liste || []).find(x => x.id === d.tksil); if (!r || S.goz) return;
    TK.liste = TK.liste.filter(x => x !== r); tkSakla(); ciz(); tkKyYaz({ islem: 'sil', id: r.id }, r);
  }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'tkMetin') return;
  TK.metin = e.target.value; const c = tkCoz(TK.metin), eski = TK.cozum || {};
  TK.cozum = c;
  const set = (id, v) => { const x = $(id); if (x && document.activeElement !== x) x.value = v; };
  set('#tkTarih', c.tarih); set('#tkSaat', c.saat); set('#tkBaslik', c.baslik);
  if (!TK.kisiSil) { const m = tkKisiBul(TK.metin); if ((m && m.id) !== (TK.kisi && TK.kisi.id)) { TK.kisi = m; const k = $('#tkKisi'); if (k) k.innerHTML = tkKisiCip(); } }
  if (c.tur !== eski.tur) { const g = $('#tkTur'); if (g) g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.tktur === c.tur ? 'true' : 'false')); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'tkForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const msj = $('#tkMesaj'), btn = e.target.querySelector('button[type=submit]');
  const r = { tarih: $('#tkTarih').value, saat: $('#tkSaat').value, baslik: $('#tkBaslik').value.trim(), tur: (($('#tkTur button[aria-pressed=true]') || {}).dataset || {}).tktur || 'diger', not: (TK.metin || '').trim(), kisiId: TK.kisi ? TK.kisi.id : '', kisiAd: TK.kisi ? TK.kisi.ad : '', adres: (($('#tkAdres') || {}).value || '').trim() };
  if (!r.tarih || !r.baslik) { msj.textContent = 'Tarih ve başlık gerekli.'; msj.className = 'mesaj hata'; return; }
  btn.disabled = true; btn.textContent = 'Yazılıyor…';
  try {
    const x = await kyDene('tk', 'cepTakvimYaz', { islem: 'ekle', ...r }, 'Takvim: ' + r.baslik);
    if (x.kuyruk) x.id = 'ky_' + Date.now();
    if (!x.success) throw new Error(x.error || '');
    r.id = x.id; r.bitti = false; TK.liste = [...(TK.liste || []), r].sort((a, b) => (a.tarih + (a.saat || '99')) < (b.tarih + (b.saat || '99')) ? -1 : 1);
    TK.t = Date.now(); tkSakla(); TK.form = false; TK.son = r; TK.metin = ''; TK.adres = '';
    if (S.sekme !== 'takvimim') S.sekme = 'takvimim';
    ciz(); window.scrollTo(0, 0);
  } catch (z) { msj.textContent = z.message || 'Kaydedilemedi, tekrar dene.'; msj.className = 'mesaj hata'; btn.disabled = false; btn.textContent = 'Takvime yaz'; }
}, true);
document.addEventListener('input', e => { if (e.target.id === 'tkAdres') TK.adres = e.target.value; });
