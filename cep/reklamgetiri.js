/* Doğuş Cep · Sosyal medya yatırımı getirisi (Umut 20.12: "yönetim tarafında sosyal medya yatırımlarının karlılığını
   alıyor muyuz diye ölçmek isterim").
   Zincir: harcama (REKLAM_HARCAMA, yalnız Tur=harcama) → talep (site formu; reklam bağlantısından gelen formda kaynak
   " · reklam: ig/paid/<kampanya>") → yetki → kapanış → ofise kalan (Toplam HB × ofis payı).
   İki bakış: "Reklam etiketli" yalnız reklam bağlantısıyla gelen talepler (kesin), "Tüm site talepleri" reklam
   dönemindeki bütün site talepleri (geniş bakış; etiketsiz talebin bir kısmı da reklamı görüp gelmiş olabilir).
   Yönetici ekranı (Uygulamalar › Yönetim › Sosyal medya getirisi, sekme 'rgetir'): yalnız Umut ve Makbule. Puansız.
   Tutarlar yuvarlanmadan tam yazılır (Umut 17.12: 1.000.000 TL biçimi).
   Sunucu: danisman-takip CepReklamGetiri.js (action cepReklamGetiri). WhatsApp reklam kimliği: whatsapp-service ReklamKaynak.js. */
const RG = { v: null, t: 0, yuk: false, hata: '', donem: '3ay', bakis: 'etiket' };
const RG_YON_ID = ['umut', 'makbule'];
const RG_AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const RG_KANAL = {
  meta: ['Meta reklamı', 'Instagram / Facebook reklam bağlantısı'],
  wameta: ['WhatsApp reklamı', 'Meta reklamından 0216 WhatsApp\'a yazan'],
  igorg: ['Instagram organik', 'profil ve hikâye bağlantısı, ücretsiz'],
  site: ['Site, diğer', 'Google araması, doğrudan giriş, ChatGPT']
};
const rgYetkili = () => !!(CO() && CO().isAdmin && RG_YON_ID.includes(CO().id));
const rgTL = n => Math.round(n || 0).toLocaleString('tr-TR') + ' TL';
const rgKat = (a, b) => b ? (Math.round(a * 100 / b) / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) : '–';
const rgYuzde = (a, b) => b ? '%' + (Math.round(a * 1000 / b) / 10).toLocaleString('tr-TR') : '–';
const rgGun = s => { const p = String(s || '').slice(0, 10).split('-'); return p.length === 3 ? `${+p[2]} ${RG_AY[+p[1] - 1].slice(0, 3)}` : ''; };
const rgBugun = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
function rgDonemde(t) {
  if (RG.donem === 'yil') return t.slice(0, 4) === rgBugun().slice(0, 4);
  if (RG.donem === 'ay') return t.slice(0, 7) === rgBugun().slice(0, 7);
  return Date.parse(rgBugun()) - Date.parse(t) <= 90 * 864e5;
}
async function rgYukle(zorla) {
  if (!rgYetkili() || S.goz || RG.yuk) return;
  if (!zorla && RG.v && Date.now() - RG.t < 120000) return;
  RG.yuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepReklamGetiri', { islem: 'yonetici', zorla: zorla ? 1 : '' }); if (r && r.success) { RG.v = r; RG.t = Date.now(); RG.hata = ''; } else RG.hata = (r && r.error) || 'Veri alınamadı.'; }
  catch (e) { RG.hata = 'Bağlantı hatası, yenileyin.'; }
  RG.yuk = false; if (S.sekme === 'rgetir') ciz();
}
function rgSay(L, pay) {
  const y = L.filter(x => x.y), K = L.filter(x => x.k), hb = K.reduce((t, x) => t + (x.hb || 0), 0);
  return { n: L.length, mulk: L.filter(x => x.tip === 'Mülk sahibi').length, y: y.length, k: K.length, hb, net: K.reduce((t, x) => t + (x.net != null ? x.net : Math.round((x.hb || 0) * pay)), 0) };
}
function vReklamGetiri() {
  if (!rgYetkili() || S.goz) return `<header class="ust"><div><h1>Sosyal medya getirisi</h1></div></header><section class="kart"><p class="not">Bu ekran yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!RG.v && !RG.yuk && !RG.hata) setTimeout(rgYukle, 0);
  const V = RG.v, pay = V ? V.pay || 0.52 : 0.52;
  const bas = RG.bakis === 'etiket' && V ? V.etiketBas || '' : '';   // etiketli bakışta harcama etiketin başladığı günden sayılır, adil karşılaştırma
  const H = V ? V.harcama.filter(x => rgDonemde(x.t) && x.t >= bas) : [], harc = H.reduce((t, x) => t + x.tl, 0);
  const Tum = V ? V.liste.filter(x => rgDonemde(x.t)) : [];
  const T = RG.bakis === 'etiket' ? Tum.filter(x => x.kanal === 'meta' || x.kanal === 'wameta') : Tum;
  const s = rgSay(T, pay);
  const donemAd = { ay: 'Bu ay', '3ay': 'Son 3 ay', yil: rgBugun().slice(0, 4) }[RG.donem];
  const getiri = s.net ? `${rgKat(s.net, harc)} TL` : '0 TL';
  const kutu = [[rgTL(harc), 'Reklam harcaması', bas ? `${rgGun(bas)}'dan beri · Instagram + Facebook` : 'Instagram + Facebook makbuzları'],
    [s.n, RG.bakis === 'etiket' ? 'Reklamdan gelen talep' : 'Site talebi', s.n ? `talep başı ${rgTL(harc / s.n)}` : ''],
    [s.y + ' / ' + s.k, 'Yetki / kapanış', s.y ? `yetki başı ${rgTL(harc / s.y)}` : 'henüz yok'],
    [getiri, '1 TL reklama ofise kalan', s.net ? `ofise kalan ${rgTL(s.net)}` : 'henüz kapanış yok']];
  const hero = `<section class="kart mthero bvip dnhero rghero">
    <div class="mthbas"><div><small>Yönetim · reklam ve sosyal medya</small><h1>Sosyal medya yatırımı getirisi</h1><p class="mtnob">Reklama giden para, gelen talep, alınan yetki, kapanış ve ofise kalan pay. Puana girmez.</p></div>
    <button class="mtyen${RG.yuk ? ' don' : ''}" data-rgyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${V ? `<div class="mthsay dnsay">${kutu.map(([n, a, e], i) => `<div${i === 3 ? (s.net ? ' class="y"' : ' class="k"') : ''}><b>${n}</b><span>${a}</span>${e ? `<em>${e}</em>` : ''}</div>`).join('')}</div>` : '<div class="mthsay iskelet"><i></i><i></i></div>'}
    ${RG.hata ? `<p class="mthata">${esc(RG.hata)}</p>` : ''}</section>`;
  const seg = `<nav class="mtseg dnseg" role="tablist">${[['ay', 'Bu ay'], ['3ay', 'Son 3 ay'], ['yil', '2026']].map(([id, ad]) => `<button role="tab" data-rgdonem="${id}" aria-selected="${RG.donem === id}"><span>${ad}</span></button>`).join('')}</nav>`;
  const bak = `<div class="kycip dntur" role="radiogroup" aria-label="Bakış">${[['etiket', 'Yalnız reklam bağlantısından gelen'], ['tum', 'Tüm site talepleri']].map(([v, a]) => `<button type="button" role="radio" aria-checked="${RG.bakis === v}" data-rgbakis="${v}">${a}</button>`).join('')}</div>`;
  if (!V) return hero + seg + '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>';

  /* Huni: her adımın maliyeti */
  const adim = [[rgTL(harc), 'Harcama', `${H.length} makbuz · ${donemAd.toLocaleLowerCase('tr')}`, 100, ''],
    [s.n, 'Talep', s.n ? `talep başı ${rgTL(harc / s.n)}` : 'talep yok', s.n ? 100 : 0, ''],
    [s.mulk, 'Mülk sahibi', `taleplerin ${rgYuzde(s.mulk, s.n)}`, s.n ? s.mulk * 100 / s.n : 0, ''],
    [s.y, 'Yetki alındı', s.y ? `yetki başı ${rgTL(harc / s.y)} · mülk sahiplerinin ${rgYuzde(s.y, s.mulk)}` : 'henüz yok', s.n ? s.y * 100 / s.n : 0, ''],
    [s.k, 'Kapanış', s.k ? `kapanış başı ${rgTL(harc / s.k)}` : 'henüz yok', s.n ? s.k * 100 / s.n : 0, ''],
    [rgTL(s.net), 'Ofise kalan', s.hb ? `hizmet bedeli ${rgTL(s.hb)} · ofis payı %${Math.round(pay * 100)}` : 'kapanış olunca yazılır', 0, 'net']];
  const huni = `<section class="kart dnhuni"><div class="sb"><h2>Paranın yolu</h2><small class="dnalt">${donemAd} · ${RG.bakis === 'etiket' ? 'yalnız reklam bağlantısı' : 'tüm site talepleri'}</small></div>
    ${adim.map(([n, a, e, w, c], i) => `<div class="dnadim${c ? ' rgnet' : ''}"><div class="dnadb"><b class="num">${n}</b><div><span>${a}</span><small>${e}</small></div></div>${i && !c ? `<div class="dnbar"><i class="a${Math.min(3, i - 1)}" style="width:${Math.max(n ? 2.5 : 0, w).toFixed(1)}%"></i></div>` : ''}</div>`).join('')}
    <p class="rgson">${s.net ? `${donemAd} reklama ${rgTL(harc)} gitti, ofise ${rgTL(s.net)} kaldı: <b>her 1 TL için ${rgKat(s.net, harc)} TL</b>.` : `${donemAd} reklama ${rgTL(harc)} gitti; bu taleplerden henüz kapanış yok. Değerleme talebi çoğu zaman 1-3 ayda yetkiye döner.`}</p></section>`;

  /* Kanallar */
  const K = ['meta', 'wameta', 'igorg', 'site'].filter(id => id !== 'wameta' || Tum.some(x => x.kanal === id)).map(id => ({ id, ...rgSay(Tum.filter(x => x.kanal === id), pay) }));
  const ksat = x => `<div class="rgksat${x.id === 'meta' ? ' ana' : ''}">
      <div class="f"><b>${RG_KANAL[x.id][0]}</b><small>${RG_KANAL[x.id][1]}</small></div>
      <div class="dnhuc"><b class="num">${x.n}</b><small>talep</small></div>
      <div class="dnhuc"><b class="num">${x.y}</b><small>yetki</small></div>
      <div class="dnhuc"><b class="num">${x.k}</b><small>kapanış</small></div>
      <div class="dnhuc dnhb"><b>${rgTL(x.net)} ofise kalan</b><small>${x.id === 'meta' || x.id === 'wameta' ? (x.n ? `talep başı ${rgTL(harc / x.n)}` : '') : 'ücretsiz kanal'}</small></div></div>`;
  const kanal = `<section class="kart rgkanal"><div class="sb"><h2>Kanala göre</h2><small class="dnalt">${donemAd} · ofise kalan pay</small></div>
    ${K.map(ksat).join('')}
    <div class="rgksat wa"><div class="f"><b>0216 WhatsApp</b><small>tüm WhatsApp talepleri</small></div><div class="dnhuc"><b class="num">${V.wa ? (V.wa.liste ? V.wa.liste.filter(rgDonemde).length : V.wa.n) : '–'}</b><small>kayıt</small></div><div class="rgwa">Reklamdan gelenler 20 Aralık'tan beri ayrıca sayılıyor; öncesinin kaynağı bilinmiyor</div></div></section>`;

  /* Ay ay: harcama ve getiri */
  const aylar = [...new Set(V.harcama.map(x => x.t.slice(0, 7)).concat(V.liste.map(x => x.t.slice(0, 7))))].sort().filter(a => rgDonemde(a + '-28') || (RG.donem !== 'ay' && rgDonemde(a + '-01')));
  const Az = aylar.filter(a => !bas || a >= bas.slice(0, 7)).map(a => { const h = V.harcama.filter(x => x.t.slice(0, 7) === a && x.t >= bas).reduce((t, x) => t + x.tl, 0); const z = rgSay(V.liste.filter(x => x.t.slice(0, 7) === a && (RG.bakis === 'tum' || x.kanal === 'meta' || x.kanal === 'wameta')), pay); return { a, h, ...z }; });
  const enH = Math.max(1, ...Az.map(x => Math.max(x.h, x.net)));
  const ay = `<section class="kart rgay"><div class="sb"><h2>Ay ay</h2><small class="dnalt">talep geldiği aya göre</small></div>
    ${Az.map(x => `<div class="rgaysat"><b>${RG_AY[+x.a.slice(5, 7) - 1]}</b>
      <div class="rgcift"><div class="rgc h"><i style="width:${(x.h * 100 / enH).toFixed(1)}%"></i><span>${rgTL(x.h)}</span></div><div class="rgc n"><i style="width:${(x.net * 100 / enH).toFixed(1)}%"></i><span>${x.net ? rgTL(x.net) : '0 TL'}</span></div></div>
      <small>${x.n} talep · ${x.y} yetki · ${x.k} kapanış${x.net && x.h ? ` · <b>${rgKat(x.net, x.h)} TL</b>` : ''}</small></div>`).join('')}
    <div class="dnlej"><span><i class="rgh"></i>Harcama</span><span><i class="rgn"></i>Ofise kalan</span></div></section>`;

  /* Kampanyalar */
  const kmpL = [...new Set(Tum.filter(x => x.kmp).map(x => x.kmp))];
  const kmp = `<section class="kart rgkmp"><div class="sb"><h2>Kampanyaya göre</h2><small class="dnalt">reklam bağlantısındaki kampanya kimliği</small></div>
    ${kmpL.length ? kmpL.map(id => { const z = rgSay(Tum.filter(x => x.kmp === id), pay), L = Tum.filter(x => x.kmp === id).map(x => x.t).sort(), ad = (V.kampanya || {})[id] || 'Kampanya …' + id.slice(-7);
      return `<div class="rgkm"><div class="f"><b>${esc(ad)}</b><small>${rgGun(L[0])} – ${rgGun(L[L.length - 1])} · ${z.mulk} mülk sahibi</small></div><div class="dnhuc"><b class="num">${z.n}</b><small>talep</small></div><div class="dnhuc"><b class="num">${z.y}</b><small>yetki</small></div><div class="dnhuc"><b class="num">${z.k}</b><small>kapanış</small></div></div>`; }).join('') : '<p class="not">Bu dönemde kampanya kimliğiyle gelen talep yok.</p>'}
    <p class="rguy">Kampanya başına harcama makbuzda yazmıyor; kampanya maliyeti, sosyal medya müdürü bütçe satırına kampanya kimliğini yazınca burada çıkar.</p></section>`;

  /* Reklam talepleri kime gitti (puansız, sıralama değil) */
  const M = Tum.filter(x => x.kanal === 'meta' || x.kanal === 'wameta'), kimler = [...new Set(M.map(x => x.d || ''))];
  const Dk = kimler.map(id => ({ id, L: M.filter(x => (x.d || '') === id) })).sort((a, b) => b.L.length - a.L.length);
  const ofiste = Dk.find(x => x.id === 'umut' || !x.id);
  const kime = `<section class="kart rgkime"><div class="sb"><h2>Reklam talepleri kime gitti</h2><b class="num">${M.length}</b></div>
    ${ofiste ? `<div class="dnbekle rgofis"><div class="dnbik" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 8v5M12 16.5v.5M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg></div><div class="f"><b>${Dk.filter(x => x.id === 'umut' || !x.id).reduce((t, x) => t + x.L.length, 0)} reklam talebi danışmana verilmedi</b><small>Umut Bey'in listesinde ya da sahipsiz duruyor. Parası ödenmiş talep; Talep Masası'ndan verilebilir.</small></div></div>` : ''}
    ${Dk.filter(x => x.id && x.id !== 'umut').map(x => `<div class="rgkisi"><div class="dnkim">${FOTO(x.id)}<div class="f"><b>${esc(KISA(x.id))}</b><small>${x.L.map(m => esc(m.ad.split(' ')[0])).join(', ')}</small></div></div><div class="dnhuc"><b class="num">${x.L.length}</b><small>talep</small></div><div class="dnhuc"><b class="num">${x.L.filter(m => m.y).length}</b><small>yetki</small></div></div>`).join('')}</section>`;

  /* Ölçümü tamamlamak için */
  const eks = `<section class="kart rgeks"><h2>Ölçümü tamamlamak için</h2>
    <div class="rgem"><i>1</i><div><b>WhatsApp reklam kimliği</b><span>20 Aralık'tan beri Meta'nın "WhatsApp'a mesaj gönder" reklamından yazan müşteri ayrıca kaydediliyor ve "WhatsApp reklamı" kanalında sayılıyor. Öncesindeki WhatsApp taleplerinin kaynağı bilinmiyor.</span></div></div>
    <div class="rgem"><i>2</i><div><b>Kampanya başına harcama</b><span>Makbuz yalnız hesap toplamını veriyor. Bütçe satırına kampanya kimliği yazılınca kampanya başı maliyet çıkar.</span></div></div>
    <div class="rgem"><i>3</i><div><b>Her reklam bağlantısında etiket</b><span>Instagram uygulamasından öne çıkarılan gönderide bağlantı etiketsiz kalabiliyor; etiketsiz talep "Site, diğer"e düşer.</span></div></div>
    <div class="rgem"><i>4</i><div><b>Google Ads</b><span>Google Ads makbuzu e-postada yok; harcama girilirse ayrı kanal olarak eklenir.</span></div></div></section>`;

  const nasil = `<section class="kart dnnasil"><h2>Nasıl ölçülüyor</h2>
    <div class="dnnm"><b>Harcama</b><span>Meta ve Instagram makbuzlarındaki gerçek ödeme (Finans › Reklam). ${V.haric ? esc(V.haric.not) + ` (${rgTL(V.haric.tl)}).` : ''}</span></div>
    <div class="dnnm"><b>Talep</b><span>Site formu. Reklam bağlantısıyla gelen form "reklam" etiketi taşır (${rgGun(V.etiketBas)}'dan beri). Deneme, ofis içi ve sahte numara sayılmaz; aynı numara bir kez.</span></div>
    <div class="dnnm"><b>Eşleşme</b><span>Talebin telefonu yetki notuyla ya da kapanış formundaki mal sahibi / alıcı telefonuyla tutarsa sayılır. Süre sınırı yok.</span></div>
    <div class="dnnm"><b>Ofise kalan</b><span>Kapanışın toplam hizmet bedelinin ofis payı (%${Math.round(pay * 100)}, danışman payı düşülmüş).</span></div>
    <small class="dnalt">Son güncelleme ${V.guncel ? esc(new Date(V.guncel).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) : ''}</small></section>`;

  return hero + seg + bak + `<div class="dnizgara"><div class="dnsol">${huni}${ay}${eks}</div><div class="dnsag">${kanal}${kmp}${kime}${nasil}</div></div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-rgdonem],[data-rgbakis],[data-rgyenile]'); if (!t || S.sekme !== 'rgetir') return;
  if (t.dataset.rgdonem) RG.donem = t.dataset.rgdonem;
  else if (t.dataset.rgbakis) RG.bakis = t.dataset.rgbakis;
  else if (t.dataset.rgyenile) { rgYukle(true); return; }
  ciz();
});
