/**
 * Ofis TV'leri sabah düzeni — Google Apps Script (GitHub zamanlamasından daha güvenilir).
 *   Toplantı Odası + Nöbet Odası → YouTube'da 4K şömine
 *   Ana salon 65" (Ofis Giriş)    → Skorbord, tam ekran
 * Ekranlar sunucusunu (ekranlar.html'in kullandığı) çağırır. 10 dakikada bir çalışır; yalnız sabah
 * penceresinde iş yapar, o gün zaten ayarlanmış TV'ye dokunmaz (sunucu kaydına bakar).
 *
 * Kurulum (bir kez):
 *   1) Proje Ayarları › Komut dosyası özellikleri › EKRAN_PIN = broker PIN'i
 *   2) Üstten "kur" işlevini seçip Çalıştır, izin ver.
 */
var API = 'https://script.google.com/macros/s/AKfycbzWtvlQxgUzeFeVWc2EeKqEqaySI7ynUluRkQHqgF6WfHbUKpyD93KMwOKxisocHPm6/exec';
var VIDEO = 'https://www.youtube.com/watch?v=v2Z0Lb7UGD4';   // Cozy Fireplace 4K (12 saat)
var BASLIK = 'Şömine 4K';
var SOMINE = ['toplantı', 'nöbet'];
var SKORBORD = ['65', 'giriş'];
// İstanbul saatiyle pencere: hafta içi 09:03–11:00, hafta sonu 10:03–12:00
var PENCERE = { hafta: ['09:03', '11:00'], haftaSonu: ['10:03', '12:00'] };

function kur() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sabah').timeBased().everyMinutes(10).create();
  if (!pin_()) throw new Error('Önce Proje Ayarları › Komut dosyası özellikleri › EKRAN_PIN ekleyin');
  var d = api_({ islem: 'durum' });
  Logger.log('Kuruldu. TV\'ler: ' + d.tvler.map(function (t) { return t.ad; }).join(', '));
}

function sabah() { calis_(false); }
function simdiDene() { calis_(true); }   // pencere dışında elle denemek için (bugün yapılmış TV'yi atlar)
function zorlaDene() { calis_(true, true); }   // her şeyi baştan yapar (deneme)

function pin_() { return PropertiesService.getScriptProperties().getProperty('EKRAN_PIN') || ''; }

function api_(govde) {
  govde.pin = pin_();
  var r = UrlFetchApp.fetch(API, { method: 'post', payload: JSON.stringify(govde), contentType: 'text/plain', muteHttpExceptions: true, followRedirects: true });
  var d = JSON.parse(r.getContentText());
  if (d.yetki === false) throw new Error('PIN kabul edilmedi (EKRAN_PIN)');
  if (!d.ok) throw new Error(d.hata || 'Bilinmeyen hata');
  return d;
}

function pencerede_() {
  var tz = 'Europe/Istanbul', now = new Date();
  var gun = Number(Utilities.formatDate(now, tz, 'u'));   // 1=Pzt … 7=Paz
  var s = Utilities.formatDate(now, tz, 'HH:mm');
  var p = gun >= 6 ? PENCERE.haftaSonu : PENCERE.hafta;
  return s >= p[0] && s < p[1];
}

function kucuk_(s) { return String(s || '').toLocaleLowerCase('tr'); }

function bugunYapildi_(log, tv, ifade) {
  var bugun = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd');
  return (log || []).some(function (l) {
    return String(l.t).slice(0, 10) === bugun && String(l.ne).indexOf(tv.ad) >= 0 && String(l.ne).indexOf(ifade) >= 0;
  });
}

function somine_(tv) {
  for (var i = 0; i < 50; i++) {
    var d = api_({ islem: 'ytHazir', tv: tv.id });
    if (d.durum === 'hazir') { api_({ islem: 'ytGonder', tv: tv.id, baglanti: VIDEO, baslik: BASLIK }); return; }
    Utilities.sleep(2000);
  }
  throw new Error('YouTube hazır olmadı');
}

function skorbord_(tv, log) {
  // 65" kilitli skorbord: tarayıcının ana sayfası skorbord. Sunucu bu sabah skorbordu zaten açtıysa
  // tarayıcıyı yeniden başlatmaz (açık sayfayı bozmasın), yalnız tam ekran tuşunu bir kez gönderir.
  var acildi = bugunYapildi_(log, tv, 'skorbord');
  for (var i = 0; i < 12; i++) {
    var t = api_({ islem: 'durum' }).tvler.filter(function (x) { return x.id === tv.id; })[0];
    if (t && t.acik) break;
    if (i % 4 === 0) api_({ islem: 'komut', tv: tv.id, ne: 'ac' });
    Utilities.sleep(5000);
    if (i === 11) throw new Error('TV açılmadı');
  }
  if (!acildi) { Utilities.sleep(10000); api_({ islem: 'komut', tv: tv.id, ne: 'skorbord' }); }
  Utilities.sleep(25000);
  api_({ islem: 'komut', tv: tv.id, ne: 'tamEkran' });
}

function calis_(zorla, hepsi) {
  if (!zorla && !pencerede_()) return;
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    var durum = api_({ islem: 'durum' });
    var tvler = durum.tvler || [];
    var bul = function (k) { return tvler.filter(function (t) { return k.some(function (w) { return kucuk_(t.ad).indexOf(w) >= 0; }); }); };
    var somTv = bul(SOMINE), skorTv = bul(SKORBORD).filter(function (t) { return somTv.indexOf(t) < 0; });
    somTv.forEach(function (tv) {
      if (!hepsi && bugunYapildi_(durum.log, tv, BASLIK)) return;
      try { somine_(tv); Logger.log(tv.ad + ': şömine ✓'); } catch (e) { Logger.log(tv.ad + ': ' + e.message); }
    });
    skorTv.forEach(function (tv) {
      if (!hepsi && bugunYapildi_(durum.log, tv, 'tam ekran')) return;
      try { skorbord_(tv, durum.log); Logger.log(tv.ad + ': skorbord tam ekran ✓'); } catch (e) { Logger.log(tv.ad + ': ' + e.message); }
    });
  } finally { lock.releaseLock(); }
}
