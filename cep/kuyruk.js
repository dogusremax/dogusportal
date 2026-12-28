/* Doğuş Cep · İnternetsiz kayıt (Umut 13.12 "hepsi"): sahada çekmeyen yerde müşteri notu, yeni kişi, takvim ve
   FSBO arama sonucu kaybolmaz. İstek ağ hatasıyla düşerse telefonda (localStorage) sıraya girer, bağlantı gelince
   sırayla gönderilir. Yalnız ağ hatasında sıraya alınır; sunucu "hayır" derse kayıt danışmana gösterilir.
   Fotoğraf/PDF yüklemeleri (sunum, yetki) sıraya alınmaz: dosya telefonda saklanamayacak kadar büyük olabilir. */
const KY_ANAHTAR = 'cep_kuyruk_v1';
const KY = { gonderiyor: false };
const kyOku = () => { try { return JSON.parse(localStorage.getItem(KY_ANAHTAR) || '[]'); } catch (e) { return []; } };
const kyYaz = L => { try { localStorage.setItem(KY_ANAHTAR, JSON.stringify(L)); } catch (e) {} };
const kyBenim = () => kyOku().filter(x => CO() && x.uid === CO().id);
const kyAgYok = z => !navigator.onLine || z instanceof TypeError;
const KY_CAGRI = { mt: (f, v) => mtApi(f, v), tk: (f, v) => tkApi(f, v), dt: (f, v) => pfApi(f, v) };
function kyEkle(api, fn, veri, etiket) {
  const L = kyOku(); L.push({ id: 'ky_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), uid: CO().id, api, fn, veri, etiket: String(etiket || '').slice(0, 80), t: Date.now(), dene: 0, hata: '' });
  kyYaz(L);
}
function kyToast(m) {
  let t = document.getElementById('kyToast');
  if (!t) { t = document.createElement('div'); t.id = 'kyToast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = m; t.className = 'goster'; clearTimeout(KY.tt); KY.tt = setTimeout(() => { t.className = ''; }, 4200);
}
/* Yazma çağrısı: ağ yoksa sıraya al ve "kaydedildi" gibi davran ({kuyruk:true}). */
async function kyDene(api, fn, veri, etiket) {
  if (navigator.onLine) {
    try { return await KY_CAGRI[api](fn, veri); }
    catch (z) { if (!kyAgYok(z)) throw z; }
  }
  kyEkle(api, fn, veri, etiket);
  kyToast('İnternet yok. Kayıt telefonda saklandı, bağlantı gelince kendiliğinden gönderilecek.');
  if (S.sekme === 'bugun') setTimeout(ciz, 0);
  return { ok: true, success: true, kuyruk: true };
}
async function kyGonder() {
  if (KY.gonderiyor || !CO() || !navigator.onLine) return;
  const ben = kyBenim().filter(x => x.dene < 3); if (!ben.length) return;
  KY.gonderiyor = true; let mt = 0, tk = 0, gitti = 0;
  try {
    for (const x of ben) {
      let r;
      try { r = await KY_CAGRI[x.api](x.fn, x.veri); }
      catch (z) { if (kyAgYok(z)) break; r = { hata: 'Sunucu cevap vermedi' }; }
      const L = kyOku(), i = L.findIndex(y => y.id === x.id); if (i < 0) continue;
      if (r && (r.ok || r.success)) {
        L.splice(i, 1); gitti++; if (x.api === 'mt') mt++; if (x.api === 'tk') tk++;
        if (x.api === 'tk' && x.veri.islem === 'ekle' && x.veri.bitti && r.id) tkApi('cepTakvimYaz', { islem: 'bitti', id: r.id, deger: true }).catch(() => {});
      } else { L[i].dene++; L[i].hata = (r && (r.hata || r.error)) || 'Kaydedilemedi'; }
      kyYaz(L);
    }
  } finally { KY.gonderiyor = false; }
  if (gitti) {
    kyToast(gitti === 1 ? 'Bekleyen kayıt gönderildi ✓' : `Bekleyen ${gitti} kayıt gönderildi ✓`);
    if (mt && typeof kisiYukle === 'function') kisiYukle(true);
    if (tk && typeof tkYukle === 'function') tkYukle(true);
  }
  ciz();
}
/* Bugün: bekleyen kayıtlar / internet yok şeridi */
function kyBugunKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  const L = kyBenim(), bozuk = L.filter(x => x.dene >= 3), bekl = L.filter(x => x.dene < 3);
  const yg = KY.ygKalan ? `<section class="kart kykart"><b>📶 ${KY.ygKalan} yer gösterme formu telefonda bekliyor.</b> İnternet gelince kendiliğinden gider; tekrar doldurmaya gerek yok.</section>` : '';
  if (!L.length) return yg || (navigator.onLine ? '' : '<section class="kart kykart"><b>📶 İnternet yok.</b> Not, kişi, takvim ve FSBO kayıtlarınız telefonda saklanır, bağlantı gelince gider.</section>');
  return yg + `<section class="kart kykart"><div class="sb"><h2>📶 Telefonda bekleyen kayıt</h2><b class="num">${L.length}</b></div>
    ${bekl.length ? `<p class="not">${navigator.onLine ? 'Gönderiliyor…' : 'İnternet gelince kendiliğinden gönderilecek. Uygulama kapansa da silinmez.'}</p>` : ''}
    ${L.map(x => `<div class="kysatir"><span class="f"><b>${esc(x.etiket || 'Kayıt')}</b><small>${esc(new Date(x.t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}${x.dene >= 3 ? ' · ' + esc(x.hata) : ''}</small></span>${x.dene >= 3 ? `<button class="link kirmizi" type="button" data-kysil="${esc(x.id)}">Sil</button>` : ''}</div>`).join('')}
    ${bozuk.length ? '<p class="not">Gönderilemeyenleri silip yeniden girebilirsiniz.</p>' : ''}
    ${bekl.length && navigator.onLine ? '<button class="link" type="button" data-kygonder="1">Şimdi gönder</button>' : ''}</section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.kysil) { kyYaz(kyOku().filter(x => x.id !== d.kysil)); ciz(); }
  else if (d.kygonder) kyGonder();
});
window.addEventListener('online', () => { kyGonder(); if (S.sekme === 'bugun') ciz(); });
window.addEventListener('offline', () => { if (S.sekme === 'bugun') ciz(); });
setTimeout(kyGonder, 4000);
setInterval(() => { if (kyBenim().length) kyGonder(); }, 45000);

/* 19.12.2026 (Umut, Özlem'in telefonda kalan formu): Yer Gösterme formları ayrı sitede (github.io) telefonda bekler.
   Cep açılınca / internet gelince / uygulamaya dönülünce o sitenin bekleyen.html'ini görünmez çerçevede açar;
   bekleyen form danışman Yer Gösterme'yi yeniden açmadan gider. En sık 2 dakikada bir. */
/* 25.12.2026: Yer Gösterme Cep'in kendi adresine geçti; yeni formlar burada bekler, eski adreste kalanlar da gitmeye devam eder. */
const YG_BK = [{ id: 'ygBkIf', a: 'https://dogusremax.github.io', y: '/matbuevraklar/bekleyen.html' }, { id: 'ygBkIf2', a: location.origin, y: '/cep/matbu/bekleyen.html' }];
const ygKalan = {};
function ygBekleyenKontrol() {
  if (!CO() || CO().isAdmin || !navigator.onLine || document.hidden) return;
  if (KY.ygSon && Date.now() - KY.ygSon < 120000) return;
  KY.ygSon = Date.now();
  YG_BK.forEach(ygBekleyenAc);
}
function ygBekleyenAc(b) {
  let f = document.getElementById(b.id); if (f) f.remove();
  f = document.createElement('iframe'); f.id = b.id; f.title = 'Bekleyen formlar'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
  f.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px;top:0;border:0;opacity:0';
  f.addEventListener('load', () => { try { if (CO() && CO().token) f.contentWindow.postMessage({ cepOturum: 'cep:' + CO().token }, b.a); } catch (x) {} });   // eski adresteki formlar da güncel oturumla gider
  f.src = b.a + b.y + '?t=' + Date.now();
  document.body.appendChild(f);
  setTimeout(() => { if (f.isConnected) f.remove(); }, 300000);
}
window.addEventListener('message', e => {
  const b = e.data && e.data.ygBekleyen && YG_BK.find(x => x.a === e.origin); if (!b) return;
  const o = e.data.ygBekleyen, f = document.getElementById(b.id); if (f) f.remove();
  ygKalan[b.id] = Number(o.kalan) || 0;
  const onceki = KY.ygKalan || 0; KY.ygKalan = Object.values(ygKalan).reduce((t, n) => t + n, 0);
  if (o.giden) kyToast(o.giden === 1 ? 'Bekleyen yer gösterme formu gönderildi ✓' : `Bekleyen ${o.giden} yer gösterme formu gönderildi ✓`);
  if (o.red && o.red.length) alert('Yer gösterme formu kaydedilmedi:\n\n' + o.red.join('\n\n'));
  if ((onceki !== KY.ygKalan || o.giden) && S.sekme === 'bugun') ciz();
});
window.addEventListener('online', () => { KY.ygSon = 0; ygBekleyenKontrol(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) ygBekleyenKontrol(); });
setTimeout(ygBekleyenKontrol, 6000);
