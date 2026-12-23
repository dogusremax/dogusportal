/* Doğuş Cep · Paylaşım onayı (Umut 23.12: "sosyal medya suistimal ediliyor, takip edemiyorum" → onaysız paylaşıma puan yazılmaz).
   Yönetim (sekme 'pay', yalnız Umut ve Makbule): @remaxdogus etiketli story/gönderi/reels listesi; dikkat isteyenler üstte.
     Sayılsın → puan/kota paylaşım gününe yazılır · Sayılmasın → nedeni danışman görür · karar geri alınabilir.
     Story görüntüsü saklanmaz (Meta kuralı); Instagram bağlantısından açılır, 24 saat sonra kapanır.
   Yapay zekâ önerisi (Umut 23.12: "bir hafta deneme, sonra otomatik"): yalnız öneri, karar vermez; PaylasimYz.js yazar.
   Danışman: Kaydet › Otomatik gelenler'de yalnız kendi paylaşımlarının durumu.
   Sunucu: danisman-takip PaylasimOnay.js (action cepPaylasim). */
const PAY = { v: null, karne: null, t: 0, yuk: false, hata: '', acik: '', is: {}, not: '', gor: 'bek', ben: null, benT: 0 };
const PAY_NEDEN = ['Emlakla ilgisi yok', 'Aynı içerik tekrar paylaşılmış', 'Ofis paylaşımının kopyası', 'Etiket için boş paylaşım'];
const payYetkili = () => !!(CO() && CO().isAdmin && ['umut', 'makbule'].includes(CO().id));
const payTR = ts => new Date(Date.parse(ts) + 3 * 36e5).toISOString();
const paySaat = ts => payTR(ts).slice(11, 16);
const payGun = ts => { const g = payTR(ts).slice(0, 10), b = payTR(new Date().toISOString()).slice(0, 10), d = payTR(new Date(Date.now() - 864e5).toISOString()).slice(0, 10); return g === b ? 'Bugün' : g === d ? 'Dün' : tarihYaz(g); };
const payKalan = x => x.tur === 'Story' ? Date.parse(x.ts) + 864e5 - Date.now() : Infinity;   // story'nin kapanmasına kalan ms
const payAd = x => x.k.map(KISA).join(' ve ');
const payPuan = x => x.ts >= '2026-12-31T21:00' ? (x.icerik ? 'içerik kotası' : 'story kotası') : `${x.puan.toLocaleString('tr-TR')} puan`;

const payDikkat = x => x.isaret.length > 0 || x.oneri === 'bak' || x.oneri === 'yok';
async function payYukle(zorla) {
  if (!payYetkili() || S.goz || PAY.yuk) return;
  if (!zorla && PAY.t && Date.now() - PAY.t < 60000) return;
  PAY.yuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepPaylasim', { islem: 'liste' }); if (r && r.success) { PAY.v = r.liste; PAY.karne = r.karne || null; PAY.hata = ''; } else PAY.hata = (r && r.error) || 'Liste alınamadı.'; }
  catch (e) { PAY.hata = 'Bağlantı hatası, yenileyin.'; }
  PAY.t = Date.now(); PAY.yuk = false; if (['pay', 'bugun', 'yaris'].includes(S.sekme)) ciz();
}
async function payKarar(idler, karar, neden) {
  idler = idler.filter(id => !PAY.is[id]); if (!idler.length) return;
  idler.forEach(id => { PAY.is[id] = 1; }); PAY.not = ''; ciz();
  try {
    const r = await pfApi('cepPaylasim', { islem: 'karar', idler, karar, neden: neden || '' });
    if (!r || !r.success) throw new Error((r && r.error) || 'Kaydedilemedi, tekrar deneyin.');
    (PAY.v || []).forEach(x => { if (idler.includes(x.id)) { x.karar = karar === 'geri' ? '' : karar; x.neden = karar === 'hayir' ? neden || '' : ''; x.kim = CO().name; } });
    PAY.acik = ''; payYukle(true);
    PAY.not = (karar === 'evet' ? `${idler.length} paylaşım onaylandı` : karar === 'hayir' ? 'Paylaşım sayılmadı' : 'Karar geri alındı, yeniden bekliyor') + (r.gecikti ? '. Puan 15 dakika içinde yazılır.' : '.');
  } catch (e) { PAY.not = '⚠ ' + (e.message === 'Failed to fetch' ? 'Bağlantı hatası, karar kaydedilmedi.' : e.message); }
  idler.forEach(id => { delete PAY.is[id]; }); ciz();
}
/* Story önizlemesi: bağlantı resim de video da olabilir, sırayla denenir; açılmazsa nedeni yazar. */
window.payGorsel = el => {
  if (el.dataset.d) { el.replaceWith(Object.assign(document.createElement('span'), { className: 'payyok', textContent: 'Önizleme açılmadı' })); return; }
  const v = document.createElement('video'); v.dataset.d = 1; v.muted = true; v.playsInline = true; v.preload = 'metadata'; v.onerror = () => window.payGorsel(v); v.src = el.src; el.replaceWith(v);
};
function paySatir(x) {
  const kalan = payKalan(x), kapandi = kalan <= 0, ac = !!x.link && !kapandi, isl = !!PAY.is[x.id];
  const gorsel = x.tur !== 'Story' ? `<a class="paygor pt" href="${esc(x.link)}" target="_blank" rel="noopener"><i aria-hidden="true">▶</i><em>${esc(x.tur)}</em></a>`
    : ac ? `<a class="paygor" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer" aria-label="Story'yi aç"><img src="${esc(x.link)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="payGorsel(this)"></a>`
    : `<span class="paygor bos">${kapandi ? 'Story kapandı' : 'Bağlantı yok'}</span>`;
  const sure = x.tur === 'Story' && !kapandi && kalan < 6 * 36e5 ? `<span class="pill kirmizi">${kalan < 36e5 ? Math.max(1, Math.round(kalan / 6e4)) + ' dk' : Math.floor(kalan / 36e5) + ' saat'} sonra kapanıyor</span>` : '';
  const alt = x.karar ? `<div class="paykarar ${x.karar}"><span>${x.karar === 'evet' ? '✓ Sayıldı' : '✕ Sayılmadı' + (x.neden ? ' · ' + esc(x.neden) : '')}<em>${esc(String(x.kim || '').split(' ')[0])}</em></span><button type="button" class="link" data-paykarar="geri" data-id="${esc(x.id)}" ${isl ? 'disabled' : ''}>Geri al</button></div>`
    : PAY.acik === x.id ? `<div class="payneden"><small>Neden sayılmasın? Danışman bunu görür.</small>${PAY_NEDEN.map(n => `<button type="button" data-paykarar="hayir" data-id="${esc(x.id)}" data-neden="${esc(n)}" ${isl ? 'disabled' : ''}>${esc(n)}</button>`).join('')}<button type="button" class="vaz" data-payac="">Vazgeç</button></div>`
    : `<div class="paybtn"><button type="button" class="evet" data-paykarar="evet" data-id="${esc(x.id)}" ${isl ? 'disabled' : ''}>${isl ? 'Kaydediliyor…' : 'Sayılsın'}</button><button type="button" class="hayir" data-payac="${esc(x.id)}" ${isl ? 'disabled' : ''}>Sayılmasın</button></div>`;
  const yz = x.oneri === 'net' ? `<p class="payyz net"><b>Yapay zekâ: sayılabilir</b>${esc(x.ozet || '')}</p>`
    : x.oneri === 'bak' ? `<p class="payyz bak"><b>Yapay zekâ: size bırakıyor</b>${esc([x.oneriNeden, x.ozet].filter(Boolean).join(' · '))}</p>`
    : x.oneri === 'yok' ? '<p class="payyz"><b>Yapay zekâ görüntüyü okuyamadı</b></p>' : '';
  return `<article class="paysat${payDikkat(x) && !x.karar ? ' dik' : ''}">${gorsel}<div class="f">
    <div class="paybas">${FOTO(x.k[0])}<div><b>${esc(payAd(x))}</b><small>${esc(x.tur)} · ${esc(payGun(x.ts))} ${paySaat(x.ts)} · ${payPuan(x)}${x.k.length > 1 ? ' (kişi başı)' : ''}</small></div></div>
    ${x.isaret.length || sure ? `<div class="payis">${sure}${x.isaret.map(i => `<span class="pill sari">${esc(i)}</span>`).join('')}</div>` : ''}${yz}
    ${ac ? `<a class="payac" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${x.tur === 'Story' ? "Story'yi aç" : "Instagram'da aç"}</a>` : ''}${alt}</div></article>`;
}
function vPaylasim() {
  if (!payYetkili() || S.goz) return `<header class="ust"><div><h1>Paylaşım onayı</h1></div></header><section class="kart"><p class="not">Bu ekran yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!PAY.v && !PAY.yuk && !PAY.hata) setTimeout(payYukle, 0);
  const V = PAY.v, B = (V || []).filter(x => !x.karar), K = (V || []).filter(x => x.karar);
  // Dikkat isteyen üstte; kendi içinde önce kapanmak üzere olan story, sonra yeni olan
  const sirala = L => L.slice().sort((a, b) => { const p = x => { const k = payKalan(x); return k > 0 && k < 6 * 36e5 ? 0 : 1; }; return p(a) - p(b) || (a.ts < b.ts ? 1 : -1); });
  const D = sirala(B.filter(payDikkat)), N = sirala(B.filter(x => !payDikkat(x)));
  const kap = B.filter(x => payKalan(x) > 0 && payKalan(x) < 6 * 36e5).length;
  const hero = `<section class="kart mthero bvip dnhero payhero"><div class="mthbas"><div><small>Onaysız paylaşıma puan yazılmaz</small><h1>Paylaşım onayı</h1><p class="mtnob">@remaxdogus etiketli story, gönderi ve reels</p></div>
    <button class="mtyen${PAY.yuk ? ' don' : ''}" data-payyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${V ? `<div class="mthsay">${[[B.length, 'Onay bekliyor'], [D.length, 'Dikkat istiyor', D.length ? 'k' : ''], [kap, 'Kapanmak üzere story'], [K.filter(x => x.karar === 'evet').length, 'Sayıldı', 'y']].map(([n, a, c]) => `<div class="${c || ''}"><b>${n}</b><span>${a}</span></div>`).join('')}</div>` : '<div class="mthsay iskelet"><i></i><i></i></div>'}
    ${PAY.hata ? `<p class="mthata">${esc(PAY.hata)}</p>` : ''}</section>`;
  if (!V) return hero;
  const not = PAY.not ? `<p class="paynot" role="status">${esc(PAY.not)}</p>` : '';
  const seg = `<nav class="mtseg payseg" role="tablist">${[['bek', `Bekleyen (${B.length})`], ['kar', `Karar verilen (${K.length})`]].map(([id, ad]) => `<button role="tab" data-paygor="${id}" aria-selected="${PAY.gor === id}"><span>${ad}</span></button>`).join('')}</nav>`;
  const k = PAY.karne, karne = k && k.oto + k.sana ? `<section class="kart paykarne"><div class="sb"><h2>Yapay zekâ denemesi</h2><small>son 14 gün</small></div><p>Tek başına onaylayacağı <b>${k.oto}</b> paylaşımın <b>${k.otoSaydi}</b> tanesini siz de saydınız${k.otoSaymadi ? `, <b class="k">${k.otoSaymadi}</b> tanesini saymadınız` : ''}. Size bırakacağı: <b>${k.sana}</b>.</p><p class="not">Deneme süresince yalnız öneri verir, puan yazmaz.</p></section>` : '';
  if (PAY.gor === 'kar') return hero + seg + not + karne + `<section class="kart paylist"><div class="sb"><h2>Karar verilenler</h2><small>son 14 gün</small></div>${K.length ? sirala(K).map(paySatir).join('') : '<p class="not">Henüz karar verilen paylaşım yok.</p>'}</section>`;
  if (!B.length) return hero + seg + not + '<section class="kart paylist"><h2>Hepsi tamam</h2><p class="not">Onay bekleyen paylaşım yok. Yeni paylaşımlar buraya kendiliğinden düşer.</p></section>';
  return hero + seg + not + `<div class="payizgara">
    ${D.length ? `<section class="kart paylist"><div class="sb"><h2>Dikkat isteyenler</h2><small>${D.length} paylaşım</small></div><p class="not">İşaretler yalnız bakılması gereken yeri gösterir, karar sizindir.</p>${D.map(paySatir).join('')}</section>` : ''}
    ${N.length ? `<section class="kart paylist"><div class="sb"><h2>Diğerleri</h2><small>${N.length} paylaşım</small></div>${N.length > 1 ? `<button type="button" class="ana paytop" data-paytop="1">Bu ${N.length} paylaşımın hepsini say</button>` : ''}${N.map(paySatir).join('')}</section>` : ''}</div>`;
}
/* Yönetim ana sayfası "Dikkat isteyenler" satırı */
function payUyari() {
  if (!payYetkili() || S.goz) return null;
  if (!PAY.t && !PAY.yuk) setTimeout(payYukle, 0);
  const B = (PAY.v || []).filter(x => !x.karar); if (!B.length) return null;
  const d = B.filter(payDikkat).length;
  return ['turuncu', `${B.length} paylaşım onayınızı bekliyor`, d ? `${d} tanesi dikkat istiyor` : 'Onaysız paylaşıma puan yazılmaz', '<button class="link" data-ac="paylasim">Aç</button>'];
}
/* Danışman: kendi paylaşımlarının durumu (Kaydet › Otomatik gelenler) */
async function payBenYukle() {
  if (PAY.benT && Date.now() - PAY.benT < 120000) return;
  PAY.benT = Date.now();
  try { const r = await pfApi('cepPaylasim', { islem: 'benim' }); if (r && r.success) { PAY.ben = r.liste; PAY.benId = CO().id; if (S.sekme === 'kaydet') ciz(); } } catch (e) {}
}
function payBenKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  setTimeout(payBenYukle, 0);
  const L = PAY.benId === CO().id ? PAY.ben || [] : [];
  return `<section class="kart kyoto paybn"><h2>📸 Paylaşımlarım</h2><p class="not">Paylaşımlar yönetim onayından sonra sayılır ve paylaştığınız güne yazılır. Son 7 gün.</p>${L.length ? L.slice(0, 12).map(x => `<div class="kysat"><div class="f"><b>${esc(x.tur)}</b><small>${esc(payGun(x.ts))} ${paySaat(x.ts)}${x.neden ? ' · ' + esc(x.neden) : ''}</small></div><span class="pill ${x.karar === 'evet' ? 'yesil' : x.karar === 'hayir' ? 'kirmizi' : 'mavi'}">${x.karar === 'evet' ? 'Sayıldı' : x.karar === 'hayir' ? 'Sayılmadı' : 'Onay bekliyor'}</span></div>`).join('') : '<p class="not">Son 7 günde görünen paylaşımınız yok.</p>'}</section>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-paykarar],[data-payac],[data-paytop],[data-paygor],[data-payyenile]'); if (!t || S.sekme !== 'pay') return;
  const d = t.dataset;
  if (d.paykarar) payKarar([d.id], d.paykarar, d.neden);
  else if (d.paytop) payKarar((PAY.v || []).filter(x => !x.karar && !payDikkat(x)).map(x => x.id), 'evet');
  else if (d.payyenile) payYukle(true);
  else { if (d.payac != null) PAY.acik = d.payac; if (d.paygor) { PAY.gor = d.paygor; PAY.not = ''; } ciz(); }
});
/* Akşam bildirimi /cep/?ac=paylasim açar: oturum hazır olunca ekrana geçilir */
if (/[?&]ac=paylasim\b/.test(location.search)) {
  let n = 0; const z = setInterval(() => {
    if (++n > 240) return clearInterval(z);
    if (!CO()) return;
    clearInterval(z); try { history.replaceState(null, '', location.pathname); } catch (e) {}
    if (payYetkili()) { S.sekme = 'pay'; ciz(); window.scrollTo(0, 0); }
  }, 500);
}
