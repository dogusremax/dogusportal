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
function tkOnbellek() { try { const c = JSON.parse(localStorage.getItem(TV)); if (c && CO() && c.id === CO().id && Date.now() - c.t < 14 * 864e5) { TK.liste = c.v; TK.t = c.t; } } catch (e) {} }
/* Giriş/açılış cevabındaki randevular (cepVeri takvim): Takvimim ayrı isteği beklemez. Eldeki liste varsa ona dokunulmaz. */
function tkVeriden(L) { if (!Array.isArray(L) || TK.liste || !CO() || CO().isAdmin) return; TK.liste = L; TK.t = Date.now(); TK.hata = ''; tkSakla(); }
function tkSakla() { try { localStorage.setItem(TV, JSON.stringify({ id: CO().id, t: TK.t, v: TK.liste })); } catch (e) {} }
async function tkYukle(zorla) {
  if (!CO() || CO().isAdmin || TK.yukleniyor) return;
  if (!zorla && TK.liste && Date.now() - TK.t < 60000) return;
  if (!zorla && TK.hataT && Date.now() - TK.hataT < 30000) return;   // sunucu/internet hatasında 30 sn bekle: ekran yeniden çiz-yükle döngüsüne girmesin
  TK.yukleniyor = true; TK.hataT = 0;
  try { const r = await tkApi('cepTakvim'); if (r && r.success) { TK.liste = r.randevular || []; TK.t = Date.now(); TK.hata = ''; tkSakla(); } else TK.hata = (r && r.error) || 'Takvim alınamadı.'; }
  catch (e) { TK.hata = 'Takvim alınamadı.'; }
  TK.yukleniyor = false; if (TK.hata) TK.hataT = Date.now();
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
    ${TK.form && S.sekme === "takvimim" ? tkForm() : ""}
    ${nasil.length ? `<h3 class="tkgun">Nasıl geçti? Not düş</h3>${nasil.map(tkSatir).join('')}` : ''}
    ${b.length ? `<h3 class="tkgun">Bugün</h3>${tkRota(bugun)}${b.map(tkSatir).join('')}` : ''}${y.length ? `<h3 class="tkgun">Yarın</h3>${y.map(tkSatir).join('')}` : ''}
    ${!L.length && !nasil.length && TK.liste && !TK.form ? '<p class="not">Bugün ve yarın için randevunuz yok.</p>' : ''}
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
  return `<div class="tkkisicip"><span>👤 ${esc(m.ad)}</span><small>Kişiler'deki müşterinize bağlandı</small><button type="button" data-tkkisisil="1" aria-label="Bağlama">✕</button></div>`;
}
function tkGcal(r) {
  const t = r.tarih.replace(/-/g, ''), s = r.saat ? r.saat.replace(':', '') + '00' : '';
  let son = '';
  if (s) { const [h, m] = r.saat.split(':').map(Number), e = h * 60 + m + 60; son = t + 'T' + tkP2(Math.floor(e / 60) % 24) + tkP2(e % 60) + '00'; }
  const d = s ? `${t}T${s}/${son}` : `${t}/${tkYmd(new Date(Date.parse(r.tarih + 'T00:00:00Z') + 864e5)).replace(/-/g, '')}`;
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(r.baslik) + '&dates=' + d + '&ctz=Europe/Istanbul';
}
/* ---- Google Takvim görünümü (Umut 15.12: "takvimim Google takvim gibi tasarım olmalı") ----
   Gün / Hafta / Ay / Plan. Telefonda gün, bilgisayarda hafta açılır. Saatli randevu 1 saatlik blok, saatsiz olan "tüm gün" satırında. */
/* ---- Ofis takvimi Takvimim'de (Umut 15.12): her günün nöbetçisi kutunun sol üstünde küçük etiket, kendi nöbeti kırmızı;
   ofis toplantısı ve ekibin doğum günleri (kişinin kendi doğum günü hariç, 🎁) gün kutusunda kibar etiket.
   Nöbet önce portalın hızlı dosyasından (assets/takvim-genel.json) anında, sonra Ofis Takvimi'nden Cep oturumuyla gelir. */
const TK_OFIS_API = 'https://script.google.com/macros/s/AKfycbwqxxXftJ_b1TrF_GFYfus6dtBe6lp4gDWTZVl9QuXAjYxjHfSvl2Ni_X3mJKm6zAss_w/exec';
const TOV = 'cep_ofis_v1';
const TO = { g: null, t: 0, tam: false, yuk: false };
const toAnah = a => { const p = String(a || '').trim().toLocaleLowerCase('tr').split(/\s+/); return p[0] + '|' + p[p.length - 1]; };
const toBen = a => !!(a && CO() && CO().name && toAnah(a) === toAnah(CO().name));
const toIlk = a => String(a || '').trim().split(/\s+/)[0];
function toKur(olaylar, ekip) {
  const g = {}, gun = y => (g[y] = g[y] || { nb: '', tp: [], dg: [] });
  const ek = (ekip || []).map(toAnah);
  (olaylar || []).forEach(o => {
    if (!o || !o.tarih) return;
    if (o.tur === 'nobet') { if (o.nobetci) gun(o.tarih).nb = o.nobetci; }   // 'Ofis' günleri de görünür
    else if (o.tur === 'toplanti') { if (!(o.kisiler || []).length || o.kisiler.some(toBen)) gun(o.tarih).tp.push({ baslik: String(o.baslik || 'Toplantı').replace(/^[^A-Za-zÇĞİÖŞÜçğıöşü0-9]+/, ''), bas: o.tumGun ? '' : (o.bas || '') }); }
    else if (o.tur === 'dogumgunu') {
      const ad = String(o.baslik || '').replace(/^[^A-Za-zÇĞİÖŞÜçğıöşü]+/, '').split(/\s+[-–—]\s+|\s+doğum günü/i)[0].trim();
      if (ad && (!ek.length || ek.includes(toAnah(ad))) && !toBen(ad) && !gun(o.tarih).dg.includes(ad)) gun(o.tarih).dg.push(ad);
    }
  });
  return g;
}
function toOnbellek() { try { const c = JSON.parse(localStorage.getItem(TOV)); if (c && CO() && c.id === CO().id && Date.now() - c.t < 7 * 864e5) { TO.g = c.g; TO.t = c.t; TO.tam = true; } } catch (e) {} }
async function toYukle() {
  if (!CO() || TO.yuk || (TO.tam && Date.now() - TO.t < 30 * 60000)) return;
  TO.yuk = true;
  const ciz2 = () => { if (S.sekme === 'takvimim') ciz(); };
  if (!TO.g) toOnbellek();
  if (!TO.g) try { const r = await fetch('/assets/takvim-genel.json?s=' + Math.floor(Date.now() / 6e5)); if (r.ok && !TO.tam) { TO.g = toKur((await r.json()).olaylar); ciz2(); } } catch (e) {}
  try {
    const b = tkEk(bugunYmd(), -45), e = tkEk(bugunYmd(), 330);
    const r = await fetch(TK_OFIS_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'takvim', islem: 'liste', cep: CO().token, bas: b, bit: e }) });
    const j = await r.json();
    if (j && j.ok) { TO.g = toKur(j.olaylar, j.ekip); TO.t = Date.now(); TO.tam = true; try { localStorage.setItem(TOV, JSON.stringify({ id: CO().id, t: TO.t, g: TO.g })); } catch (x) {} ciz2(); }
  } catch (e) {}
  TO.yuk = false;
}
/* Ofis Takvimi (takvim.html) aynı sitede: verisi açılıştan sonra arkada indirilip sayfanın kendi deposuna konur, sayfa anında dolu açılır. */
async function toSayfaHazirla() {
  const o = CO(); if (!o || !o.token) return;
  const kim = 'cep:' + o.id;
  try { const d = JSON.parse(localStorage.getItem('ot_depo') || 'null'); if (d && d.kim === kim && Date.now() - (d.t || 0) < 30 * 60000) return; } catch (e) {}
  try {
    const bas = tkEk(bugunYmd(), -110), bit = tkEk(bugunYmd(), 140);
    const j = await (await fetch(TK_OFIS_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'takvim', islem: 'liste', cep: o.token, bas, bit }) })).json();
    if (j && j.ok && j.ad && CO() && CO().id === o.id) localStorage.setItem('ot_depo', JSON.stringify({ kim, olaylar: j.olaylar, kapsam: [bas, bit], broker: !!j.broker, ad: j.ad, t: Date.now() }));
  } catch (e) {}
}
const toGun = y => (TO.g && TO.g[y]) || null;
/* nöbetçi etiketi (ay kutusu ve hafta başlığı): ilk ad; kendi nöbeti kırmızı "Nöbet" (bilgisayarda "Nöbet günüm") */
function toNb(y, bosYer) {
  const o = toGun(y);
  if (!o || !o.nb) return bosYer ? '<span class="tknb bos" aria-hidden="true">·</span>' : '';
  return toBen(o.nb) ? `<span class="tknb ben" title="Nöbet günüm">Nöbet<span class="g"> günüm</span></span>`
    : `<span class="tknb" title="Nöbetçi: ${esc(o.nb)}">${esc(toIlk(o.nb))}</span>`;
}
/* toplantı ve doğum günü etiketleri; etiket = 'i' (ay kutusu) ya da 'span' (tüm gün satırı) */
function toEt(y, etiket) {
  const o = toGun(y); if (!o) return [];
  if (etiket === 'span') return [...o.tp.map(t => `<span class="tkcip tko" style="--c:#0F2A5F" title="${esc(t.baslik)}">👥 ${t.bas ? esc(t.bas) + ' ' : ''}Toplantı</span>`),
    ...o.dg.map(a => `<span class="tkcip tko" style="--c:#D81B60" title="${esc(a)}: doğum günü">🎁 ${esc(toIlk(a))}</span>`)];
  // ay kutusu: telefonda yalnız simge (dar), bilgisayarda yazısıyla
  return [...o.tp.map(t => `<i class="tko" style="--c:#0F2A5F" title="${esc(t.baslik)}${t.bas ? ' · ' + esc(t.bas) : ''}">👥<span> ${t.bas ? esc(t.bas) + ' ' : ''}Toplantı</span></i>`),
    ...o.dg.map(a => `<i class="tko" style="--c:#D81B60" title="${esc(a)}: doğum günü">🎁<span> ${esc(toIlk(a))}</span></i>`)];
}
/* gün görünümünde ızgaranın üstünde: nöbetçi, toplantı, doğum günü */
function toGunSerit(y) {
  const o = toGun(y); if (!o || (!o.nb && !o.tp.length && !o.dg.length)) return '';
  const nb = o.nb ? (toBen(o.nb) ? `<span class="tknb ben">Nöbet günüm</span>` : `<span class="tknb">Nöbetçi: ${esc(o.nb)}</span>`) : '';
  return `<div class="tkofis">${nb}${o.tp.map(t => `<span class="tkcip tko" style="--c:#0F2A5F">👥 ${t.bas ? esc(t.bas) + ' ' : ''}${esc(t.baslik)}</span>`).join('')}${o.dg.map(a => `<span class="tkcip tko" style="--c:#D81B60">🎁 ${esc(a)}: doğum günü</span>`).join('')}</div>`;
}
const TK_RENK = { gosterim: '#1652D9', toplanti: '#8E24AA', arama: '#0B8043', gorusme: '#F4511E', hatirlatma: '#E4A800', diger: '#039BE5' };
const TK_GK = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const tkEk = (ymd, n) => { const d = new Date(ymd + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return tkYmd(d); };
const tkHg = ymd => (new Date(ymd + 'T00:00:00Z').getUTCDay() + 6) % 7;   // 0 = pazartesi
const tkAyAd = ymd => { const m = TK_AY[+ymd.slice(5, 7) - 1]; return m.charAt(0).toLocaleUpperCase('tr') + m.slice(1); };
const tkGenis = () => window.matchMedia && matchMedia('(min-width:1100px)').matches;
const tkDk = r => { const [h, m] = (r.saat || '0:0').split(':').map(Number); return h * 60 + m; };
function tkGunL(g) { return (TK.liste || []).filter(r => r.tarih === g).sort((a, b) => (a.saat || '') < (b.saat || '') ? -1 : 1); }
/* çakışan randevular yan yana */
function tkYerlesim(L) {
  const S2 = L.filter(r => r.saat).map(r => ({ r, b: tkDk(r), s: tkDk(r) + 60, k: 0, n: 1 }));
  let grup = [], son = -1;
  const kapat = () => { const n = Math.max(1, ...grup.map(x => x.k + 1)); grup.forEach(x => x.n = n); grup = []; };
  S2.forEach(x => { if (x.b >= son) { kapat(); son = -1; } const dolu = grup.filter(y => y.s > x.b).map(y => y.k); let k = 0; while (dolu.includes(k)) k++; x.k = k; grup.push(x); son = Math.max(son, x.s); });
  kapat(); return S2;
}
function tkSaatAralik(gunler) {
  let a = 8, z = 21;
  gunler.forEach(g => tkGunL(g).forEach(r => { if (r.saat) { const h = Math.floor(tkDk(r) / 60); a = Math.min(a, h); z = Math.max(z, h + 1); } }));
  return [Math.max(0, a), Math.min(24, z + 1)];
}
function tkBlok(x, a) {
  const r = x.r, c = TK_RENK[r.tur] || TK_RENK.diger, H = 52;
  const top = (x.b - a * 60) / 60 * H, h = Math.max(H - 4, 22), w = 100 / x.n;
  return `<button class="tkblok${r.bitti ? ' bitti' : ''}${TK.acik === r.id ? ' acik' : ''}" data-tkac="${esc(r.id)}" style="top:${top + 1}px;height:${h}px;left:calc(${x.k * w}% + 2px);width:calc(${w}% - 4px);--c:${c}"><b>${esc(r.baslik)}</b><small>${esc(r.saat)}${r.adres ? ' · ' + esc(typeof pfKisaAdres === 'function' ? pfKisaAdres(r.adres) : r.adres) : ''}</small></button>`;
}
function tkIzgara(gunler) {
  const [a, z] = tkSaatAralik(gunler), H = 52, bugun = bugunYmd(), simdiDk = tkDk({ saat: tkSimdiHm() });
  const tumGun = gunler.map(g => tkGunL(g).filter(r => !r.saat));
  const bas = gunler.length > 1 ? `<div class="tkbas" style="--n:${gunler.length}"><span></span>${gunler.map(g => `<button data-tkgun="${g}" class="${g === bugun ? 'bugun' : ''}${g === TK.gun ? ' sec' : ''}"><small>${TK_GK[tkHg(g)]}</small><b>${+g.slice(8)}</b>${toNb(g)}</button>`).join('')}</div>` : '';
  const ofis = gunler.length > 1 ? gunler.map(g => toEt(g, 'span')) : gunler.map(() => []);
  const tg = tumGun.some(l => l.length) || ofis.some(l => l.length) ? `<div class="tkbas tktum" style="--n:${gunler.length}"><span>tüm gün</span>${tumGun.map((l, i) => `<div>${ofis[i].join('')}${l.map(r => `<button class="tkcip${r.bitti ? ' bitti' : ''}" data-tkac="${esc(r.id)}" style="--c:${TK_RENK[r.tur] || TK_RENK.diger}">${esc(r.baslik)}</button>`).join('')}</div>`).join('')}</div>` : '';
  const saatler = Array.from({ length: z - a }, (_, i) => `<div class="tksa" style="top:${i * H}px"><span>${i ? tkP2(a + i) + ':00' : ''}</span></div>`).join('');
  const kol = gunler.map(g => `<div class="tkkol${g === bugun ? ' bugun' : ''}">${g === bugun && simdiDk >= a * 60 && simdiDk < z * 60 ? `<i class="tksimdi" style="top:${(simdiDk - a * 60) / 60 * H}px"></i>` : ''}${tkYerlesim(tkGunL(g)).map(x => tkBlok(x, a)).join('')}</div>`).join('');
  return `${bas}${tg}<div class="tkizgara" style="--n:${gunler.length};height:${(z - a) * H}px">${saatler}<div class="tkkollar">${kol}</div></div>`;
}
function tkAyGor() {
  const g1 = TK.gun.slice(0, 8) + '01', bas = tkEk(g1, -tkHg(g1)), bugun = bugunYmd(), ay = TK.gun.slice(5, 7);
  const hucre = Array.from({ length: 42 }, (_, i) => tkEk(bas, i));
  const satir = hucre[35].slice(5, 7) !== ay ? 35 : 42;
  return `<div class="tkay"><div class="tkayb">${TK_GK.map(g => `<span>${g}</span>`).join('')}</div><div class="tkayg">${hucre.slice(0, satir).map(g => { const L = tkGunL(g), E = toEt(g), o = toGun(g); return `<button class="tkayh${o && o.nb && toBen(o.nb) ? ' nbben' : ''}${g.slice(5, 7) !== ay ? ' dis' : ''}${g === bugun ? ' bugun' : ''}${g === TK.gun ? ' sec' : ''}" data-tkgun="${g}" data-tkgor2="gun"><span class="tkayu">${toNb(g, true)}<b>${+g.slice(8)}</b></span>${E.length ? `<span class="tkor">${E.join('')}</span>` : ''}${L.slice(0, Math.max(0, 3 - E.length)).map(r => `<i style="--c:${TK_RENK[r.tur] || TK_RENK.diger}" class="${r.bitti ? 'bitti' : ''}">${r.saat ? '<span>' + r.saat + ' </span>' : ''}${esc(r.baslik)}</i>`).join('')}${L.length > Math.max(0, 3 - E.length) ? `<em>+${L.length - Math.max(0, 3 - E.length)} daha</em>` : ''}</button>`; }).join('')}</div></div>`;
}
function tkPlanGor() {
  const bugun = bugunYmd(), L = (TK.liste || []).filter(r => r.tarih >= bugun || (!r.bitti && r.kisiId)), gun = {};
  L.forEach(r => (gun[r.tarih] = gun[r.tarih] || []).push(r));
  const G = Object.keys(gun).sort();
  return G.length ? G.map(g => `<div class="tkplan"><div class="tkplang${g === bugun ? ' bugun' : ''}"><small>${TK_GK[tkHg(g)]}</small><b>${+g.slice(8)}</b><small>${tkAyAd(g).slice(0, 3)}</small></div><div class="f">${g >= bugun ? tkRota(g) : ''}${gun[g].map(r => `<button class="tkprow${r.bitti ? ' bitti' : ''}${TK.acik === r.id ? ' acik' : ''}" data-tkac="${esc(r.id)}" style="--c:${TK_RENK[r.tur] || TK_RENK.diger}"><i></i><span class="s">${esc(r.saat || 'Tüm gün')}</span><span class="f"><b>${esc(r.baslik)}</b><small>${esc(TK_TUR[r.tur] || '')}${r.kisiAd ? ' · ' + esc(r.kisiAd) : ''}${r.adres ? ' · ' + esc(typeof pfKisaAdres === 'function' ? pfKisaAdres(r.adres) : r.adres) : ''}</small></span>${r.kisiId && !r.bitti && tkGecti(r) ? '<em>Not düş</em>' : ''}</button>`).join('')}</div></div>`).join('') : '<p class="not">Önümüzdeki günlerde randevunuz yok.</p>';
}
function tkDetay() {
  const r = (TK.liste || []).find(x => x.id === TK.acik); if (!r) return '';
  return `<section class="kart tkdetay" style="--c:${TK_RENK[r.tur] || TK_RENK.diger}"><div class="sb"><span class="tkrenk"></span><h2>${esc(r.baslik)}</h2><button class="tkkapat" data-tkac="" aria-label="Kapat">✕</button></div>
    <p class="not">${esc(tkGunAdi(r.tarih))}${r.saat ? ' · ' + esc(r.saat) : ' · gün içi'} · ${esc(TK_TUR[r.tur] || '')}${r.kisiAd ? ' · 👤 ' + esc(r.kisiAd) : ''}</p>
    ${r.adres ? `<a class="tkrota" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(tkHarita(r.adres))}" target="_blank" rel="noopener"><span>📍</span><span class="f"><b>${esc(r.adres)}</b><small>Haritada aç</small></span><span>›</span></a>` : ''}
    ${r.not && r.not !== r.baslik ? `<p class="alinti">${esc(r.not)}</p>` : ''}
    <div class="tkdbtn"><button class="ana ${r.bitti ? 'ikincil' : ''}" data-tkbitti="${esc(r.id)}">${r.bitti ? 'Yapılmadı olarak işaretle' : '✓ Yapıldı'}</button>${r.kisiId && !r.bitti && tkGecti(r) ? `<button class="ana ikincil" data-tknot="${esc(r.id)}">Nasıl geçti? Not düş</button>` : ''}<a class="ana ikincil" href="${tkGcal(r)}" target="_blank" rel="noopener">Telefon takvimine ekle</a><button class="ana ikincil kirmizi" data-tksil="${esc(r.id)}">Sil</button></div></section>`;
}
/* bilgisayarda Google Takvim gibi sol panel: küçük ay takvimi, renk açıklaması (Söyle düğmesi her ekranda sağ altta) */
function tkYan() {
  const g = TK.gun, g1 = g.slice(0, 8) + '01', bas = tkEk(g1, -tkHg(g1)), bugun = bugunYmd(), ay = g.slice(5, 7), hb = tkEk(g, -tkHg(g)), hs = tkEk(hb, 7);
  const H = Array.from({ length: 42 }, (_, i) => tkEk(bas, i)), n = H[35].slice(5, 7) !== ay ? 35 : 42;
  return `<aside class="tkyan">
  <div class="tkmini"><div class="tkminib"><b>${tkAyAd(g)} ${g.slice(0, 4)}</b><span><button class="tkok" data-tkmini="-1" aria-label="Önceki ay">‹</button><button class="tkok" data-tkmini="1" aria-label="Sonraki ay">›</button></span></div>
  <div class="tkminig">${TK_GK.map(x => `<small>${x.charAt(0)}</small>`).join('')}${H.slice(0, n).map(d => `<button data-tkgun="${d}" class="${d.slice(5, 7) !== ay ? 'dis' : ''}${d === bugun ? ' bugun' : ''}${d === g ? ' sec' : ''}${TK.gor === 'hafta' && d >= hb && d < hs ? ' hf' : ''}${tkGunL(d).length ? ' var' : ''}">${+d.slice(8)}</button>`).join('')}</div></div>
  <div class="tklej"><small>Randevu türleri</small>${Object.entries(TK_TUR).map(([k, ad]) => `<span><i style="background:${TK_RENK[k] || TK_RENK.diger}"></i>${ad}</span>`).join('')}</div>
  <div class="tklej"><small>Ofis</small><span><span class="tknb">Ad</span>Günün nöbetçisi</span><span><span class="tknb ben">Nöbet günüm</span>Kendi nöbetiniz</span><span>👥 Ofis toplantısı</span><span>🎁 Ekipten doğum günü</span></div>
  <p class="tkyanbilgi">Nöbetçi, ofis toplantısı ve ekibin doğum günleri takvimde. Oda ve diğer ofis etkinlikleri Uygulamalar › Ofis Takvimi'nde.</p></aside>`;
}
function vTakvimim() {
  if (S.goz) return `<header class="ust"><div><div class="alt">Kişisel takvim gizli</div><h1>Takvimim</h1></div></header><section class="kart"><p class="not">Danışman gözüyle bakarken kişisel takvim gösterilmez.</p></section>`;
  if (!TK.liste) tkYukle();
  toYukle();
  if (!TK.gun) TK.gun = bugunYmd();
  if (!TK.gor) TK.gor = 'ay';   // Umut 15.12: takvim otomatik aylık açılsın
  const g = TK.gun, haftaBas = tkEk(g, -tkHg(g));
  const gunler = TK.gor === 'hafta' ? Array.from({ length: 7 }, (_, i) => tkEk(haftaBas, i)) : [g];
  const baslik = TK.gor === 'ay' || TK.gor === 'hafta' ? `${tkAyAd(TK.gor === 'hafta' ? haftaBas : g)} ${g.slice(0, 4)}` : TK.gor === 'plan' ? 'Plan' : tkGunAdi(g) === 'Bugün' || tkGunAdi(g) === 'Yarın' ? `${tkGunAdi(g)}, ${+g.slice(8)} ${tkAyAd(g)}` : `${+g.slice(8)} ${tkAyAd(g)} ${['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][new Date(g + 'T00:00:00Z').getUTCDay()]}`;
  const serit = TK.gor === 'gun' ? `<div class="tkserit">${Array.from({ length: 7 }, (_, i) => tkEk(haftaBas, i)).map(d => `<button data-tkgun="${d}" class="${d === bugunYmd() ? 'bugun' : ''}${d === g ? ' sec' : ''}"><small>${TK_GK[tkHg(d)]}</small><b>${+d.slice(8)}</b>${tkGunL(d).length ? '<i></i>' : ''}</button>`).join('')}</div>` : '';
  const govde = TK.hata && !TK.liste ? `<p class="mesaj hata">${esc(TK.hata)}</p>` : !TK.liste ? '<div class="iskelet"><i></i><i></i><i class="h"></i></div>'
    : TK.gor === 'ay' ? tkAyGor() : TK.gor === 'plan' ? tkPlanGor() : (TK.gor === 'gun' ? toGunSerit(g) + tkRota(g) : '') + tkIzgara(gunler);
  const yan = tkGenis() && !TK.form ? tkYan() : '';
  return `<header class="ust"><div><div class="alt">Randevuların ve hatırlatmaların</div><h1>Takvimim</h1></div></header>
  <section class="kart tkust${yan ? ' tkg' : ''}">${yan}${yan ? '<div class="tkana">' : ''}${TK.form ? tkForm() : `<div class="tkarac"><button class="tkbugun" data-tkgit="0">Bugün</button>${TK.gor !== 'plan' ? '<button class="tkok" data-tkgit="-1" aria-label="Önceki">‹</button><button class="tkok" data-tkgit="1" aria-label="Sonraki">›</button>' : ''}<b class="tkbaslik">${esc(baslik)}</b><div class="tkgor" role="tablist">${[['gun', 'Gün'], ['hafta', 'Hafta'], ['ay', 'Ay'], ['plan', 'Plan']].map(([id, ad]) => `<button role="tab" data-tkgor="${id}" aria-selected="${TK.gor === id}">${ad}</button>`).join('')}</div></div>${TK.son ? `<p class="mesaj iyi tkson">✓ Takvime yazıldı. <a href="${tkGcal(TK.son)}" target="_blank" rel="noopener">Telefon takvimine de ekle ›</a></p>` : ''}`}
  ${TK.form ? '' : serit + govde}${yan ? '</div>' : ''}</section>
  ${TK.form ? '' : tkDetay()}
  ${TK.form ? '' : `<button class="tkfab" data-tksoyle="1" aria-label="Söyle, takvime yazsın"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Söyle, yazsın</span></button>`}
  <p class="not pfbilgi">Nöbetçi, ofis toplantısı ve ekibin doğum günleri takvimde. Oda ve diğer ofis etkinlikleri Uygulamalar › Ofis Takvimi'nde.</p>`;
}
function tkFormAc(dinle) {
  TK.form = true; TK.metin = ''; TK.adres = ''; TK.cozum = tkCoz(''); if (typeof pfYukle === 'function' && typeof PF !== 'undefined' && !PF.liste) pfYukle(); TK.son = null; TK.kisi = null; TK.kisiSil = false; if (typeof kisiYukle === 'function') kisiYukle(); ciz();
  if (dinle) setTimeout(() => { const m = document.querySelector('#tkForm .ses-mik'); if (m) m.click(); else { const t = $('#tkMetin'); if (t) t.focus(); } }, 60);
}

/* olaylar */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tksoyle) { if (S.goz || !CO() || CO().isAdmin) return; if ($('#cerceve').classList.contains('acik')) uygKapat(); if (S.sekme !== 'takvimim') { S.sekme = 'takvimim'; window.scrollTo(0, 0); } tkFormAc(true); }
  else if (d.tkgor) { TK.gor = d.tkgor; TK.acik = null; ciz(); }
  else if (d.tkmini) { const x = new Date(TK.gun.slice(0, 8) + '01T00:00:00Z'); x.setUTCMonth(x.getUTCMonth() + +d.tkmini); TK.gun = tkYmd(x); ciz(); }
  else if (d.tkgit) { const n = +d.tkgit; if (!n) TK.gun = bugunYmd(); else if (TK.gor === 'ay') { const x = new Date(TK.gun.slice(0, 8) + '01T00:00:00Z'); x.setUTCMonth(x.getUTCMonth() + n); TK.gun = tkYmd(x); } else TK.gun = tkEk(TK.gun || bugunYmd(), n * (TK.gor === 'hafta' ? 7 : 1)); ciz(); }
  else if (d.tkgun) { TK.gun = d.tkgun; if (d.tkgor2 && !tkGenis()) TK.gor = 'gun'; else if (d.tkgor2) TK.gor = 'hafta'; ciz(); }
  else if ('tkac' in d) { TK.acik = d.tkac && TK.acik !== d.tkac ? d.tkac : null; ciz(); if (TK.acik) setTimeout(() => { const k = document.querySelector('.tkdetay'); if (k && !tkGenis()) k.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 30); }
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
    TK.liste = TK.liste.filter(x => x !== r); TK.acik = null; tkSakla(); ciz(); tkKyYaz({ islem: 'sil', id: r.id }, r);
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
  } catch (z) { msj.textContent = z.message || 'Kaydedilemedi, tekrar deneyebilirsiniz.'; msj.className = 'mesaj hata'; btn.disabled = false; btn.textContent = 'Takvime yaz'; }
}, true);
document.addEventListener('input', e => { if (e.target.id === 'tkAdres') TK.adres = e.target.value; });
