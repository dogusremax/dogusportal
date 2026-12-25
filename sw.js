// Doğuş Portal servis çalışanı: telefon bildirimleri + Doğuş Cep'in hızlı açılışı (Umut 25.12.2026).
// Sayfalar ağdan gelir; yalnız adresinde sürüm numarası (?v=) olan /cep/ ve /assets/ dosyaları telefondan açılır (aşağıda "HIZLI AÇILIŞ").
// Gelen veri (Firebase üzerinden, dogus-whatsapp-service / Bildirim.js): {data:{baslik, metin, link, etiket, bid?, kim?}}
// hid, sayi: Bildirimlerim kutusundaki kayıt ve okunmamış sayısı (ana ekran simgesinde rozet).
// Elle gönderilen bildirimde (bid, kim dolu) telefona ulaştığı ve dokunulduğu Bildirim.js'e bildirilir (action=bildirimIz).
const WA = 'https://script.google.com/macros/s/AKfycbwqxxXftJ_b1TrF_GFYfus6dtBe6lp4gDWTZVl9QuXAjYxjHfSvl2Ni_X3mJKm6zAss_w/exec';
function iz(olay, d) {
  if (!d || !d.bid || !d.kim) return Promise.resolve();
  return fetch(WA, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ action: 'bildirimIz', olay, bid: d.bid, kim: d.kim }) }).catch(() => {});
}
function rozet(n) {
  n = Number(n) || 0;
  try { if (self.navigator.setAppBadge) return (n > 0 ? self.navigator.setAppBadge(n) : self.navigator.clearAppBadge()).catch(() => {}); } catch (e) {}
  return Promise.resolve();
}
// Bildirime dokununca Bildirimlerim kutusunda okundu sayılır, rozet güncellenir
function okundu(d) {
  if (!d || !d.hid) return Promise.resolve();
  const p = new URLSearchParams({ action: 'bildirimOkundu', hid: d.hid });
  return fetch(WA, { method: 'POST', body: p }).then(r => r.json()).then(j => { if (j && j.ok) return rozet(j.okunmamis); }).catch(() => {});
}
self.addEventListener('install', () => self.skipWaiting());

/* HIZLI AÇILIŞ: sürüm numaralı Cep dosyaları (kod, stil, Kapanış / Matbu / Yer Gösterme sayfaları) telefonda saklanır ve oradan hemen açılır.
   Yeni sürüm numarası yeni dosya demektir, eskisi silinir. Numara değişmeden yapılan düzeltme de kaçmaz: 10 dakikadan eski kopya
   kullanılırken arkada tazelenir. Müşteri verisi, sunucu cevapları ve sürümsüz sayfalar burada saklanmaz. */
const DEPO = 'cep-dosya-1', TAZE = 600000;
function saklanir(req) {
  if (req.method !== 'GET' || req.headers.has('range')) return false;
  const u = new URL(req.url);
  return u.origin === self.location.origin && /^\/(cep|assets)\//.test(u.pathname) && u.searchParams.has('v');
}
async function indirSakla(url, eski) {
  const r = await fetch(url, eski ? { cache: 'no-cache' } : {});
  if (r.ok && !r.redirected && r.type === 'basic') {
    const govde = await r.clone().blob(), bas = new Headers(r.headers); bas.set('x-saklandi', String(Date.now())); bas.delete('content-encoding'); bas.delete('content-length');
    try {
      const d = await caches.open(DEPO), yol = new URL(url).pathname;
      await d.put(url, new Response(govde, { status: 200, headers: bas }));
      for (const k of await d.keys()) if (k.url !== url && new URL(k.url).pathname === yol) await d.delete(k);
    } catch (e) {}   // yer yoksa saklanmaz, dosya yine ağdan gelir
  }
  return r;
}
self.addEventListener('fetch', event => {
  if (!saklanir(event.request)) return;
  const url = event.request.url.split('#')[0];
  event.respondWith((async () => {
    let k = null; try { k = await (await caches.open(DEPO)).match(url); } catch (e) {}
    if (!k) { const is = indirSakla(url); event.waitUntil(is.catch(() => {})); return is; }
    if (Date.now() - Number(k.headers.get('x-saklandi') || 0) > TAZE) event.waitUntil(indirSakla(url, true).catch(() => {}));
    return k;
  })());
});
// Yayından önce açılmış, yenilenmemiş eski ana sayfayı (Umut 23.12) bir kez yeniden yükler; index.html onu Doğuş Cep'e geçirir.
// Cep de adres çubuğunda "/" gösterir: Cep sayfaları (cep/kabuk.js) "cep mi" sorusuna cevap verir, onlara ve ?portal sekmesine dokunulmaz.
function cepMi(c) {
  return new Promise(coz => {
    const k = new MessageChannel(), z = setTimeout(() => coz(false), 1500);
    k.port1.onmessage = () => { clearTimeout(z); coz(true); };
    c.postMessage({ tur: 'cepMi' }, [k.port2]);
  });
}
async function eskiSayfayiGecir() {
  const liste = await self.clients.matchAll({ type: 'window' });
  await Promise.all(liste.map(async c => {
    const u = new URL(c.url);
    if (c.frameType === 'nested' || !/^\/(index\.html)?$/.test(u.pathname) || /[?&]portal\b/.test(u.search)) return;
    if (await cepMi(c)) return;
    c.navigate('/?yeni=' + Date.now()).catch(() => {});   // BEKLENMEZ: gezinme etkinleşmenin bitmesini bekler, beklenirse ikisi birbirini kilitler
  }).map(p => p.catch(() => {})));
}
self.addEventListener('activate', event => event.waitUntil(self.clients.claim().then(eskiSayfayiGecir)));

self.addEventListener('push', event => {
  let d = {};
  try { const j = event.data ? event.data.json() : {}; d = j.data || j.notification || j; } catch (e) {}
  event.waitUntil(Promise.all([iz('ulasti', d), d.sayi ? rozet(d.sayi) : null, self.registration.showNotification(d.baslik || d.title || 'RE/MAX Doğuş', {
    body: d.metin || d.body || '',
    icon: '/assets/app-ikon-192.png',
    badge: '/assets/app-ikon-192.png',
    tag: d.etiket || undefined,
    renotify: !!d.etiket,   // aynı türden yeni bildirim de sesle uyarsın
    silent: false,
    data: { link: d.link || '', bid: d.bid || '', kim: d.kim || '', hid: d.hid || '', kart: d.kart || '',
      baslik: d.baslik || d.title || '', metin: d.metin || d.body || '' }
  })]));
});

// Dış site linki (ör. sahibinden ilanı) iPhone'da ana ekran uygulamasından doğrudan açılmıyor, dokunuş boşa gidiyordu.
// Bu yüzden önce portalda ac.html açılır: bildirimin kendisi + "İlanı aç" düğmesi + Bildirimlerim.
// Linksiz bildirim (ör. günlük özet, Meta şablon haberi) Bildirimlerim'de kendisi vurgulu, tam metniyle açılır.
function acilacak(d) {
  // Kartlı bildirim: kart bilgisi linkte gider, sayfa sunucuyu beklemeden kartı hemen gösterir
  if (d && d.kart && d.hid) return new URL('bildirimlerim.html?h=' + encodeURIComponent(d.hid) + '#k=' + encodeURIComponent(d.kart), self.registration.scope).href;
  if (!(d && d.link) && d && d.hid) return new URL('bildirimlerim.html?h=' + encodeURIComponent(d.hid) + '&cb=' + Date.now(), self.registration.scope).href;
  const link = (d && d.link) || self.registration.scope;
  let u; try { u = new URL(link, self.registration.scope); } catch (e) { return self.registration.scope; }
  if (u.origin === self.location.origin) return u.href;
  const q = new URLSearchParams({ u: u.href, b: (d && d.baslik) || '', m: (d && d.metin) || '', cb: Date.now() });
  return new URL('ac.html?' + q, self.registration.scope).href;
}
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const d = event.notification.data || {};
  const link = acilacak(d);
  // Pencereyi hemen aç (iz/okundu istekleri beklenmez; iOS geç açılan pencereyi engelleyebiliyor)
  const ac = link === self.registration.scope
    ? self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
        const acik = list.find(c => c.url.startsWith(self.registration.scope));
        return acik ? acik.focus() : self.clients.openWindow(link);
      })
    : self.clients.openWindow(link);
  event.waitUntil(Promise.all([ac.catch(() => {}), iz('dokundu', d), okundu(d)]));
});
