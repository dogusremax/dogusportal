/* Doğuş Cep kabuğu: tek PIN girişi, 2027 ekranları, portal uygulamalarını cep içinde açma. */
{
const API = 'https://script.google.com/macros/s/AKfycbylNnt48KJxD-HBqoopEfYZjv4A06hKo3RjUclILLh9g8bDIno73dDti_PUFECC4F0utg/exec';
const OT = 'cep_oturum_v1';
S = { kayitlar: [], iade: {}, sekme: 'bugun', ysekme: 'Islem', tur: 'sunum', fsboAranabilir: {}, fsboListe: [], talepler: [] };
let O = null;
window.cepOturum = () => O;   // kisiler.js okur
// 1 Ocak 2027 08:00 (TR) PIN yenileme: bu andan önce açılmış oturumlar eski PIN'i taşır, yeniden giriş istenir
const PIN_DEGISIM = Date.parse('2027-01-01T05:00:00Z');
// Çıkış adresi (Umut 15.12 'çıkamıyorum'): dogusportal.com/cep/?cikis=1 oturumu kapatır
try { if (/[?&]cikis=1/.test(location.search)) { ['cep_oturum_v1', 'cep_veri_v1', 'cep_etap_v1', 'cep_kisi_v1', 'cep_portfoy_v1', 'cep_takvim_v1', 'cep_musteri_v1', 'cep_kira_v1', 'cep_mtak_yon_v1', 'cep_mtak_ben_v1', 'cep_not_v1', 'cep_finans_v1', 'cep_moral_v1', 'cep_koc_v1', 'cep_astro_v1', 'cep_kasa_v1', 'cep_ofis_v1', 'ot_depo'].forEach(k => localStorage.removeItem(k)); history.replaceState(null, '', location.pathname); } } catch (e) {}
try { O = JSON.parse(localStorage.getItem(OT)); if (O && (O.exp < Date.now() || O.v !== 2 || (Date.now() >= PIN_DEGISIM && !(O.t >= PIN_DEGISIM)))) O = null; } catch (e) {}
/* 25.12.2026 (Umut "tek şifre ve güvenli"): PIN telefonda saklanmaz, yalnız oturum anahtarı durur. Eski oturumda ve sayfalarda kalmış PIN'ler burada silinir. */
const PIN_KALINTI = ['dogusBrokerPin', 'dogusBrokerOnay', 'dogusBrokerAd', 'skorbordPin', 'kiraPin', 'fsbo_pin', 'oda_pin', 'kb_pin', 'portfoyPin', 'pd_pin', 'ua_pin', 'destek_pin', 'ilan_pin', 'sk_pin', 'hm_pin', 'posta_pin', 'gk_pin'];
const pinKalintiSil = d => { try { PIN_KALINTI.forEach(k => d.removeItem(k)); } catch (e) {} };
let eskiPin = ''; pinKalintiSil(localStorage);
if (!O) try { const e = JSON.parse(localStorage.getItem(OT)); if (e && e.pin) localStorage.removeItem(OT); } catch (e) {} // süresi dolmuş oturumda kalan PIN
if (O && O.pin) { eskiPin = O.pin; delete O.pin; try { localStorage.setItem(OT, JSON.stringify(O)); } catch (e) {} }
/* Çıkışta bu sekmede açılmış sayfaların girişi de kapanır */
function sayfaGirisSil() {
  try { Object.keys(sessionStorage).filter(k => PIN_KALINTI.includes(k) || /^red_|_pin$/.test(k) || ['perfAuth', 'pk_danisman', 'fg_ok', 'kibrisPin', 'kibrisAuth', 'kibrisKim'].includes(k)).forEach(k => sessionStorage.removeItem(k)); } catch (e) {}
  pinKalintiSil(localStorage); try { ['dogusBroker', 'dtSkorGiris', 'sk_kim', 'ilan_kim'].forEach(k => localStorage.removeItem(k)); } catch (e) {}
}
let istenenUyg = ''; try { istenenUyg = new URLSearchParams(location.search).get('uyg') || ''; } catch (e) {}   // aşağıda, açılışta kullanılır
let istenenYol = ''; try { const y = new URLSearchParams(location.search).get('yol') || ''; if (istenenUyg && /^\/[a-z0-9-]+\.html(?:[?#]|$)/.test(y)) istenenYol = y; } catch (e) {}   // eski adresten gelindiyse o sayfa (assets/cepte-ac.js)
// Adres çubuğu dogusportal.com görünür (Umut 22.12); kök sayfa aynı koşulda yine Cep'i açar (index.html başı)
try { sessionStorage.removeItem('portal_tercih'); if (window.top === window.self && (O || Date.now() >= PIN_DEGISIM)) history.replaceState(history.state, '', '/'); } catch (e) {}
const api = async (action, veri) => {
  const r = await fetch(API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action, token: O && O.token, ...veri }) });
  return r.json();
};
/* Umut 16.12: randevu ilanı kimseye ait kılmaz; yetki alınana kadar herkes görür, "Ofisten biri görüşüyor" işaretiyle */
const fsBaska = b => !b ? '' : b.s === 'Randevu' ? `<span class="turuncu">Ofisten biri görüşüyor · randevu ${esc(tarihYaz(b.t))}</span>` : `<span class="mavi">Ekipten biri aradı · ${esc(b.s)} · ${esc(tarihYaz(b.t))}</span>`;
const fsSimdi = () => { const d = new Date(Date.now() + 3 * 36e5); return d.toISOString().slice(0, 10) + ' ' + d.toISOString().slice(11, 16); };
const TUR = { sunum1: 'sunum1', sunum2: 'sunum2', kibris_sunum: 'kibris', gosterim_imza: 'gosterim', gosterim_coop: 'gosterim', gosterim: 'gosterim', emlak_nobet: 'nobet', kapora: 'kapora', kapora_ortak: 'kapora_ortak', yetki: 'yetki', kapora_iste: 'kapora_iste', kira_masasi: 'kira_masasi', musteri_not: 'musteri', musteri_kayit: 'musteri', story: 'story', story_ortak: 'story', sosyal_medya: 'icerik', sosyal_medya_ortak: 'icerik', fzbo: 'fsbo', etki: 'etki', yorum: 'yorum', egitim: 'egitim' };
window.cepTur = TUR;   // danismanlarim.js: geçmiş haftaların kayıtları aynı eşlemeyle okunur
let yukleniyor = false, hata = '';
/* Son veri telefonda saklanır: Cep açılınca ekran anında gelir, güncel veri arkadan yüklenir. */
const VK = 'cep_veri_v1';
function veriUygula(v) {
  KISI = v.danismanlar; IDS = Object.keys(KISI);
  if (v.takvim) tkVeriden(v.takvim);
  if (v.kural) kuralUygula(v.kural);   // tek puan kaynağı (CepPuanKural.js)
  S.kayitlar = v.kayitlar.filter(x => TUR[x.t] || x.t === 'kapanis').map(x => ({ ...x, o: x.t, t: TUR[x.t] || x.t }));   // o: tablodaki asıl tür
  S.iade = v.iade || {}; S.fsboAranabilir = v.fsboAranabilir || {}; S.fsboListe = v.fsboListe || []; S.fsboDusen = v.fsboDusen || []; S.fsboTakip = v.fsboTakip || []; S.talepler = v.talepler || []; S.kibris = v.kibris || null; S.sunum = v.sunum || null; S.fsboKendi = v.fsboKendi || [];
}
/* PIN ekranı açıkken sunucuya haber verilir: bu cihazda son giren kişinin verisi PIN yazılırken hazırlanır (Umut 23.12). Veri dönmez, PIN gitmez. */
let hazirT = 0;
function girisHazirla() {
  if (O || Date.now() - hazirT < 170000) return; hazirT = Date.now();
  let kim = ''; try { kim = localStorage.getItem('cep_hz_kim') || (JSON.parse(localStorage.getItem('cep_son')) || {}).id || ''; } catch (e) {}
  fetch(API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action: 'cepHazirla', kim }) }).catch(() => {});
}
/* Hazır veriyle girildiyse güncel veri arkadan sessizce alınır; form doldurulurken ekran yeniden çizilmez. */
async function veriSessiz() {
  const id = O && O.id; if (!id) return;
  try { const v = await api('cepVeri', {}); if (!v.success || !O || O.id !== id) return; veriUygula(v); veriSakla(v); if (S.sekme === 'bugun' && !$('#cerceve').classList.contains('acik')) ciz(); } catch (e) {}
}
/* Takvim ekranları açılmadan önce verileri arkada iner. */
function takvimHazirla() { setTimeout(() => { if (O) { if (!O.isAdmin) toYukle(); toSayfaHazirla(); } }, 1500); }
function veriSakla(v) { try { localStorage.setItem(VK, JSON.stringify({ id: O.id, t: Date.now(), v })); } catch (e) {} }
function onbellekYukle() {
  try { const c = JSON.parse(localStorage.getItem(VK)); if (c && O && c.id === O.id && Date.now() - c.t < 7 * 864e5) { veriUygula(c.v); return true; } } catch (e) {}
  return false;
}
async function veriAl() {
  yukleniyor = true; hata = ''; ciz();
  try {
    const v = await api('cepVeri', {});
    if (!v.success) { if (v.error === 'oturum') { cikis(); return; } throw new Error(v.error || 'veri'); }
    onayT = Date.now(); veriUygula(v); veriSakla(v);
  } catch (e) { if (!IDS.length) hata = 'Veri alınamadı. İnternet bağlantını kontrol edip yenile.'; }
  yukleniyor = false; ciz();
}
/* Çıkış (kişi kendisi basınca): ilk ekranların verisi PIN'le şifreli kasaya konur (kasa.js), gerisi silinir. temizle: kasa da kalmaz. */
let onayT = O ? O.t || 0 : 0;   // oturumun sunucuda en son doğrulandığı an
function cikisYap(temizle) { if (temizle) KASA.sil(); else KASA.kapat(O, onayT); cikis(); }
window.cepCikisYap = cikisYap;
/* Kapanış Formu'nun telefondaki kayıt kopyası çıkışta silinir; sunucuya henüz gitmemiş kapanışlar kalır */
function kapanisKopyaSil() {
  try {
    const b = JSON.parse(localStorage.getItem('kapanis_records_v2_pending') || '{}'), L = JSON.parse(localStorage.getItem('kapanis_records_v2') || '[]').filter(r => r && b[String(r.id)]);
    if (L.length) localStorage.setItem('kapanis_records_v2', JSON.stringify(L)); else localStorage.removeItem('kapanis_records_v2');
    localStorage.removeItem('kapanis_records_v2_ts');
    // Sayfaların telefondaki müşteri, sözleşme ve evrak listeleri de çıkışta silinir
    Object.keys(localStorage).filter(k => /^(kiraVeri|kiraKullanici|se_liste_v1|de_mevcut_v1|perf_cache_v2)$|^kd_liste_/.test(k)).forEach(k => localStorage.removeItem(k));
  } catch (e) {}
}
function cikis() { kapanisKopyaSil(); sayfaGirisSil(); O = null; YD.tr = null; YD.t = 0; ydKapat(); S.goz = null; try { sessionStorage.removeItem('cep_ekran_v1'); sessionStorage.removeItem('cep_ekran_uyg_v1'); } catch (e) {} KISI = {}; IDS = []; S.kayitlar = []; try { localStorage.removeItem(OT); localStorage.removeItem(VK); localStorage.removeItem('cep_kisi_v1'); localStorage.removeItem('cep_mtak_yon_v1'); localStorage.removeItem('cep_mtak_ben_v1'); localStorage.removeItem('cep_not_v1'); localStorage.removeItem('cep_moral_v1'); localStorage.removeItem('cep_koc_v1'); localStorage.removeItem('cep_astro_v1'); localStorage.removeItem('cep_finans_v1'); localStorage.removeItem('cep_portfoy_v1'); localStorage.removeItem('cep_takvim_v1'); } catch (e) {} if (typeof K !== 'undefined') { K.liste = null; K.acik = null; K.yeni = false; } if (typeof PF !== 'undefined') { PF.liste = null; PF.acik = null; PF.diger = []; } if (typeof TK !== 'undefined') { TK.liste = null; TK.form = false; TK.son = null; TO.g = null; TO.tam = false; TO.t = 0; try { localStorage.removeItem('cep_ofis_v1'); if (/"kim":"cep:/.test(localStorage.getItem('ot_depo') || '')) localStorage.removeItem('ot_depo'); } catch (e) {} } hazirT = 0; if (typeof MK !== 'undefined') { MK.m = null; MK.destek = false; MK.eg = null; } if (typeof DK !== 'undefined') { DK.m = null; DK.not = null; DK.hedef = ''; } if (typeof AS !== 'undefined') { AS.m = null; AS.h = null; AS.dogum = null; } ciz(); }

function vGiris() {
  setTimeout(girisHazirla, 0);
  const tus = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-tus="${n}">${n}</button>`).join('');
  let son = null; try { son = JSON.parse(localStorage.getItem('cep_son')); } catch (e) {}
  const ust = son && son.id ? `<div class="ghale kisi" aria-hidden="true">${FOTO(son.id, son.ad)}</div>` : `<div class="ghale" aria-hidden="true"><img src="/assets/remax-balon-isaret.png" alt="" width="212" height="240"></div>`;
  return `<div class="giris">${ust}
  <img class="glogo" src="/assets/dogus-logo-cep.webp" alt="Doğuş" width="519" height="187">
  <form id="girisForm" class="gcam" autocomplete="on"><h1 class="gizli">Doğuş Cep</h1><p>${son && son.ad ? `Tekrar hoş geldin, <b>${esc(String(son.ad).split(' ')[0])}</b><br>` : ''}PIN'ini gir</p>
  <input id="gPin" class="gpin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" aria-label="PIN" tabindex="-1">
  <div class="noktalar" id="gNokta" aria-hidden="true"></div><p id="gMesaj" class="mesaj" role="status"></p>
  <div class="tus">${tus}<button type="button" data-tus="sil" class="tb" aria-label="Sil">Sil</button><button type="button" data-tus="0">0</button><span class="tb" aria-hidden="true"></span></div><button type="submit" hidden>Gir</button></form></div>`;
}
function noktaCiz() {
  const i = $('#gPin'), n = $('#gNokta'); if (!i || !n) return;
  const v = i.value.length; n.innerHTML = Array.from({ length: Math.max(4, v) }, (_, j) => `<i class="${j < v ? 'd' : ''}"></i>`).join('');
}
function tusBas(t) {
  const i = $('#gPin'); if (!i) return;
  if (t === 'sil') i.value = i.value.slice(0, -1);
  else if (i.value.length < 6) i.value += t;
  const m = $('#gMesaj'); if (m) { m.textContent = ''; m.className = 'mesaj'; }
  noktaCiz(); pinOtoGir(); girisHazirla();
}
/* PIN kilidi cihaza göre (20.12): her cihaza bir kez rastgele kimlik verilir; sunucu hatalı PIN'leri bu kimlikle sayar,
   bir cihazda çok hata olunca yalnız o cihaz 15 dk bekler, ofisin geri kalanı girebilir. Kişisel bilgi taşımaz. */
function cepCihaz() {
  try {
    let c = localStorage.getItem('cep_cihaz');
    if (!c || !/^[A-Za-z0-9_-]{8,64}$/.test(c)) { const b = new Uint8Array(12); crypto.getRandomValues(b); c = 'c' + Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); localStorage.setItem('cep_cihaz', c); }
    return c;
  } catch (x) { return ''; }
}
/* Gir düğmesi yok (Umut 15.12): bu cihazda daha önce girilen PIN uzunluğuna (ya da 6 haneye) ulaşınca hemen,
   4-5 hanede yazmayı bırakınca 1,2 sn sonra kendiliğinden gönderilir. Ara uzunluklar sunucuya gitmez (hatalı deneme sayılmaz). */
/* Umut 22.12 "kendi şifremle giremiyorum": cihaz son 4 haneli girişi hatırlayınca 6 haneli PIN 4. hanede gidiyordu; hatalı denemede hatırlanan uzunluk silinir. */
const PIN_UZ = () => { const n = +localStorage.getItem('cep_pin_uz'); return n >= 4 && n <= 6 ? n : 0; };
let pinZaman = 0;
function pinOtoGir() {
  clearTimeout(pinZaman); const i = $('#gPin'), f = $('#girisForm'); if (!i || !f || f.classList.contains('bekle')) return;
  const n = i.value.length, uz = PIN_UZ();
  if (n === 6 || (uz && n === uz)) { f.requestSubmit(); return; }
  if (n >= 4) pinZaman = setTimeout(() => { if ($('#gPin') && $('#gPin').value.length === n) f.requestSubmit(); }, 1200);   // Umut 17.12: cihaz 6 haneyi hatırlasa da 4 haneli PIN 1,2 sn'de girer (eskiden 2,5 sn bekliyordu)
}
document.addEventListener('keydown', e => {
  if (O || !$('#gPin') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)) { e.preventDefault(); tusBas(e.key); }
  else if (e.key === 'Backspace') { e.preventDefault(); tusBas('sil'); }
  else if (e.key === 'Enter' && document.activeElement !== $('#gPin')) { e.preventDefault(); $('#girisForm').requestSubmit(); }
});
document.addEventListener('input', e => { if (e.target.id === 'gPin') { noktaCiz(); pinOtoGir(); } });
function kyTemizle(f) { f.querySelectorAll('.kybelge').forEach(k => { k.classList.remove('secili'); k.querySelector('.kyon small').textContent = 'Henüz seçilmedi'; k.querySelector('.kyonik').textContent = k.querySelector('[capture]') ? '📷' : '📄'; }); const c = f.querySelector('.kycip'); if (c) c.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-checked', !i)); const em = f.querySelector('.kykaydet em'); if (em && c) em.textContent = '+10 puan'; kyDurum(); }
function kyDurum() {
  const f = document.querySelector('.kyform'); if (!f) return;
  /* adımdaki zorunlu kutuların hepsi dolu mu (dosya seçili, telefon 10 hane, metin data-min ya da 3 harf); "isteğe bağlı" adım seçim yapılınca yeşerir, Kaydet'i bekletmez */
  const dolu = i => i.type === 'file' ? !!(i.files && i.files.length) : i.type === 'tel' ? i.value.replace(/\D/g, '').replace(/^90(?=\d{10}$)|^0(?=\d{10}$)/, '').length >= 10 : i.value.trim().length >= (+i.dataset.min || 3);
  f.querySelectorAll('.kyadim').forEach(a => {
    const R = [...a.querySelectorAll('input[required]:not([type=hidden]):not([data-hedef])')];
    a.classList.toggle('tamam', a.dataset.istege ? !![...a.querySelectorAll('input[type=hidden], textarea')].some(i => i.value.trim()) : R.every(dolu));
  });
  f.classList.toggle('hazir', [...f.querySelectorAll('.kyadim:not([data-istege])')].every(a => a.classList.contains('tamam')));
}
document.addEventListener('input', e => { if (e.target.closest && e.target.closest('.kyform')) kyDurum(); });
document.addEventListener('change', e => {
  const i = e.target; if (!(i.type === 'file' && i.dataset.hedef)) return;
  const h = document.getElementById(i.dataset.hedef), f = i.files && i.files[0]; if (!h || !f) return;
  try { h.files = i.files; } catch (x) {}
  const k = h.closest('.kybelge'), on = k.querySelector('.kyon');
  k.classList.add('secili'); on.querySelector('small').textContent = '✓ ' + f.name;
  const ik = on.querySelector('.kyonik');
  if (/^image\//.test(f.type)) { const u = URL.createObjectURL(f); ik.innerHTML = `<img src="${u}" alt="">`; } else ik.textContent = '📄';
  kyDurum();
});
document.addEventListener('change', e => { const i = e.target; if (i.type === 'file' && i.parentNode.classList.contains('dosya')) { const f = i.files && i.files[0]; i.parentNode.classList.toggle('secili', !!f); i.parentNode.querySelector('small').textContent = f ? '✓ ' + f.name : 'Henüz seçilmedi'; } });
/* Kaydet (Umut 15.12 "danışmanlar için önemli bir yer, daha şık daha kolay"): ikonlu tür kartları, bu haftanın sayısı,
   numaralı adımlar. Sunum 16.12'den beri kişi + adresle kayıtlı (sunum.js; Umut: "müşteriden imza almıyoruz"). Metinler yansız. */
const KY_IK = { sunum: '📝', kibris: '🏝', yetki: '🏠', fsbo: '📞', etki: '📇', gosterim: '🔑', musteri: '👥', oto: '⚡' };
function kyAdim(n, baslik, ic, ek = '') { return `<div class="kyadim" data-ky="${n}"><span class="kyno"><b>${n}</b><i aria-hidden="true">✓</i></span><div class="kyic"><div class="kybas">${baslik}</div>${ic}</div>${ek}</div>`; }
/* Umut 28.12: "bu kayıtları sadece siz görebilirsiniz yazsın" (1./2. sunum, Kıbrıs sunumu, etki araması; FSBO hariç) */
function kyOzel() { return '<div class="kyozel"><span aria-hidden="true">🔒</span><div class="f"><b>Bu kayıtları yalnız siz görebilirsiniz</b><small>Kişi, telefon ve adres yönetim ekranlarında görünmez; yönetim yalnız sayıyı, tarihi ve kontrol sonucunu görür.</small></div></div>'; }
function kyBelge(id, acc, kamera) {
  return `<div class="kybelge"><input id="${id}" type="file" accept="${acc}" required tabindex="-1" aria-hidden="true">
  <div class="kyon" aria-hidden="true"><span class="kyonik">${kamera ? '📷' : '📄'}</span><small>Henüz seçilmedi</small></div>
  <div class="kyseç">${kamera ? `<label class="kybtn ana2"><input type="file" accept="image/*" capture="environment" data-hedef="${id}">📷 Fotoğraf çek</label>` : ''}<label class="kybtn"><input type="file" accept="${acc}" data-hedef="${id}">${kamera ? '🖼 Galeriden ya da dosyadan seç' : '📄 PDF dosyasını seç'}</label></div></div>`;
}
function vKaydet(k) {
  const t = S.tur, wk = BU(), oz = ozet(k, wk), kq = id => (oz.kota.find(q => q.id === id) || {});
  const say = f => S.kayitlar.filter(x => x.k === k && haftaKey(x.ts) === wk && f(x.t)).length;
  const nSun = say(x => /^(sunum1|sunum2)$/.test(x)), nKb = say(x => x === 'kibris_sunum'), nGos = say(x => x === 'gosterim_imza'), nYet = say(x => x === 'yetki');
  const nOto = nGos + nYet;
  /* Umut 15.12: yetki (Techsign) ve imzalı gösterim (Matbu) kendiliğinden düşer → "Otomatik gelenler"de; elle girilen yalnız sunum, FSBO sonucu, müşteri takip */
  const tipler = [['sunum', 'Sunum', '+10 puan · kişi ve adres', nSun ? `Bu hafta ${nSun}` : ''], ['kibris', 'Kıbrıs sunumu', '+8 puan · müşteri ve proje', nKb ? `Bu hafta ${nKb}` : ''], ['fsbo', 'FSBO araması', 'Arama sonucu işaretlenir', kq('fsbo').h ? `${kq('fsbo').v}/${kq('fsbo').h}` : ''],
    ['etki', 'Etki çevresi', 'Ad, soyad, telefon', typeof etHafta === 'function' && etHafta(k) ? `Bu hafta ${etHafta(k)}` : ''],
    ['musteri', 'Müşteri takip', 'Haftalık kota', kq('musteri').h ? `${kq('musteri').v}/${kq('musteri').h}` : ''], ['oto', 'Otomatik gelenler', 'Yetki, gösterim, story, kapora…', nOto ? `Bu hafta ${nOto}` : '']];
  let g = '';
  if (t === 'sunum' && typeof snForm === 'function') g = snForm(k);   // Umut 16.12: 1./2. sunum kişi, telefon, adresle (sunum.js); imzalı form yok
  else if (t === 'yetki') g = `<form id="yetkiForm" class="kart form kyform" novalidate>
    <div class="kyust"><span class="kyik">🏠</span><div><h2>Yetkiyi elle yükle</h2><small>Techsign ile imzalanan yetki kendiliğinden düşer. Bu form, otomatik düşmeyen yetki belgesi içindir.</small></div></div>
    ${kyAdim(1, 'Mülk adresi', `<input id="yAd" data-ses required placeholder="Örn: Koşuyolu Katip Salih Sk. 12/4" autocomplete="off">`)}
    ${kyAdim(2, 'İmzalı yetki belgesi (PDF)', kyBelge('yDosya', 'application/pdf', 0))}
    <button class="ana kykaydet" type="submit"><span>Yükle ve kontrol et</span><em>Portföy +1</em></button>
    <p id="yMesaj" class="mesaj" role="status"></p></form>
    <aside class="kart kyyan"><h2>Kontrol edilenler</h2><ul class="kykural"><li><b>✍️ İmzalar</b><span>Mülk sahibi ve danışman imzası tam olmalı.</span></li><li><b>💰 Bedel ve süre</b><span>Satış/kira bedeli ve yetki süresi yazılı olmalı.</span></li><li><b>📅 İmza tarihi</b><span>İmza bu hafta içinde atılmış olmalı.</span></li></ul><p class="not">Kontrol yaklaşık 1 dakika sürer.</p></aside>`;
  else if (t === 'kibris' && typeof kbForm === 'function') g = kbForm(k);   // Umut 15.12: Kıbrıs sunumu müşteri ad/telefon/projeyle (kibris.js)
  else if (t === 'etki' && typeof vEtkiForm === 'function') g = vEtkiForm(k);   // Umut 15.12: etki ad+soyad+telefonla (etki.js)
  else if (t === 'fsbo') {
    const bu = new Set(S.kayitlar.filter(x => x.k === k && x.t === 'fsbo' && haftaKey(x.ts) === wk).map(x => x.ilan));
    const q = kq('fsbo');
    const tk = S.fsboTakip || [], tkId = new Set(tk.map(x => x.id)), kn = typeof fskBenim === 'function' ? fskBenim(k) : [];
    const L = fsboKaydetListe().filter(f => !bu.has(f.id) && !tkId.has(f.id)), yuz = q.h ? Math.min(100, Math.round(q.v / q.h * 100)) : 100;
    const telL = x => String(x || '').replace(/[^\d+]/g, '');
    /* Umut 21.12 "ilanda olan fsbolar gözüksün, gün vs bilmem": yaş sınırı kalktı; eski ilanda "N gün önce", yayında kontrolü günlük sabah turundan */
    const fsYas = t => { const n = gunFark(t); return n >= 1 ? ` · ${n} gün önce` : ' · bugün'; };
    const fsKontrol = t => { const n = gunFark(t); return n <= 0 ? 'bugün' : n === 1 ? 'dün' : tarihYaz(t); };
    const SON = [['Ulaşıldı', ''], ['Ulaşılamadı', ''], ['Randevu', 'yesil'], ['İstemiyor', 'kirmizi']], FS_RENK = { 'Randevu': 'yesil', 'İstemiyor': 'kirmizi', 'Ulaşıldı': 'mavi', 'Ulaşılamadı': 'gri', 'Mesaj attım': 'mavi' };
    /* Umut 21.12 "telefonu yok ama mesaj atmaları var": telefonsuz ilanda sahibinden mesajı; ilk mesaj FSBO kotasına bir kez sayılır */
    const SON_MSJ = [['Mesaj attım', ''], ['Randevu', 'yesil'], ['İstemiyor', 'kirmizi']];
    /* Umut 16.12 "diğerlerinin tasarımı gibi": Kaydet'in öteki formlarıyla aynı dil (kyust başlık, adım kartları, sağda kurallar) */
    g = `<section class="kart form kyform fsform">
    <div class="kyust"><span class="kyik">📞</span><div><h2>FSBO araması</h2><small>Sahibinden ilan sahibini arayın, sonucu tek dokunuşla işaretleyin.</small></div></div>
    <div class="fsilerleme"><div class="sb"><span>Bu haftaki kota</span><b>${q.v}/${q.h}</b></div><i><em style="width:${yuz}%"></em></i></div>
    ${typeof fskAcButon === 'function' ? fskAcButon() + fskForm() : ''}
    ${L.length ? L.map(f => {
      const ar = false, meta = [f.site, f.oda, f.m2 && f.m2 + ' m²'].filter(Boolean).join(' · ');
      return `<article class="fsilan ${ar ? 'soluk' : ''}">
      <div class="fsbas"><b>${esc(f.baslik)}</b><span class="pill ${f.tur === 'Kiralık' ? 'turuncu' : 'mavi'}">${esc(f.tur)}</span></div>
      ${meta ? `<small class="fsmeta">${esc(meta)}</small>` : ''}
      <div class="fsfiyat"><b>${esc(TLF(f.fiyat))}</b>${f.tarih ? `<span>${esc(tarihYaz(f.tarih))} tarihinde eklendi${fsYas(f.tarih)}</span>` : ''}</div>
      ${f.kontrol ? `<small class="fsmeta fsyayin">✓ Yayında · ${esc(fsKontrol(f.kontrol))} kontrol edildi</small>` : ''}
      ${f.dusus || f.baskasi ? `<div class="fsrozet">${f.dusus ? `<span class="kirmizi">Fiyat düştü · <s>${esc(TLF(f.eskiFiyat))}</s></span>` : ''}${fsBaska(f.baskasi)}</div>` : ''}
      <div class="fseylem">${f.tel ? `<a class="fsara" href="tel:${esc(telL(f.tel))}">Ara · ${esc(TELF(f.tel))}</a>${f.link ? `<a class="fsac" href="${esc(f.link)}" target="_blank" rel="noopener">İlanı aç</a>` : ''}` : f.link ? `<a class="fsara" href="${esc(f.link)}" target="_blank" rel="noopener">İlana git, mesaj at</a><span class="fstelyok">İlanda telefon yok</span>` : '<span class="fstelyok">Telefon henüz okunmadı</span>'}</div>
      ${ar ? '<div class="fsarandi">✓ Bu hafta arandı, kotaya sayıldı</div>' : `<div class="fssonuc"><span>${f.tel ? 'Arama sonucu' : 'Mesaj sonucu'}</span><div class="fsbtn">${(f.tel ? SON : SON_MSJ).map(([s, c]) => `<button class="${c}" data-fsbo="${esc(f.id)}" data-sonuc="${s}">${s}</button>`).join('')}</div></div>`}
    </article>`; }).join('') : '<p class="not">Bu hafta aranacak ilan yok; FSBO kotası tamam sayılır.</p>'}
    </section>
    <aside class="kart kyyan"><h2>Nasıl işler</h2><ul class="kykural"><li><b>İlk arama</b><span>FSBO kotasına bir kez sayılır; ilan bir daha güncel listenize gelmez.</span></li><li><b>İstemiyor</b><span>İlan "Aradığım ilanlar"da İstemiyor etiketiyle kalır, takibe devam edebilirsiniz; diğer danışmanlar da etiketiyle görür.</span></li><li><b>Randevu</b><span>Mülk sahibi Müşteri Takip'inize eklenir. Yetki alınana kadar ilan diğer danışmanlarda "Ofisten biri görüşüyor" işaretiyle görünmeye devam eder; yetki alınınca listeden düşer.</span></li><li><b>Ekipten biri aradı</b><span>Başka bir danışmanın aradığı ilan etiketle görünür.</span></li><li><b>Aradığım ilanlar</b><span>Aradığınız ilan güncel listeden çıkar, aşağıda takibe geçer. Her takip notu müşteri takip notu gibi sayılır (aynı ilana günde bir kez).</span></li><li><b>Kendi ilanım</b><span>Listede olmayan, başka bölgedeki bir ilanı da ekleyip takip edebilirsiniz. Yalnız siz görürsünüz. Arama sonucu FSBO kotasına bir kez sayılır (mal sahibi telefonuyla, haftada en çok 5).</span></li></ul></aside>
    <section class="kart fstakip"><div class="kyust"><span class="kyik">📋</span><div><h2>Aradığım ilanlar <em class="fssay">${tk.length + kn.length}</em></h2><small>Aradığınız ilanlar burada kalır; mülk sahibi fikrini değiştirebilir, takibi bırakmayın.</small></div></div>
    ${tk.length || kn.length ? `<div class="fstkliste">${kn.map(f => fskKart(f, SON, FS_RENK, telL)).join('')}${tk.map(f => {
      const meta = [f.site, f.oda, f.m2 && f.m2 + ' m²'].filter(Boolean).join(' · '), sn = (f.son || {}).s || '', st = String((f.son || {}).t || '');
      const kapali = /kalktı|Satıldı|Kiralandı/i.test(f.durum || '');
      return `<article class="fsilan fstk">
      <div class="fsbas"><b>${esc(f.baslik)}</b><span class="fsdurum ${FS_RENK[sn] || ''}">${esc(sn || 'Arandı')}</span></div>
      ${meta ? `<small class="fsmeta">${esc(meta)}</small>` : ''}
      <div class="fsfiyat"><b>${esc(TLF(f.fiyat))}</b>${st ? `<span>Son arama ${esc(tarihYaz(st.slice(0, 10)))}${st.length > 10 ? ' ' + esc(st.slice(11, 16)) : ''}</span>` : ''}</div>
      ${(f.gecmis || []).length > 1 || kapali || f.baskasi ? `<div class="fsrozet">${kapali ? `<span class="kirmizi">${esc(f.durum)}</span>` : ''}${(f.gecmis || []).length > 1 ? `<span class="gri">Geçmiş: ${f.gecmis.map(g => esc(g.s) + ' ' + esc(tarihYaz(String(g.t).slice(0, 10)))).join(' → ')}</span>` : ''}${fsBaska(f.baskasi)}</div>` : ''}
      <div class="fseylem">${f.tel ? `<a class="fsara" href="tel:${esc(telL(f.tel))}">Ara · ${esc(TELF(f.tel))}</a>` : ''}${f.link ? `<a class="fsac" href="${esc(f.link)}" target="_blank" rel="noopener">İlanı aç</a>` : ''}</div>
      ${(f.son || {}).n ? `<p class="fsnot"><b>Son not:</b> ${esc(f.son.n)}</p>` : ''}
      <div class="fssonuc"><span>Takip notu ekle <em>+1 müşteri takip</em></span><textarea class="fsnotgir" id="fsnot-${esc(f.id)}" rows="2" maxlength="200" placeholder="Ne konuştunuz? Örn: Ocak'ta tekrar arayalım dedi, fiyatta esnek"></textarea><div class="fsbtn">${(f.tel ? SON : SON_MSJ).map(([s, c]) => `<button class="${c}${s === sn ? ' secili' : ''}" data-fstakip="${esc(f.id)}" data-sonuc="${s}">${s}</button>`).join('')}</div><small class="fsuyari" id="fsuy-${esc(f.id)}" role="status"></small></div>
    </article>`; }).join('')}</div>` : '<p class="not">Henüz aradığınız ilan yok. Listeden bir ilanı arayıp sonucunu işaretlediğinizde burada takibe geçer.</p>'}
    </section>`;
  } else if (t === 'gosterim') g = `<section class="kart kyyon"><span class="kyik">🔑</span><h2>İmzalı gösterim</h2><p class="not">Matbu Evraklar'daki yer gösterme belgesi müşteriye tabletten ya da telefondan imzalatılınca gösterim kendiliğinden yazılır (+5 puan).</p><button class="ana" data-ac="matbu">Yer gösterme belgesini aç</button></section>`;
  else if (t === 'musteri') g = `<section class="kart kyyon"><span class="kyik">👥</span><h2>Müşteri takip</h2><p class="not">Yeni müşteri ya da takip notu Müşteri Takip'ten girilir ve haftalık kotaya sayılır.</p><button class="ana" data-ac="musteri">Müşteri Takip'i aç</button></section>`;
  else g = `<section class="kart kyoto"><h2>⚡ Bunlar kendiliğinden yazılır</h2><p class="not">Elle kayıt gerekmez; belge imzalanınca ya da iş yapılınca puan ve kota kendiliğinden düşer.</p>${[
    ['🏠', 'Yetki', 'Techsign ile dijital imzalanınca', nYet ? `Bu hafta ${nYet}` : '', '<button class="kyek" data-tur="yetki">Elle yükle</button>'],
    ['🔑', 'İmzalı gösterim (+5)', 'Matbu yer gösterme belgesi imzalanınca', nGos ? `Bu hafta ${nGos}` : '', '<button class="kyek" data-ac="matbu">Belgeyi aç</button>'],
    ['📣', 'Story / post', '@remaxdogus etiketiyle · yönetim onayından sonra sayılır · günde en çok 2', kq('story').h ? `${kq('story').v}/${kq('story').h}` : '', ''], ['🎬', 'İçerik', 'Reels, karusel (en az 3 kare), video · @remaxdogus etiketiyle · yönetim onayından sonra sayılır · günde en çok 1', kq('icerik').h ? `${kq('icerik').v}/${kq('icerik').h}` : '', ''],
    ['💳', 'Kapora (+20)', 'Kapora İste linkiyle ödeme bankaya düşünce', '', ''], ['📂', 'Kapora İste, Kira Masası', 'uygulama kendisi yazar', '', ''], ['🤝', 'Kapanış', 'Kapanış Formu', '', ''], ['🛎', 'Emlak Konut nöbeti', 'Kayda geçer: takibiniz için tutulur; puan, kota ve aktif gün saymaz', '', '']
  ].map(([ik, a, b, n, ek]) => `<div class="kysat"><span class="kyik">${ik}</span><div class="f"><b>${a}</b><small>${b}</small></div>${n ? `<i class="kysay">${n}</i>` : ''}${ek}</div>`).join('')}</section>`
    + (typeof payBenKart === 'function' ? payBenKart() : '') + `<section class="kart kyoto kysm"><h2>📱 Sosyal medya standardı</h2><p class="not">Her paylaşım kendi sınıfında özgün olmalı; bir içerik yalnız bir kez sayılır.</p>${[
      ['🔁', 'Sınıf çevirmek sayılmaz', 'Story\'den reels yapmak, reels\'i ya da gönderiyi story\'de paylaşmak, aynı görsellerle karusel ↔ reels'],
      ['♻️', 'Tekrar sayılmaz', 'Aynı açıklama ya da görsel 30 gün içinde ikinci kez; ofisin, Umut Bey\'in, Makbule Hanım\'ın paylaşımının kopyası'],
      ['⏱', 'Günlük sınır', 'Story / post günde 2, içerik günde 1 sayılır. 5 story\'yi aynı anda atmak kotayı doldurmaz.'],
      ['🏠', 'Portföy', 'Aynı portföy haftada bir kez içerik sayılır; story\'si günde bir'],
      ['🎬', 'Reels ve karusel', 'Reels kendi çekiminiz, en az 15 sn. Karusel en az 3 kare; 2 kare gönderi sayılır.'],
      ['🤝', 'Ortak gönderi', 'İki danışmana yarım sayılır'],
      ['🔍', 'Denetim', 'Sistemin yakalayamadığı tekrarı yönetim haftalık denetimde geçersiz sayar.']
    ].map(([ik, a, b]) => `<div class="kysat"><span class="kyik">${ik}</span><div class="f"><b>${a}</b><small>${b}</small></div></div>`).join('')}</section>`;
  return `<header class="ust"><div><div class="alt">Kanıtı olmayan iş puan getirmez</div><h1>Yeni kayıt</h1></div></header><div class="tipler kytip">${tipler.map(([id, ad, alt, n]) => `<button data-tur="${id}" aria-pressed="${id === t}"><span class="kyik">${KY_IK[id]}</span><span class="f"><b>${ad}</b><small>${alt}</small>${n ? `<i>${n}</i>` : ''}</span></button>`).join('')}</div>${g}`;
}
function vTalep(k) {
  const L = S.talepler.filter(t => t.k === k);
  return `<header class="ust"><div><div class="alt">Site talepleri</div><h1>Talepler</h1></div></header>${L.length ? L.map(t => `<section class="kart"><div class="sb"><b>${esc(t.ad)}</b><small>${esc(t.tarih || '')}</small></div><p class="not">${esc(t.tur || '')}</p><p class="alinti">${esc(t.mesaj || '')}</p><div class="not">Telefon: <b>${esc(t.tel || '')}</b></div><button class="ana" data-ac="musteri">Müşteri Takip'e not düş</button></section>`).join('') : '<section class="kart"><p class="not">Sana atanmış talep yok. Site talepleri o haftanın havuz hakkı sahiplerine sırayla düşer.</p></section>'}`;
}
/* Yönetim ana sayfası (Umut 17.12 "bir broker için nasıl gözükmesi gerekiyorsa öyle yap"): danışman gözü listesi kaldırıldı.
   Sıra: haftanın ofis özeti → dikkat isteyenler → danışman tablosu → havuz hakları → müşteri takibi → duyuru. Yalnız 9 danışman sayılır (IDS). */
function vYonetim() {
  const wk = BU(), s = sonuc(wk), gs = sonuc(ekle(wk, -7));
  const top = (L, f) => L.reduce((t, o) => t + f(o), 0);
  const kayit = o => o.r.filter(x => x.t !== 'etki' && x.t !== 'yorum').length;
  const kalanGun = Math.max(0, 6 - ((yerel(simdi()).getUTCDay() + 6) % 7));
  const met = [
    ['İşlem', sayi(top(s.O, o => o.kapanis)), sayi(top(gs.O, o => o.kapanis)), top(s.O, o => o.surec) ? top(s.O, o => o.surec) + ' süreçte' : '', 'kapanis'],
    ['Yetki', top(s.O, o => o.yetki), top(gs.O, o => o.yetki), '', 'yetki'],
    ['Sunum', top(s.O, o => o.sunum), top(gs.O, o => o.sunum), '', 'sunum'],
    ['Kayıt', top(s.O, kayit), top(gs.O, kayit), '', 'kayit']
  ];
  /* dikkat isteyenler: yalnız gerçekten bakılması gereken şeyler */
  const uy = [];
  const bos = s.O.filter(o => !kayit(o));
  if (bos.length) uy.push(['kirmizi', 'Bu hafta hiç kaydı yok', bos.map(o => KISA(o.k)).join(', '), '']);
  const uzak = s.O.filter(o => kayit(o) && o.kota.filter(q => !q.ok).length >= 4);
  if (uzak.length) uy.push(['turuncu', 'Kotaya çok uzak', uzak.map(o => KISA(o.k)).join(', ') + (kalanGun ? ` · hafta bitimine ${kalanGun} gün` : ''), '']);
  const bek = S.kayitlar.filter(x => IDS.includes(x.k) && x.durum === 'bekliyor');
  if (bek.length) uy.push(['mavi', bek.length + ' kayıt belge kontrolü bekliyor', [...new Set(bek.map(x => KISA(x.k)))].join(', '), '']);
  const pay = typeof payUyari === 'function' ? payUyari() : null; if (pay) uy.unshift(pay);   // Umut 23.12: onay bekleyen paylaşımlar
  const tal = S.talepler.filter(t => !t.not);
  if (tal.length) uy.push(['turuncu', tal.length + ' site talebine henüz not düşülmedi', [...new Set(tal.map(t => KISA(t.k)))].join(', '), '<button class="link" data-ac="talepmasa">Talep Masası</button>']);
  if (typeof YT !== 'undefined' && YT.mt) { const g = YT.mt.reduce((t, x) => t + (x.geciken || 0), 0); if (g) uy.push(['turuncu', g + ' müşteri aramasının günü geçti', 'Müşteri takibi tablosunda danışman bazında', '']); }
  const sira = [...s.O].sort((a, b) => b.kota.filter(q => q.ok).length - a.kota.filter(q => q.ok).length || b.uretim - a.uretim || kayit(b) - kayit(a));
  const hucre = q => `<td class="${q.ok ? 'ok' : q.v === 0 ? 'sifir' : ''}">${q.v}/${q.h}</td>`;
  const hak = (x, kat) => x.hak[kat].length ? `<b>${esc(x.hak[kat].map(KISA).join(' / '))}</b>` : x.unvan[kat].length ? `<span>${esc(x.unvan[kat].map(KISA).join(' / '))}</span><small>${x.unvan[kat].every(k => Object.values(x.hak).some(h => h.includes(k))) ? 'başka kategoride hakkını aldı' : 'kota ya da şart eksik, hak yok'}</small>` : '<small>—</small>';
  const eksik = s.O.filter(o => !o.ortakOk);
  return `<header class="ust"><div class="kim">${FOTO(O.id, O.name, "buyuk")}<div><div class="alt">${haftaYaz(wk)} haftası · canlı</div><h1>Yönetim</h1></div></div></header>
  <div class="ypsol">
  <section class="kart ypozet"><div class="sb"><h2>Bu hafta ofis</h2><small>${kalanGun ? `Haftanın bitimine ${kalanGun} gün` : 'Haftanın son günü'}</small></div>
    ${ydOfisHalka(s, gs)}
    <div class="ypmet">${met.map(([ad, v, g, ek, m]) => `<div><span>${ad}</span><b class="num">${v}</b><small>${ek ? esc(ek) + ' · ' : ''}geçen hafta ${g}</small>${ydOfisSerisi(s, m)}</div>`).join('')}</div>
  </section>
  ${ydKart(s, `<div class="scroll"><table class="t ypt"><thead><tr><th scope="col">Danışman</th><th scope="col">Kota</th><th scope="col">Müşteri</th><th scope="col">Story</th><th scope="col">İçerik</th><th scope="col">FSBO</th><th scope="col">Gün</th><th scope="col">Üretim</th><th scope="col">Yetki</th><th scope="col">İşlem</th></tr></thead><tbody>
  ${sira.map(o => { const n = o.kota.filter(q => q.ok).length; return `<tr><th scope="row"><span class="ypad">${FOTO(o.k)}${esc(KISA(o.k))}</span></th><td class="ypk ${n === o.kota.length ? 'tam' : n === 0 ? 'yok' : ''}">${n}/${o.kota.length}</td>${o.kota.map(hucre).join('')}<td>${o.uretim}</td><td>${o.yetki}</td><td>${sayi(o.kapanis)}${o.surec ? ' +' + o.surec : ''}</td></tr>`; }).join('')}</tbody></table></div>`)}
  ${typeof yonetimTakipKart === 'function' ? yonetimTakipKart() : ''}
  ${typeof yonetimFsboKendiKart === 'function' ? yonetimFsboKendiKart() : ''}
  </div>
  <div class="ypsag">
  <section class="kart ypuyari"><h2>Dikkat isteyenler</h2>${uy.length ? uy.map(([r, a, b, ek]) => `<div class="ypu ${r}"><i aria-hidden="true"></i><div class="f"><b>${esc(a)}</b><small>${esc(b)}</small></div>${ek}</div>`).join('') : '<p class="not">Bugün dikkat isteyen bir şey yok.</p>'}</section>
  ${typeof yonetimKullanimKart === 'function' ? yonetimKullanimKart() : ''}
  ${typeof kisayolKart === 'function' ? kisayolKart() : ''}
  <section class="kart yphak"><h2>Havuz hakları</h2><p class="not">Kategori birincisi ortak kotayı da tutarsa hakkı alır; eşit birincilerin hepsi alır.</p><table class="t"><thead><tr><th scope="col">Kategori</th><th scope="col">Bu hafta kapansa</th><th scope="col">Geçen hafta</th></tr></thead><tbody>${['Islem', 'Portfoy', 'Uretim'].map(kat => `<tr><th scope="row">${KATAD[kat]}</th><td>${hak(s, kat)}</td><td>${hak(gs, kat)}</td></tr>`).join('')}</tbody></table></section>
  <section class="kart ypcar"><details><summary><b>Çarşamba hatırlatması</b><small>${eksik.length ? eksik.length + ' danışmana gidecek' : 'Herkes kotada'}</small></summary>${eksik.map(o => `<div class="satir"><div class="f"><b>${esc(KISA(o.k))}</b><small>Eksik: ${esc(eksikler(o).join(', '))}</small></div></div>`).join('')}</details></section>
  ${typeof yonetimDuyuruKart === 'function' ? yonetimDuyuruKart() : ''}
  </div>`;
}
const tumUyg = () => CEP_UYG.filter(g => !g.yon || (O && O.isAdmin)).map(g => ({ ...g, l: g.l.filter(u => !['finans', 'kibrisyon', 'sunumyon', 'egitimyon', 'donusum', 'rgetiri', 'tikanma', 'kalite', 'paylasim', 'ciro', 'puankural', 'ilansure', 'musteriver'].includes(u[0]) || (O && O.isAdmin && ['umut', 'makbule'].includes(O.id))) .filter(u => u[0] !== 'etap' || (typeof epYetkili === 'function' && epYetkili() && !S.goz)) }));
const IKON = {
  skart: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="9" r="2.5"/><path d="M8 15.5a4 4 0 0 1 8 0"/><path d="M15 19l2-2"/>',
  odeme: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
  kira: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  kapanis: '<path d="M20 6L9 17l-5-5"/>',
  satis: '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  hizmet: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  hesap: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0"/>',
  matbu: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>',
  musteri: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  takvim: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bildirim: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  posta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  dt: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  hbedel: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0"/>',
  satislist: '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  nstory: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  pgorsel: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  kartis: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0"/>',
  revy: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  ilanlink: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  karusel: '<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M3 7v10M21 7v10"/>',
  kart: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16a3 3 0 0 1 6 0M14 10h4M14 14h3"/>',
  yorum: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  kibris: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  kibrisburda: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  kibrislink: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  sunumyon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  musteriver: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M15 12h7M19 9l3 3-3 3"/>',
  donusum: '<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',
  rgetiri: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  tikanma: '<path d="M4 12h5l2-5 3 10 2-5h4"/>',
  paylasim: '<rect x="4" y="3" width="16" height="18" rx="4"/><path d="M8.5 12.2l2.4 2.4 4.8-5"/>',
  kalite: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
  ilansure: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  puankural: '<path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
  gelisim: '<path d="M3 17l6-6 4 4 8-8M14 7h7v7"/>',
  ciro: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  kibrisyon: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 11l2 2 4-4"/>',
  kibrispanel: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 11l2 2 4-4"/>',
  yoklama: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>',
  dtskor: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  skor: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  rehber: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7M12 17h0"/>',
  talepmasa: '<path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1 2h6l1-2h5"/>',
  fsbo: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1"/>',
  duyuru: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 8a5 5 0 0 1 0 8"/>',
  koc: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  finans: '<path d="M4 7h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11"/><circle cx="16" cy="13.5" r="1.3"/>',
  evrak: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  kariyer: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
  egitim: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v5"/>',
  egitimyon: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M10 8l4 2-4 2zM8 20h8"/>',
  ekran: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  yoklamasonuc: '<path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/>',
  sizden: '<path d="M4 5h16v11H8l-4 4z"/><path d="M12 13s-3-1.8-3-3.6A1.6 1.6 0 0 1 12 9a1.6 1.6 0 0 1 3 .4c0 1.8-3 3.6-3 3.6z"/>',
  gazete: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7M7 16h4"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
  oda: '<path d="M5 21V4a1 1 0 0 1 1-1h9l3 2v16"/><path d="M3 21h18M12 12h.01"/>',
  etap: '<path d="M3 21h18M5 21V8l5-3v16M10 21V5l9 4v12"/><path d="M13 11h3M13 15h3"/>',
  notal: '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M6 3v18M3 7h3M3 12h3M3 17h3M10 8h5M10 12h5"/>',
  dkoc: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M17.5 6.5L21 3M18 3h3v3"/>',
  icoc: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3"/><path d="M8 9.5l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L5 11.8l2-.3z"/>',
  smu: '<circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="5.8" r="2.6"/><circle cx="18" cy="18.2" r="2.6"/><path d="M8.3 10.8l7.4-3.7M8.3 13.2l7.4 3.7"/>',
  portal: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  tasarla: '<path d="M12 3a9 9 0 0 0 0 18c1.3 0 2-.8 2-1.8 0-1.2-1-1.6-1-2.7 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  astro: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><path d="M17 3l.7 1.8L19.5 5.5l-1.8.7L17 8l-.7-1.8-1.8-.7 1.8-.7z"/>',
  moral: '<path d="M4 5h16v11H9l-5 4z"/><path d="M12 13.2s-3-1.8-3-3.6A1.6 1.6 0 0 1 12 8.8a1.6 1.6 0 0 1 3 .8c0 1.8-3 3.6-3 3.6z"/>',
  yergoster: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
  foto: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>'
};
const VURGU = { odeme: 'r', kibrisburda: 'r', kapanis: 'k', musteri: 'k', notal: 'r', moral: 'k', dkoc: 'r', icoc: 'k', smu: 'r', tasarla: 'k', astro: 'a', egitim: 'r' };
window.cepKs = { tumUyg: () => tumUyg(), ikonIc: id => IKON[id] || IKON.evrak, vurgu: VURGU, ciz: () => ciz() };   // kisayol.js (Hızlı erişim) okur
const ikon = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[id] || IKON.evrak}</svg>`;
function vUyg() {
  return `<header class="ust"><div><div class="alt">Tek platform · her şey burada</div><h1>Uygulamalar</h1></div></header>${O && !O.isAdmin ? `<button class="pfkisa mkkisa" data-ac="moral"><span class="mkr"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON.moral}</svg></span><b>Psikoloğum</b><small>Zor bir günde konuşmak için, yalnız siz görürsünüz</small></button><button class="pfkisa dkkisa" data-ac="dkoc"><span class="dkr"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON.dkoc}</svg></span><b>Danışman Koçu</b><small>Bugün ne yapacağınız, kota, süreç soruları, itirazlara cevap, prova</small></button><button class="pfkisa ickisa" data-ac="icoc"><span class="icr"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON.icoc}</svg></span><b>İçerik Koçu</b><small>Bugün ne paylaşacağınız: story, Reels, gönderi ve hazır metin</small></button><button class="pfkisa smkisa" data-ac="smu"><span class="smr"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON.smu}</svg></span><b>Sosyal Medya Uzmanım</b><small>Hesap kurulumu, profil, çekim, fotoğraf ve yapay zekâ</small></button><button class="pfkisa tskisa" data-ac="tasarla"><span class="icr"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON.tasarla}</svg></span><b>RE/MAX ile Tasarla</b><small>Adınıza hazır sosyal medya, broşür, kartvizit ve sticker tasarımları</small></button><button class="pfkisa egkisa" data-ac="egitim"><span class="egr"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON.egitim}</svg></span><b>Eğitimlerim${typeof egBekleyen === 'function' && egBekleyen() ? ` <em class="egrozet">${egBekleyen()} bekliyor</em>` : ''}</b><small>Atanan eğitimler, izleme sayacı, tamamlayınca +4 puan</small></button><button class="pfkisa askisa" data-ac="astro"><span class="asr"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON.astro}</svg></span><b>Astroloğum</b><small>Burcunuz, yükseleniniz, haftanın yıldızları · eğlence amaçlı</small></button><button class="pfkisa" data-git="portfoy"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg></span><b>Portföyüm</b><small>Yetkilerin, gösterimler, mal sahibine rapor</small></button><button class="pfkisa" data-git="evrak"><span class="isr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span><b>Evrak Arşivim</b><small>Yetki, yer gösterme, kontrat, dekont</small></button><button class="pfkisa" data-git="islem"><span class="isr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg></span><b>İşlemlerim</b><small>Kaporadan tapuya adım adım</small></button><button class="pfkisa" data-git="takvimim"><span class="tkr"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg></span><b>Takvimim</b><small>Söyle, takvime yazsın</small></button><button class="pfkisa" data-ac="oda"><span class="tkr"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON.oda}</svg></span><b>Oda Rezervasyonu</b><small>Toplantı ya da nöbet odasını gün ve saatle ayırın</small></button><button class="pfkisa" data-git="mkap"><span class="isr"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3.5 6"/></svg></span><b>Müşterilerim</b><small>Kapanış müşterilerin, kira ve tahliye tarihleri, özel gün mesajı</small></button><button class="pfkisa" data-hmac="bos"><span class="hmr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/></svg></span><b>Hazır mesajlar</b><small>Tek dokunuşla kişiye özel WhatsApp</small></button><button class="pfkisa" data-git="hesap"><span class="hsr"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/></svg></span><b>Alıcı hesaplayıcı</b><small>Tapu harcı, masraf, kredi, bütçe</small></button><button class="pfkisa" data-git="bolge"><span class="bfr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span><b>Bölge fiyatı</b><small>Sahibinden ilanlarından m² fiyatı, ev ne eder?</small></button><button class="pfkisa" data-git="itiraz"><span class="itr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h0"/></svg></span><b>İtirazlara cevap</b><small>Danışman Koçu içinde: hizmet bedeli çok, kendim satarım…</small></button><button class="pfkisa" data-git="hafta"><span class="hfr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/></svg></span><b>Haftalık özet</b><small>Bu hafta ne yaptın, önümüzdeki 7 gün</small></button>` : ''}${S.goz ? `<section class="kart"><p class="not"><b>Önizlemede uygulamalar senin hesabınla açılır.</b> ${esc(KISA(S.goz))} bunları kendi adıyla açar; örneğin Kapanış'ta panel değil, doğrudan kendi kapanış formunu görür. Danışmanın şifresi olmadan onun hesabına girilemez.</p></section>` : ''}${tumUyg().map(g => `<section class="kart"><h2>${g.grup}</h2><div class="izgara">${g.l.map(([id, ad, alt]) => `<button class="uikon" data-ac="${id}" title="${esc(alt)}"><span class="${VURGU[id] || ''}">${ikon(id)}</span>${ad}</button>`).join('')}</div></section>`).join('')}<button class="kucukbtn" id="cikisBtn" type="button">Çıkış yap</button>`;
}
const NAVIK = { bugun: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', yaris: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>', kaydet: '<path d="M12 5v14M5 12h14"/>', talep: '<path d="M4 5h16v11H8l-4 4z"/>', kisi: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5"/>', uyg: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>' };
const navBtn = (id, ad, fab) => `<button data-git="${id}" aria-current="${S.sekme === id ? 'page' : 'false'}" class="${fab ? 'fab' : ''}">${fab ? `<span class="fabk"><img src="/assets/remax-balon-isaret.png" alt="" width="212" height="240"><i aria-hidden="true">+</i></span>` : `<svg viewBox="0 0 24 24" aria-hidden="true">${NAVIK[id === 'bugun' && O && O.isAdmin && !S.goz ? 'bugun' : id]}</svg>`}${ad}</button>`;
/* Geniş ekran (bilgisayar) yan menüsünün ek kısayolları ve kullanıcı satırı; telefonda CSS ile gizli. */
const NAVEK = [['portfoy', 'Portföyüm', '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'], ['mkap', 'Müşterilerim', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3.5 6"/>'], ['evrak', 'Evrak Arşivim', '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'], ['islem', 'İşlemlerim', '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>'], ['notal', 'Not Al', '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M6 3v18M3 7h3M3 12h3M3 17h3M10 8h5M10 12h5"/>'], ['takvimim', 'Takvimim', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'], ['mesaj', 'Hazır mesajlar', '<path d="M4 5h16v11H8l-4 4z"/>'], ['hafta', 'Haftalık özet', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>']];
function navGenis(kim) {
  const ek = kim ? `<div class="navek"><small>Kısayollar</small>${NAVEK.map(([id, ad, ik]) => `<button data-git="${id}" aria-current="${S.sekme === id ? 'page' : 'false'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ik}</svg>${ad}</button>`).join('')}</div>` : '';
  const ad = (S.goz && KISI[S.goz]) || O.name || '';
  return ek + `<div class="navkim">${FOTO(kim || O.id, ad)}<div><b>${esc(ad)}</b><small>${O.isAdmin && !S.goz ? 'Yönetici' : 'Danışman'}</small></div><button type="button" data-hcikis="1" title="Çıkış yap" aria-label="Çıkış yap" style="margin-left:auto;background:transparent;border:0;color:rgba(255,255,255,.7);padding:6px;cursor:pointer;display:flex;align-items:center"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg></button></div>`;
}
/* Bugün halkaları: dolarak açılır, rakam sayarak artar. Aynı değerler yeniden çizilince tekrar oynamaz. */
let sonAnim = '';
function halkaAnim() {
  const hs = [...document.querySelectorAll('#uyg .halka')];
  if (!hs.length) { sonAnim = ''; return; }
  const imza = S.sekme + '|' + (S.goz || '') + '|' + hs.map(h => h.querySelector('text').textContent).join(',');
  if (imza === sonAnim) return; sonAnim = imza;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  hs.forEach((h, i) => {
    const arc = h.querySelectorAll('circle')[1], t = h.querySelector('text');
    const son = arc.getAttribute('stroke-dasharray'), C = son.split(' ')[1], op = arc.getAttribute('stroke-opacity');
    const hedef = parseInt(t.textContent, 10) || 0, gec = 150 + i * 90, sure = 1100;
    arc.style.transition = 'none'; arc.setAttribute('stroke-dasharray', '0 ' + C); arc.setAttribute('stroke-opacity', '0'); t.textContent = '0';
    arc.getBoundingClientRect();
    requestAnimationFrame(() => {
      arc.style.transition = `stroke-dasharray ${sure}ms cubic-bezier(.22,.9,.3,1) ${gec}ms, stroke-opacity 0s ${gec}ms`;
      arc.setAttribute('stroke-dasharray', son); arc.setAttribute('stroke-opacity', op);
    });
    const bas = performance.now() + gec;
    const say = an => { const x = Math.min(1, Math.max(0, (an - bas) / sure)); t.textContent = String(Math.round(hedef * (1 - Math.pow(1 - x, 3)))); if (x < 1 && t.isConnected) requestAnimationFrame(say); };
    requestAnimationFrame(say);
  });
}
/* Şık geri düğmesi (Umut 15.12 "her sayfada şık bir geri butonu olmalı"): ana ekran dışındaki her ekranda,
   geldiğin ekrana döner; ekranların kendi geri bağlantıları da aynı görünüme getirilir. */
const EKRAN_AD = { isr: 'İlan süresi', pay: 'Paylaşım onayı', skart: 'Sahibinden Kartım', evrak: 'Evrak Arşivim', bugun: 'Bugün', yaris: 'Performans', kaydet: 'Kaydet', talep: 'Talepler', kisi: 'Kişiler', portfoy: 'Portföyüm', takvimim: 'Takvimim', mesaj: 'Hazır mesajlar', hesap: 'Hesaplayıcı', bolge: 'Bölge fiyatı', itiraz: 'İtirazlar', hafta: 'Haftalık özet', islem: 'İşlemlerim', mkap: 'Müşterilerim', mtak: 'Müşteri Takip', fin: 'Finans', kbyon: 'Kıbrıs sunumları', notal: 'Not Al', moral: 'Psikoloğum', dkoc: 'Danışman Koçu', icoc: 'İçerik Koçu', smu: 'Sosyal Medya Uzmanım', astro: 'Astroloğum', egitim: 'Eğitimlerim', egyon: 'Eğitimler', etap: 'Etap Mülk Sahipleri', oda: 'Oda Rezervasyonu', uyg: 'Uygulamalar' };
const GECMIS = [];
/* Umut 20.12 "sayfa yenilenince aynı sayfada kalsın, ana sayfaya dönüyor": açık ekran ve içinde açık uygulama bu sekmenin
   sessionStorage'ında tutulur. Yenileme (ve sürüm yenilemesi) aynı ekrana döner; Cep kapatılıp yeniden açılınca Bugün'den başlar. */
const EKRAN_V = 'cep_ekran_v1', UYG_V = 'cep_ekran_uyg_v1';
const YON_EKRAN = { fin: 1, kbyon: 1, snyon: 1, egyon: 1, atdon: 1, rgetir: 1, tkn: 1, kal: 1, pay: 1, cnk: 1, pkr: 1, isr: 1, mver: 1 };   // yalnız Umut ve Makbule
function ekranGeriYukle() {
  let e = null, u = null;
  try { e = JSON.parse(sessionStorage.getItem(EKRAN_V)); u = JSON.parse(sessionStorage.getItem(UYG_V)); } catch (x) {}
  if (!O || !e || e.id !== O.id || !e.s) return null;
  if (e.g && O.isAdmin && typeof KISI === 'object' && KISI && KISI[e.g]) S.goz = e.g;
  if (e.y) S.ysekme = e.y;
  const s = e.s;
  if (YON_EKRAN[s] && !(O.isAdmin && ['umut', 'makbule'].includes(O.id))) return null;
  if (s === 'etap' && !(typeof epYetkili === 'function' && epYetkili())) return null;
  S.sekme = s;
  try { if (s === 'kisi') { K.acik = null; K.yeni = false; kisiYukle(); } else if (s === 'portfoy') { PF.acik = null; PF.acikOfis = null; pfYukle(); } else if (s === 'takvimim') { TK.son = null; tkYukle(); } else if (s === 'oda') { OD.form = null; odYukle(); } else if (s === 'mtak' && typeof MT !== 'undefined') MT.acik = null; } catch (x) {}
  return u && u.id === O.id && u.u ? u.u : null;
}
const GERI_IK = '<span class="gk" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></span>';
function geriSus(kok) {
  if (!O || !kok) return;
  const i = GECMIS.lastIndexOf(S.sekme);
  if (i >= 0) GECMIS.length = i + 1; else { GECMIS.push(S.sekme); if (GECMIS.length > 20) GECMIS.shift(); }
  if (S.sekme !== 'bugun' && !(O.isAdmin && !S.goz && S.sekme === 'yaris') && !kok.querySelector('.kgeri')) {
    const once = GECMIS.length > 1 ? GECMIS[GECMIS.length - 2] : 'bugun';
    const ad = once === 'bugun' && O.isAdmin && !S.goz ? 'Yönetim' : (EKRAN_AD[once] || 'Geri');
    const h = `<div class="kgeri"><button class="link" data-git="${once}">${ad}</button></div>`, gb = kok.querySelector(':scope>.gozbant');
    if (gb) gb.insertAdjacentHTML('afterend', h); else kok.insertAdjacentHTML('afterbegin', h);
  }
  kok.querySelectorAll('.kgeri .link').forEach(b => { if (b.classList.contains('geri')) return; b.classList.add('geri'); b.innerHTML = GERI_IK + '<span>' + b.innerHTML.replace(/^\s*‹\s*/, '') + '</span>'; });
}
const NAVLOGO = '<button type="button" class="navlogo" data-git="bugun" data-anasayfa="1" aria-label="Ana sayfaya dön" title="Ana sayfa"></button>';
/* Umut 20.12 "cep e bildirim aboneliği yapalım": Cep ana ekranda ayrı uygulama olarak durur (iPhone'da her ana ekran
   uygulamasının bildirim izni ayrı). Bildirim bu telefonda kapalıysa Bugün'ün başında "Bildirimleri aç" bandı çıkar;
   dokununca portalın bildirim paneli (assets/bildirim.js) adı seçili açılır. "Sonra" 3 gün gizler. Önizlemede çıkmaz. */
const BLD_SONRA = 'cep_bld_sonra_v1';
function bldBant(kok) {
  if (S.sekme !== 'bugun' || S.goz || typeof window.bildirimAcikMi !== 'function' || window.bildirimAcikMi()) return;
  try { if (Date.now() - (+localStorage.getItem(BLD_SONRA) || 0) < 3 * 864e5) return; } catch (e) {}
  const h = kok.querySelector('header.ust'); if (!h) return;
  h.insertAdjacentHTML('afterend', '<section class="kart bldbant" role="region" aria-label="Bildirimler"><div><b>Bildirimler bu telefonda kapalı</b><small>Yeni müşteri, kapora ve hatırlatmalar telefona gelsin.</small></div><div class="bldbtn"><button type="button" class="ana" data-bldac="1">Bildirimleri aç</button><button type="button" class="link" data-bldsonra="1">Sonra</button></div></section>');
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-bldsonra]')) { try { localStorage.setItem(BLD_SONRA, String(Date.now())); } catch (x) {} ciz(); return; }
  if (!e.target.closest('[data-bldac]') || typeof window.bildirimPaneli !== 'function') return;
  // Paneldeki ad listesi Müşteri Takip adlarıdır ("İrem Tetik"): oturumdaki addan ilk ad + soyadla eşleştirilip seçili gelir
  try {
    if (O && O.name && !localStorage.getItem('bld_kisi')) {
      const p = String(O.name).toLocaleLowerCase('tr').split(/\s+/), bul = [...document.querySelectorAll('#bldKisi option')].map(o => o.value).find(v => { const q = v.toLocaleLowerCase('tr').split(/\s+/); return q[0] === p[0] && q[q.length - 1] === p[p.length - 1]; });
      if (bul) localStorage.setItem('bld_kisi', bul);
    }
  } catch (x) {}
  window.bildirimPaneli();
});
document.addEventListener('bildirimDegisti', () => { if (O) ciz(); });
function ciz() {
  if (window.HZ && HZ.surukle) { HZ.bekleyen = true; return; }   // kısayol sürüklenirken ekran yeniden çizilmez, bırakınca çizilir
  const kok = $('#uyg');
  document.body.classList.toggle('girisde', !O);
  if (!O && $('#girisForm')) return;   // PIN yazılırken arkada biten eski istek ekranı yeniden çizip rakamları silmesin (23.12)
  if (!O) { kok.innerHTML = vGiris(); $('#nav').innerHTML = ''; noktaCiz(); return; }
  if (yukleniyor && !IDS.length) { kok.innerHTML = `<header class="ust"><div><div class="alt">Yükleniyor…</div><h1>Merhaba${O.name ? ', ' + esc(O.name.split(' ')[0]) : ''}</h1></div></header><section class="kart iskelet"><i></i><i></i><i class="h"></i></section><section class="kart iskelet"><i></i><i></i><i></i></section>`; }
  else if (hata && !IDS.length) { kok.innerHTML = `<section class="kart" style="margin-top:40px"><p class="hata">${esc(hata)}</p><button class="ana" id="yenile">Yenile</button></section>`; }
  else if (O.isAdmin && S.goz) kok.innerHTML = `<div class="gozbant">👁 ${esc(KISI[S.goz] || S.goz)} gözüyle · önizleme <button type="button" id="gozKapat">Yönetime dön</button></div>` + ({ bugun: vBugun, yaris: vYaris, kaydet: vKaydet, talep: vTalep, kisi: vKisiler, portfoy: vPortfoy, takvimim: vTakvimim, mesaj: vMesaj, hesap: vHesap, bolge: vBolge, itiraz: vItiraz, hafta: vHafta, islem: vIslem, mkap: vMusterilerim, mtak: vMusteriTakip, fin: vFinans, kbyon: vKibrisYon, snyon: vSunumYon, atdon: vDonusum, kal: vKalite, pay: vPaylasim, rgetir: vReklamGetiri, tkn: vTikanma, cnk: vCiro, pkr: vPuanKural, isr: vIlanSure, gpl: vGelisim, mver: vMusteriVer, notal: vNotAl, moral: vMoral, dkoc: vKocum, icoc: vKocum, smu: vKocum, astro: vAstro, evrak: vEvrak, egitim: vEgitim, egyon: vEgitimYon, oda: vOda, etap: vEtap, skart: vSkart, uyg: vUyg }[S.sekme] || vBugun)(S.goz);
  else kok.innerHTML = (O.isAdmin && (S.sekme === 'bugun' || S.sekme === 'yaris')) ? vYonetim() : ({ bugun: vBugun, yaris: vYaris, kaydet: vKaydet, talep: vTalep, kisi: vKisiler, portfoy: vPortfoy, takvimim: vTakvimim, mesaj: vMesaj, hesap: vHesap, bolge: vBolge, itiraz: vItiraz, hafta: vHafta, islem: vIslem, mkap: vMusterilerim, mtak: vMusteriTakip, fin: vFinans, kbyon: vKibrisYon, snyon: vSunumYon, atdon: vDonusum, kal: vKalite, pay: vPaylasim, rgetir: vReklamGetiri, tkn: vTikanma, cnk: vCiro, pkr: vPuanKural, isr: vIlanSure, gpl: vGelisim, mver: vMusteriVer, notal: vNotAl, moral: vMoral, dkoc: vKocum, icoc: vKocum, smu: vKocum, astro: vAstro, evrak: vEvrak, egitim: vEgitim, egyon: vEgitimYon, oda: vOda, etap: vEtap, skart: vSkart, uyg: vUyg }[S.sekme] || vBugun)(O.id);
  bldBant(kok);
  geriSus(kok);
  if (typeof araSus === 'function') araSus(kok);   // Umut 15.12: Bugün'de sol üstte genel arama (ara.js)
  /* Umut 15.12 "logoya basınca ana sayfaya dönsün": başlıktaki Doğuş logosu düğme */
  kok.querySelectorAll('header.ust').forEach(h => { if (!h.querySelector('.ustlogo')) h.insertAdjacentHTML('beforeend', '<button type="button" class="ustlogo" data-git="bugun" data-anasayfa="1" aria-label="Ana sayfaya dön" title="Ana sayfa"></button>'); h.classList.add('logolu'); });
  const sf = $('#soyleFab'); if (sf) sf.hidden = !!(O.isAdmin || S.goz || (S.sekme === 'takvimim' && typeof TK !== 'undefined' && TK.form) || S.sekme === 'notal' || S.sekme === 'skart' || S.sekme === 'etap' || S.sekme === 'oda' || S.sekme === 'moral' || S.sekme === 'dkoc' || S.sekme === 'icoc' || S.sekme === 'smu' || S.sekme === 'astro');
  halkaAnim();
  ydAnim(kok);   // Yönetim › Danışmanlarım dolma efekti (danismanlarim.js)
  if (IDS.length) onYukle();
  const kim = (O.isAdmin && S.goz) || O.id;
  const yeni = S.talepler.filter(t => t.k === kim && !t.not).length;
  $('#nav').className = (O.isAdmin && !S.goz) ? 'iki' : '';
  document.body.dataset.ekran = (O.isAdmin && !S.goz && (S.sekme === 'bugun' || S.sekme === 'yaris')) ? 'yonetim' : S.sekme;
  try { sessionStorage.setItem(EKRAN_V, JSON.stringify({ id: O.id, s: S.sekme, y: S.ysekme, g: S.goz || null })); } catch (e) {}   // Umut 20.12: sayfa yenilenince aynı ekranda kalsın
  if (O.isAdmin && !S.goz) { $('#nav').innerHTML = NAVLOGO + (window.NAVARA || '') + [['bugun', 'Yönetim'], ['uyg', 'Uygulamalar']].map(([id, ad]) => navBtn(id, ad)).join('') + navGenis(); return; }
  $('#nav').innerHTML = NAVLOGO + (window.NAVARA || '') + [['bugun', 'Bugün'], ['yaris', 'Performans'], ['kaydet', 'Kaydet'], ['kisi', 'Kişiler' + (yeni ? ' (' + yeni + ')' : '')], ['uyg', 'Uygulamalar']].map(([id, ad]) => navBtn(id, ad, id === 'kaydet')).join('') + navGenis(kim);
}
/* --- uygulamayı cep içinde aç --- */
const CEP_TEMA = true;
// koyu ya da özel renkli tasarımlar temadan muaf, kendi görünümünde kalır (Umut 12.12: "postayı eskiye al")
// içinde tasarım/çıktı önizlemesi olan sayfalar: renk ve düğmeler Cep'e uyar, önizlemedeki yazı tipi ve logolara dokunulmaz
const TEMA_YALIN = ['karusel', 'kart', 'sizden', 'foto', 'video', 'gazete', 'nstory', 'pgorsel', 'kartis'];
const PIN_ALANLARI = ['#pin', '#pinIn', '#pinK', '#pinInput', '#pinGir', '#kapiPin', '#pnPin'];
function uygBul(id) { for (const g of CEP_UYG) for (const u of g.l) if (u[0] === id) return u; }
function ayniSrc(src) { const [yol, hash] = src.split('#'); return yol + (yol.includes('?') ? '&' : '?') + 'cep=1' + (hash ? '#' + hash : ''); }
/* hız: girişten sonra boşta, danışman uygulamalarının hafif sayfalarını önceden indir (ağır sayfalar ve veri tasarrufu hariç) */
const AGIR = ['karusel', 'gazete', 'sizden', 'video'];
let onYuklendi = false;
function onYukle() {
  if (onYuklendi) return; onYuklendi = true;
  const c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
  const calis = () => CEP_UYG.filter(g => !g.yon).forEach(g => g.l.forEach(u => {
    if (!u[3].startsWith('/') || AGIR.includes(u[0])) return;
    const href = ayniSrc(u[3]).split('#')[0], l = document.createElement('link');
    if (l.relList && l.relList.supports && l.relList.supports('prefetch')) { l.rel = 'prefetch'; l.as = 'document'; l.href = href; document.head.appendChild(l); }   // Android/Chrome
    else fetch(href).catch(() => {});   // iPhone/Safari: tarayıcı önbelleğini ısıtır (GitHub Pages 10 dk önbellekler)
  }));
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(calis, { timeout: 4000 });
}
function uygAc(id, eski) {
  const u = uygBul(id); if (!u) return;
  // Müşteri Takip Cep'in kendi ekranında açılır (Umut 15.12 "geç açılıyor, bizim webe gömelim"); eski sayfa "Klasik görünüm"le
  if (id === 'smu') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'smu'; ciz(); window.scrollTo(0, 0); return; }   // Sosyal Medya Uzmanım (Umut 20.12; kocum.js mod 'sosyal')
  if (id === 'icoc') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'icoc'; ciz(); window.scrollTo(0, 0); return; }   // İçerik Koçu (Umut 20.12; kocum.js mod 'icerik')
  if (id === 'dkoc') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'dkoc'; ciz(); window.scrollTo(0, 0); return; }   // Danışman Koçu Cep'in kendi ekranı (Umut 16.12)
  if (id === 'astro') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'astro'; ciz(); window.scrollTo(0, 0); return; }   // Astroloğum Cep'in kendi ekranı (Umut 16.12)
  if (id === 'moral') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'moral'; ciz(); window.scrollTo(0, 0); return; }   // Moral Koçu Cep'in kendi ekranı (Umut 16.12)
  if (id === 'etap') { if (!(typeof epYetkili === 'function' && epYetkili())) return; if ($('#cerceve').classList.contains('acik')) uygKapat(); EP.form = null; EP.imp = null; S.sekme = 'etap'; ciz(); window.scrollTo(0, 0); return; }   // Umut 19.12: Etap Mülk Sahipleri, yalnız Umut ve Evşen
  if (id === 'skart') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'skart'; ciz(); window.scrollTo(0, 0); return; }   // Umut 20.12: Sahibinden Kartım Cep'in kendi ekranı
  if (id === 'oda') { if ($('#cerceve').classList.contains('acik')) uygKapat(); OD.form = null; OD.acik = null; OD.son = ''; S.sekme = 'oda'; odYukle(true); ciz(); window.scrollTo(0, 0); return; }   // Oda Rezervasyonu (Umut 21.12, oda.js)
  if (id === 'notal') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'notal'; ciz(); window.scrollTo(0, 0); return; }   // Not Al Cep'in kendi ekranı (Umut 15.12)
  if (id === 'musteri' && !eski && typeof vMusteriTakip === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); if (typeof MT !== 'undefined') MT.acik = null; S.sekme = 'mtak'; ciz(); window.scrollTo(0, 0); return; }
  if (id === 'egitim' && O && O.isAdmin && !S.goz) id = 'egitimyon';   // yöneticide Eğitimlerim kartı atama ekranını açar
  if (id === 'egitim') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'egitim'; ciz(); window.scrollTo(0, 0); return; }   // Eğitimlerim Cep'in kendi ekranı (Umut 17.12)
  if ((id === 'finans' || (id === 'dt' && window.CEP_DT_ARSIV) || id === 'kibrisyon' || id === 'sunumyon' || id === 'egitimyon' || id === 'donusum' || id === 'tikanma' || id === 'kalite' || id === 'paylasim' || id === 'ciro' || id === 'puankural' || id === 'ilansure' || id === 'musteriver') && !(O && O.isAdmin && ['umut', 'makbule'].includes(O.id))) return;
  if (id === 'egitimyon' && typeof vEgitimYon === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'egyon'; ciz(); window.scrollTo(0, 0); return; }   // Umut 17.12: eğitim atama yalnız Umut ve Makbule   // Umut 15.12: Finans ve Kıbrıs müşteri listesi yalnız Umut ve Makbule
  if (id === 'musteriver' && typeof vMusteriVer === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'mver'; ciz(); window.scrollTo(0, 0); return; }   // Umut 16.12: Cep'ten danışmana müşteri verme
  if (id === 'rgetiri' && typeof vReklamGetiri === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'rgetir'; ciz(); window.scrollTo(0, 0); return; }   // Umut 20.12: sosyal medya yatırımı getirisi yalnız Umut ve Makbule
  if (id === 'donusum' && typeof vDonusum === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'atdon'; ciz(); window.scrollTo(0, 0); return; }   // Umut 16.12: atanan müşteri dönüşümü yalnız Umut ve Makbule
  if (id === 'tikanma' && typeof vTikanma === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'tkn'; ciz(); window.scrollTo(0, 0); return; }   // Umut 20.12: nerede tıkanıyor, yalnız Umut ve Makbule
  if (id === 'kalite' && typeof vKalite === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'kal'; ciz(); window.scrollTo(0, 0); return; }   // Umut 22.12: kalite göstergeleri (ilk dönüş, takip, sosyal etkileşim, FSBO), yalnız Umut ve Makbule
  if (id === 'paylasim' && typeof vPaylasim === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'pay'; payYukle(); ciz(); window.scrollTo(0, 0); return; }   // Umut 23.12: onaysız paylaşıma puan yazılmaz, yalnız Umut ve Makbule
  if (id === 'gelisim' && typeof vGelisim === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'gpl'; ciz(); window.scrollTo(0, 0); return; }   // Umut 20.12: danışmanın kendi gelişim planı
  if (id === 'ilansure' && typeof vIlanSure === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'isr'; ciz(); window.scrollTo(0, 0); return; }   // Umut 26.12: ilan numarasıyla ne zamandır ilanda
  if (id === 'puankural' && typeof vPuanKural === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'pkr'; ciz(); window.scrollTo(0, 0); return; }   // Umut 20.12: tek puan kaynağı, yalnız Umut ve Makbule
  if (id === 'ciro' && typeof vCiro === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'cnk'; ciz(); window.scrollTo(0, 0); return; }   // Umut 20.12: danışman başı ciro ve ofis net katkısı, yalnız Umut ve Makbule
  if (id === 'sunumyon' && typeof vSunumYon === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'snyon'; ciz(); window.scrollTo(0, 0); return; }   // Umut 16.12: sunum kayıtları yalnız Umut ve Makbule
  if (id === 'kibrisyon' && typeof vKibrisYon === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'kbyon'; ciz(); window.scrollTo(0, 0); return; }   // Umut 15.12: Finans yalnız Umut ve Makbule
  if (id === 'finans' && !eski && typeof vFinans === 'function') { if ($('#cerceve').classList.contains('acik')) uygKapat(); S.sekme = 'fin'; ciz(); window.scrollTo(0, 0); return; }   // Finans da Cep'in kendi ekranı (Umut 15.12 "her şey Cep'in kendi ekranı olsun")
  if (u[4] === 'yeni') { window.open(u[3], '_blank', 'noopener'); return; }   // kendi sitesi olan dış kartlar yeni sekmede açılır
  const ayni = u[3].startsWith('/');
  let src = u[3];
  if (ayni) { if (istenenYol) src = istenenYol; istenenYol = ''; src = ayniSrc(src); }
  else if (src.startsWith('https://script.google.com/') && O && O.token) src += '#cep=' + encodeURIComponent(O.token) + (CEP_TEMA ? '&tema=1' : '');   // Müşteri Takip: Cep oturumuyla girer
  $('#cBaslik').textContent = u[1] + (S.goz ? ' · senin hesabınla' : '');
  const f = $('#cIf'); f.dataset.ayni = ayni ? '1' : ''; f.dataset.uyg = id; f.src = src;
  $('#cerceve').classList.add('acik', 'yukle'); history.pushState({ uyg: id }, '');
  try { if (O) sessionStorage.setItem(UYG_V, JSON.stringify({ id: O.id, u: id })); } catch (x) {}
}
function uygKapat() { try { sessionStorage.removeItem(UYG_V); } catch (x) {} $('#cerceve').classList.remove('acik', 'yukle', 'bekle'); $('#cIf').src = 'about:blank'; if (typeof surumKontrol === 'function') setTimeout(surumKontrol, 400); }
window.addEventListener('popstate', () => { if ($('#cerceve').classList.contains('acik')) uygKapat(); });
$('#cGeri').addEventListener('click', uygKapat);
/* Kapanış, Matbu ve Yer Gösterme Cep'in kendi sayfalarıdır (Umut 25.12 "tek uygulama"): oturumu ve temayı kendileri okur (uyg-oturum.js), PIN yazılmaz */
const KENDI = ['kapanis', 'matbu', 'yergoster'];
window.cepUygAc = id => uygAc(id);
window.cepUygKapat = () => uygKapat();
window.cepOturumBitti = red => { uygKapat(); if (red) { if (typeof kyToast === 'function') kyToast('Oturumunuz bu ekranda doğrulanamadı. Çıkış yapıp yeniden girince düzelir.'); } else if (O) cikis(); };   // red: sunucu kabul etmedi; Cep oturumu kapatılmaz
$('#cIf').addEventListener('load', () => {
  const f = $('#cIf');
  $('#cerceve').classList.remove('yukle');
  if (!f.dataset.ayni || KENDI.includes(f.dataset.uyg)) return;
  let d; try { d = f.contentDocument; } catch (e) { return; } if (!d || !d.body) return;
  const st = d.createElement('style');
  st.textContent = 'a.geri-portal,a[href="/"],a[href="https://dogusportal.com/"],a[href="index.html"]{display:none!important}';
  d.head.appendChild(st);
  const nv = d.querySelector('.sk-nav,.tm-nav');   // aynı işin sayfaları (Masa, Evrak, Kontrat, Takip…) Cep sekmesi olur (Umut 25.12 "arkada uygulama bırakma")
  if (nv) { nv.classList.add('cep-sekme'); nv.querySelectorAll('a').forEach(a => { a.textContent = a.textContent.replace(/^[^\p{L}\d]+/u, ''); }); if (nv.querySelectorAll('a').length < 2) nv.remove(); }
  if (CEP_TEMA) {   // ortak tema: her uygulama Cep'le tek bütün (Umut 15.12); belgelere/çıktılara dokunmaz
    d.documentElement.classList.add('cep-tema'); d.documentElement.dataset.cepSayfa = f.contentWindow.location.pathname.replace(/^\/|\.html$/g, ''); d.documentElement.dataset.cepUyg = f.dataset.uyg === 'posta' ? 'posta-koyu' : f.dataset.uyg;   // Umut 15.12 "mail kısmı koyu olsun": Posta Cep'in koyu lacivert dilinde
    if (TEMA_YALIN.includes(f.dataset.uyg)) d.documentElement.classList.add('cep-yalin');
    [['https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap'], ['/cep/tema.css?v=10']].forEach(([h]) => { const l = d.createElement('link'); l.rel = 'stylesheet'; l.href = h; d.head.appendChild(l); });
  }
  let deneme = 0;
  const otoGiris = () => {
    for (const sel of d.querySelectorAll('select')) {
      const o = [...sel.options].find(o => o.text.trim() === O.name || o.value === O.name || o.value === O.id);
      if (o && sel.value !== o.value) { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    const km = d.getElementById('kimler');   /* Takvim + Posta: kişi seçici, cep oturumundaki kişiyi seç */
    if (km && !km.dataset.cep && km.querySelector('.kimSec')) {
      let b = km.querySelector(`.kimListe button[data-id="${O.id}"]`);
      if (!b) { km.querySelector('.kimSec').click(); b = km.querySelector(`.kimListe button[data-id="${O.id}"]`); }
      if (b) { b.click(); km.dataset.cep = '1'; }
    }
    for (const s of PIN_ALANLARI) {
      const i = d.querySelector(s);
      if (i && i.offsetParent !== null && !i.value && !i.dataset.cep) {
        i.dataset.cep = '1'; i.value = 'cep:' + O.token; i.dispatchEvent(new Event('input', { bubbles: true }));
        const fo = i.closest('form'), gb = d.getElementById('girBtn');
        if (gb) gb.click();
        else if (fo && fo.requestSubmit) fo.requestSubmit();
        else { const b = (i.closest('.kart,form,section,div') || d.body).querySelector('button'); if (b) b.click(); else ['keydown', 'keyup', 'keypress'].forEach(t => i.dispatchEvent(new KeyboardEvent(t, { key: 'Enter', keyCode: 13, which: 13, bubbles: true }))); }
        break;
      }
    }
    if (++deneme < 10) setTimeout(otoGiris, 400);
  };
  otoGiris();
});
/* --- olaylar --- */
const dosyaOku = f => new Promise((ok, red) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = red; r.readAsDataURL(f); });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tus) { tusBas(d.tus); return; }
  if (d.ac) { uygAc(d.ac); return; }
  if (d.goz) { S.goz = d.goz; S.sekme = 'bugun'; ciz(); window.scrollTo(0, 0); return; }
  if (b.id === 'gozKapat') { S.goz = null; S.sekme = 'bugun'; ciz(); window.scrollTo(0, 0); return; }
  if (d.fsbo && S.goz) { b.textContent = 'Önizleme: kayıt yapılmaz'; b.disabled = true; return; }
  if (d.git && $('#cerceve').classList.contains('acik')) uygKapat();   // Umut 15.12: uygulama açıkken yan menü çalışsın
  if (d.git) { S.sekme = d.git; if (d.ysek2) { S.ysekme = d.ysek2; BG_ACIK.ysira = true; } if (d.git === 'bugun' || d.git === 'yaris') veriAl(); if (d.git === 'kisi') { K.acik = null; K.yeni = false; kisiYukle(); } if (d.git === 'portfoy') { PF.acik = null; PF.acikOfis = null; pfYukle(); } if (d.git === 'takvimim') { TK.son = null; tkYukle(); } }
  else if (d.ysek) S.ysekme = d.ysek;
  else if (d.sturu) { $('#sTur').value = d.sturu; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); const em = document.querySelector('.kykaydet em'); if (em) em.textContent = d.sturu === 'kibris_sunum' ? '+8 puan' : '+10 puan'; return; }
  else if (d.tur) S.tur = d.tur;
  else if (b.id === 'cikisBtn') { cikisYap(); return; }
  else if (b.id === 'yenile') { veriAl(); return; }
  else if (d.fstakip) {
    if (S.goz) { b.textContent = 'Önizleme: kayıt yapılmaz'; b.disabled = true; return; }
    const ta = document.getElementById('fsnot-' + d.fstakip), uy = document.getElementById('fsuy-' + d.fstakip), not = (ta ? ta.value : '').replace(/\s+/g, ' ').trim();
    if (not.length < 10) { if (uy) { uy.textContent = 'Önce kısa bir takip notu yazın (en az 10 harf).'; uy.className = 'fsuyari hata'; } if (ta) ta.focus(); return; }
    b.disabled = true;
    const tf = (S.fsboTakip || []).find(x => x.id === d.fstakip) || {};
    const r = await kyDene('dt', 'cepFsboTakip', { ilan: d.fstakip, sonuc: d.sonuc, not }, 'FSBO takip: ' + (tf.baslik || d.fstakip)).catch(() => ({}));
    if (r.success) {
      const sim = r.t || fsSimdi(); tf.son = { s: d.sonuc, t: sim, n: not }; tf.gecmis = [...(tf.gecmis || []), { s: d.sonuc, t: sim, n: not }].slice(-6); S.fsboTakip = [tf, ...(S.fsboTakip || []).filter(x => x !== tf)];
      if (r.puan !== false) S.kayitlar.push({ id: r.id || ('fst' + Date.now()), k: O.id, t: 'musteri', o: 'musteri_not', ts: new Date().toISOString() });   // Umut 16.12: takip notu müşteri takip sayılır
      if (typeof kyToast === 'function') kyToast(r.puan === false ? 'Not kaydedildi. Bu ilana bugün zaten takip puanı aldınız.' : 'Takip notu kaydedildi · +1 müşteri takip');
    }
    else { b.disabled = false; if (uy) { uy.textContent = r.error || 'Kaydedilemedi, tekrar deneyin.'; uy.className = 'fsuyari hata'; } return; }
  }
  else if (d.fsbo) {
    b.disabled = true;
    const fi = (S.fsboListe || []).find(x => x.id === d.fsbo) || {};
    const r = await kyDene('dt', 'cepFsbo', { ilan: d.fsbo, sonuc: d.sonuc }, 'FSBO arama: ' + (fi.baslik || d.fsbo)).catch(() => ({}));
    if (r.success) {
      S.kayitlar.push({ id: r.id, k: O.id, t: 'fsbo', ts: new Date().toISOString(), ilan: d.fsbo });
      const fx = fi.id ? fi : ((S.fsboDusen || []).find(x => x.id === d.fsbo) || { id: d.fsbo, baslik: d.fsbo });
      const sim = fsSimdi();   // Umut 16.12: aranan ilan güncel listeden çıkar, "Aradığım ilanlar"a geçer
      S.fsboTakip = [{ ...fx, son: { s: d.sonuc, t: sim }, gecmis: [{ s: d.sonuc, t: sim }] }, ...(S.fsboTakip || []).filter(x => x.id !== d.fsbo)];
    }
    else { b.disabled = false; b.textContent = 'Tekrar dene'; return; }
  } else return;
  ciz(); if (d.git) window.scrollTo(0, 0);
});
/* Sunucu PIN'i onayladı. acik: ekran kasadan zaten açıldı; veri sessizce tazelenir, kişi başka ekrandaysa ya da yazıyorsa ekran yeniden çizilmez. */
async function girisTamam(r, pin, acik) {
  O = { id: r.id, name: r.name, isAdmin: !!r.isAdmin, token: r.token, exp: Date.now() + 30 * 864e5, v: 2, t: Date.now() }; onayT = O.t;
  try { localStorage.setItem('cep_pin_uz', String(pin.length)); localStorage.setItem(OT, JSON.stringify(O)); if (!O.isAdmin) localStorage.setItem('cep_son', JSON.stringify({ id: O.id, ad: O.name })); localStorage.setItem('cep_hz_kim', O.id); } catch (x) {}
  if (!acik) { S.sekme = 'bugun'; tkOnbellek(); }
  const v = r.veri && r.veri.success ? r.veri : null;
  if (v) { veriUygula(v); veriSakla(v); if (!acik || (S.sekme === 'bugun' && !$('#cerceve').classList.contains('acik'))) ciz(); }   // önce ekran, sonra diğer istekler
  if (istenenUyg) { const u = istenenUyg; istenenUyg = ''; uygAc(u); }
  kisiOnbellek(); kisiYukle(true); if (!acik) pfOnbellek(); pfYukle(true, true); if (acik || !v || !v.takvim) tkYukle(true); takvimHazirla();
  setTimeout(() => { if (O) KASA.kur(pin); }, acik ? 0 : 1500);   // PIN saklanmaz: hızlı giriş anahtarına çevrilip unutulur
  if (v) { if (v.hazir) setTimeout(veriSessiz, 3000); return; }
  if (acik) { veriSessiz(); return; }
  if (onbellekYukle()) ciz();
  await veriAl();
}
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (S.goz && f.id !== 'girisForm') { const m = f.querySelector('.mesaj'); if (m) { m.textContent = 'Önizleme: danışman gözüyle bakarken kayıt yapılmaz.'; m.className = 'mesaj hata'; } return; }
  const btn = f.querySelector('button[type=submit]'); if (btn) btn.disabled = true;
  const yaz = (id, m, iyi) => { const p = $(id); if (p) { p.textContent = m; p.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  try {
    if (f.id === 'girisForm') {
      const pin = $('#gPin').value.trim(); clearTimeout(pinZaman);
      if (pin.length < 4) { yaz('#gMesaj', 'PIN en az 4 hane'); return; }
      f.classList.add('bekle'); yaz('#gMesaj', 'Giriş yapılıyor…', 1);
      // veri: 1 → sunucu giriş cevabıyla birlikte Bugün verisini de yollar (ikinci istek beklenmez)
      const sor = fetch(API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action: 'cepGiris', pin, veri: 1, cihaz: cepCihaz() }) }).then(r => r.json());
      sor.catch(() => {});
      // Hızlı giriş: kasa bu PIN'le açılırsa ekran hemen gelir; aynı PIN'i sunucu arkadan onaylar
      let geldi = false; sor.then(() => { geldi = true; }, () => {});
      const ks = KASA.varMi() ? await KASA.ac(pin, Date.now() >= PIN_DEGISIM ? PIN_DEGISIM : 0) : null;
      if (ks && !geldi) {
        ks.yaz(); O = ks.o; delete O.pin; onayT = ks.onay; const acik = O;
        try { localStorage.setItem(OT, JSON.stringify(O)); localStorage.setItem('cep_pin_uz', String(pin.length)); } catch (x) {}
        S.sekme = 'bugun'; tkOnbellek(); pfOnbellek(); onbellekYukle(); ciz();
        let r; try { r = await sor; } catch (x) { if (O === acik) KASA.kur(pin); return; }   // internet yok: eldeki veriyle açık kalır, sunucu istekleri zaten oturumu denetler
        if (O !== acik) { if (!r.success || r.id !== acik.id) KASA.sil(); return; }   // bu arada çıkış yapılmış
        if (!r.success || r.id !== acik.id) { KASA.sil(); cikis(); try { localStorage.removeItem('cep_pin_uz'); } catch (x) {} yaz('#gMesaj', r.error || 'Hatalı PIN'); return; }
        girisTamam(r, pin, true); return;
      }
      const r = await sor;
      if (!r.success) { try { localStorage.removeItem('cep_pin_uz'); } catch (x) {} f.classList.remove('bekle'); $('#gPin').value = ''; noktaCiz(); yaz('#gMesaj', r.error || 'Hatalı PIN'); return; }
      KASA.sil(); await girisTamam(r, pin, false); return;
    }
    if (f.id === 'yetkiForm') {
      const dosya = $('#yDosya').files[0]; if (!dosya) return;
      yaz('#yMesaj', 'Claude kontrol ediyor, 1 dakika sürebilir…', 1);
      const r = await api('cepYetki', { yetkiAdi: $('#yAd').value.trim(), ad: dosya.name, dosya: await dosyaOku(dosya) });
      if (!r.success) { yaz('#yMesaj', r.error || 'Kabul edilmedi'); return; }
      yaz('#yMesaj', 'Yetki kabul edildi.', 1); f.reset(); kyTemizle(f); veriAl();
    }
  } catch (x) { yaz(f.id === 'girisForm' ? '#gMesaj' : '#yMesaj', 'Bağlantı hatası, tekrar dene.'); }
  finally { if (btn) btn.disabled = false; }
});
if (O) { onbellekYukle(); kisiOnbellek(); pfOnbellek(); tkOnbellek(); }
let acikUyg = ekranGeriYukle();
/* dogusportal.com/cep/?uyg=kapanis: uygulamayı doğrudan açar (eski adresler ve bildirimler buraya gelir); giriş yoksa PIN'den sonra açılır */
if (!uygBul(istenenUyg)) istenenUyg = '';
if (istenenUyg && O) { acikUyg = istenenUyg; istenenUyg = ''; }
ciz(); if (O) { veriAl(); takvimHazirla(); if (eskiPin) setTimeout(() => { if (O) KASA.kur(eskiPin); eskiPin = ''; }, 3000); }
if (acikUyg) uygAc(acikUyg);
/* sürüm kontrolü: yeni sürüm yayınlandıysa (dosya ?v= numaraları değiştiyse) kendini yeniler; uygulama açıkken ya da PIN yazılırken beklemez, sonra dener */
const SURUM_RE = /\/cep\/[a-z]+\.(?:js|css)\?v=\d+/g;
const surumImza = t => (t.match(SURUM_RE) || []).sort().join('|');
let surumSon = 0;
async function surumKontrol() {
  if (Date.now() - surumSon < 60000) return; surumSon = Date.now();
  try {
    const r = await fetch('/cep/?s=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
    const yeni = surumImza(await r.text()), simdi = surumImza(document.documentElement.outerHTML);
    if (!yeni || yeni === simdi) return;
    if ($('#cerceve').classList.contains('acik') || document.body.classList.contains('egacik') || document.activeElement === $('#gPin')) { surumSon = 0; return; }   // eğitim videosu açıkken de yenilenmez
    if (sessionStorage.getItem('cep_surum') === yeni) return;   // aynı sürüm için tekrar tekrar yenileme yapma
    sessionStorage.setItem('cep_surum', yeni);
    location.replace('/cep/?s=' + Date.now());
  } catch (e) {}
}
setTimeout(surumKontrol, 1500);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') surumKontrol(); });
}

/* Hesap menüsü (Umut 15.12 "sol köşede resim var ya oraya bir çıkış yap"): başlıktaki fotoğrafa ya da geniş ekranda
   yan menüdeki kullanıcı satırına dokununca ad + Çıkış yap. */
document.addEventListener('click', e => {
  const h = document.getElementById('hesapMenu');
  if (h && (e.target.closest('[data-hmkapat]') || e.target === h)) { h.remove(); return; }
  if (h && e.target.closest('#hesapCikis')) { h.remove(); cepCikisYap(); window.scrollTo(0, 0); return; }
  if (h && e.target.closest('#hesapTemizle')) { h.remove(); cepCikisYap(true); window.scrollTo(0, 0); return; }
  if (e.target.closest('[data-hcikis]')) { if (h) h.remove(); cepCikisYap(); window.scrollTo(0, 0); return; }
  const O = window.cepOturum && window.cepOturum();   // bu dinleyici kabuk bloğunun dışında: O yoktu, her tıklamada hata veriyordu
  if (!O || h || !e.target.closest('header.ust .kim .av, .navkim')) return;
  const ad = (S.goz && KISI[S.goz]) || O.name || '';
  const m = document.createElement('div'); m.id = 'hesapMenu';
  m.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(14,27,51,.35);display:flex;align-items:flex-end;justify-content:center;padding:16px';
  m.innerHTML = `<div class="kart" role="dialog" aria-label="Hesap" style="width:100%;max-width:420px;margin:0 0 env(safe-area-inset-bottom);display:flex;flex-direction:column;gap:10px">
    <div style="display:flex;align-items:center;gap:12px">${FOTO(O.id, O.name)}<div><b>${esc(O.name || '')}</b><br><small class="not">${O.isAdmin ? 'Yönetici' : 'Danışman'}${S.goz ? ' · ' + esc(ad) + ' gözüyle' : ''}</small></div></div>
    <button class="ana" id="hesapCikis" type="button" style="background:#C81E2A">Çıkış yap</button>
    <button class="ana ikincil" id="hesapTemizle" type="button">Çıkış yap ve bu cihazdan verileri sil</button>
    <small class="not">Normal çıkışta ilk ekranların verisi bu cihazda PIN'le şifreli kalır, giriş hızlı olur. Cihaz ortak kullanılıyorsa ikinci seçenek önerilir.</small>
    <button class="ana ikincil" type="button" data-hmkapat="1">Vazgeç</button></div>`;
  document.body.appendChild(m);
});
