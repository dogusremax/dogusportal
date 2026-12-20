/* Doğuş Cep · Danışman başı ciro ve ofis net katkısı (Umut 20.12 önerisi "danışman başına ciro ve ofis net katkısı").
   Ciro = kapanış satırının toplam hizmet bedeli (takımda üyelere eşit bölünür). Danışmana kalan = %48 (Kıbrıs %90).
   Ofise kalan (net katkı) = ciro − danışmana kalan. Gider (reklam, REVY vb.) düşülmez.
   Yalnız Umut ve Makbule (Uygulamalar › Yönetim, sekme 'cnk'). Sıralama yalnız 9 danışman; broker işlemleri ayrı satır.
   Sunucu: danisman-takip CepCiro.js (action cepCiro). Tutarlar yuvarlanmadan 1.000.000 TL biçiminde (Umut 17.12). */
const CR = { v: null, t: 0, yuk: false, hata: '', donem: 'yil', kisi: '' };
const CR_DAN = ['aysegul_alpay', 'aysun', 'evsen', 'gamze', 'gizem', 'irem', 'ismet', 'orhan', 'ozlem_varol'];
const CR_AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const crYetkili = () => !!(CO() && CO().isAdmin && ['umut', 'makbule'].includes(CO().id));
const crTL = n => Math.round(n || 0).toLocaleString('tr-TR') + ' TL';
const crSay = n => (Math.round((n || 0) * 100) / 100).toLocaleString('tr-TR');
const crBugun = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
async function crYukle(zorla) {
  if (!crYetkili() || S.goz || CR.yuk) return;
  if (!zorla && CR.v && Date.now() - CR.t < 120000) return;
  CR.yuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepCiro', { zorla: zorla ? 1 : '' }); if (r && r.success) { CR.v = r; CR.t = Date.now(); CR.hata = ''; } else CR.hata = (r && r.error) || 'Veri alınamadı.'; }
  catch (e) { CR.hata = 'Bağlantı hatası, yenileyin.'; }
  CR.yuk = false; if (S.sekme === 'cnk') ciz();
}
/* Dönem: bu ay, son 3 ay (bu ay dahil), yıl başından, geçen yıl */
function crAralik() {
  const b = crBugun(), y = +b.slice(0, 4), m = +b.slice(5, 7);
  if (CR.donem === 'ay') return [b.slice(0, 7) + '-01', b];
  if (CR.donem === '3ay') { const d = new Date(Date.UTC(y, m - 3, 1)); return [d.toISOString().slice(0, 10), b]; }
  if (CR.donem === 'gecen') return [(y - 1) + '-01-01', (y - 1) + '-12-31'];
  return [y + '-01-01', b];
}
const crAySayisi = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)) + 1;
function crOzet(L) {
  const c = L.reduce((t, x) => t + x.c, 0), d = L.reduce((t, x) => t + x.d, 0);
  return { n: L.reduce((t, x) => t + (x.w || 0), 0), c, d, o: c - d };
}
function vCiro() {
  if (!crYetkili() || S.goz) return `<header class="ust"><div><h1>Ciro ve net katkı</h1></div></header><section class="kart"><p class="not">Bu ekran yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!CR.v && !CR.yuk && !CR.hata) setTimeout(crYukle, 0);
  const V = CR.v, [ba, bi] = crAralik(), yil = crBugun().slice(0, 4);
  const donemAd = { ay: 'Bu ay', '3ay': 'Son 3 ay', yil: yil + ' yıl başından', gecen: (yil - 1) + ' yılı' }[CR.donem];
  const T = V ? V.liste.filter(x => x.t >= ba && x.t <= bi && CR_DAN.includes(x.k)) : [];
  const Br = V ? (V.broker || []).filter(x => x.t >= ba && x.t <= bi) : [];
  const s = crOzet(T), ay = Math.max(1, Math.min(crAySayisi(ba, bi), 12));
  const kutu = V ? `<div class="mthsay dnsay">${[[crTL(s.o), 'Ofise kalan (net katkı)', `ayda ortalama ${crTL(s.o / ay)}`],
      [crTL(s.c), 'Danışman cirosu', `${crSay(s.n)} işlem`], [crTL(s.d), 'Danışmanlara kalan', s.c ? `cironun %${Math.round(s.d * 100 / s.c)}'i` : ''],
      [s.n ? crTL(s.o / s.n) : '–', 'İşlem başına ofise', 'net katkı / işlem']].map(([n, a, e], i) => `<div${i === 0 ? ' class="y"' : ''}><b>${n}</b><span>${a}</span>${e ? `<em>${e}</em>` : ''}</div>`).join('')}</div>` : '<div class="mthsay iskelet"><i></i><i></i></div>';
  const hero = `<section class="kart mthero bvip dnhero crhero">
    <div class="mthbas"><div><small>Finans · yalnız yönetim görür</small><h1>Ciro ve net katkı</h1><p class="mtnob">Danışman başına hizmet bedeli cirosu, danışmana kalan pay ve ofise kalan net katkı</p></div>
    <button class="mtyen${CR.yuk ? ' don' : ''}" data-cryenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${kutu}${CR.hata ? `<p class="mthata">${esc(CR.hata)}</p>` : ''}</section>`;
  const seg = `<nav class="mtseg dnseg crseg" role="tablist">${[['ay', 'Bu ay'], ['3ay', 'Son 3 ay'], ['yil', 'Yıl başından'], ['gecen', 'Geçen yıl']].map(([id, ad]) => `<button role="tab" data-crdonem="${id}" aria-selected="${CR.donem === id}"><span>${ad}</span></button>`).join('')}</nav>`;
  if (!V) return hero + seg + '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>';

  /* Danışman tablosu: ofise kalana göre */
  const D = CR_DAN.map(id => ({ id, ...crOzet(T.filter(x => x.k === id)), kb: T.some(x => x.k === id && x.kb) })).sort((a, b) => (b.o - a.o) || (b.n - a.n));
  const enCok = Math.max(1, ...D.map(x => x.o));
  if (!CR.kisi || !CR_DAN.includes(CR.kisi)) CR.kisi = D[0].id;
  const sat = x => `<button type="button" class="crsat${CR.kisi === x.id ? ' sec' : ''}" data-crkisi="${x.id}">
      <div class="dnkim">${FOTO(x.id)}<div class="f"><b>${esc(KISA(x.id))}</b><small>${x.n ? crSay(x.n) + ' işlem' : 'işlem yok'}${x.kb ? ' · Kıbrıs dahil' : ''}</small></div></div>
      <div class="crhuc"><small>Ciro</small><b>${x.c ? crTL(x.c) : '–'}</b></div>
      <div class="crhuc crof"><small>Ofise kalan</small><b>${x.o ? crTL(x.o) : '–'}</b><i class="crbar"><i style="width:${(x.o * 100 / enCok).toFixed(1)}%"></i></i></div>
      <div class="crhuc"><small>Ofis payı</small><b>${s.o ? '%' + Math.round(x.o * 100 / s.o) : '–'}</b><em>${x.n ? crTL(x.o / x.n) + ' / işlem' : ''}</em></div></button>`;
  const bS = crOzet(Br);
  const tablo = `<section class="kart crtab"><div class="sb"><h2>Danışmana göre</h2><small class="dnalt">${esc(donemAd)} · 9 danışman · ofise kalana göre sıralı</small></div>
    ${D.map(sat).join('')}
    ${Br.length ? `<div class="crbroker"><span>Broker işlemleri (ayrı)</span><b>${crTL(bS.c)}</b><small>${Br.length} işlem · sıralamaya girmez</small></div>` : ''}</section>`;

  /* Ay ay: ofise kalan + danışmana kalan */
  const aylar = []; { let y = +ba.slice(0, 4), m = +ba.slice(5, 7); const son = bi.slice(0, 7); while (true) { const k = `${y}-${String(m).padStart(2, '0')}`; aylar.push(k); if (k >= son || aylar.length > 12) break; m++; if (m > 12) { m = 1; y++; } } }
  const ayO = aylar.map(a => ({ a, ...crOzet(T.filter(x => x.t.slice(0, 7) === a)), k: crOzet(T.filter(x => x.t.slice(0, 7) === a && x.k === CR.kisi)) }));
  const enAy = Math.max(1, ...ayO.map(x => x.c));
  const grafik = `<section class="kart crgraf"><div class="sb"><h2>Ay ay ofise kalan</h2><small class="dnalt">ofis toplamı · ${esc(KISA(CR.kisi))} ayrıca işaretli</small></div>
    <div class="craylar">${ayO.map(x => `<div class="crayk" title="${CR_AY[+x.a.slice(5, 7) - 1]}: ofise ${crTL(x.o)}, danışmana ${crTL(x.d)}"><div class="crsut"><i class="d" style="height:${(x.d * 100 / enAy).toFixed(1)}%"></i><i class="o" style="height:${(x.o * 100 / enAy).toFixed(1)}%"></i>${x.k.o ? `<i class="k" style="height:${(x.k.o * 100 / enAy).toFixed(1)}%"></i>` : ''}</div>
      <b>${CR_AY[+x.a.slice(5, 7) - 1]}</b></div>`).join('')}</div>
    <div class="dnlej crlej"><span><i class="o"></i>Ofise kalan</span><span><i class="d"></i>Danışmana kalan</span><span><i class="k"></i>${esc(KISA(CR.kisi))} katkısı</span></div></section>`;

  /* Seçili danışman */
  const K = D.find(x => x.id === CR.kisi), kL = T.filter(x => x.k === CR.kisi).sort((a, b) => a.t < b.t ? 1 : -1);
  const detay = `<section class="kart crdetay"><div class="crdbas">${FOTO(K.id)}<div><small>${esc(donemAd)}</small><h2>${esc(KISI[K.id] || KISA(K.id))}</h2></div></div>
    <div class="crdk">${[['İşlem', crSay(K.n)], ['Ciro', crTL(K.c)], ['Danışmana kalan', crTL(K.d)], ['Ofise kalan', crTL(K.o)], ['Ayda ortalama ofise', crTL(K.o / ay)], ['Ofis net katkısındaki payı', s.o ? '%' + Math.round(K.o * 100 / s.o) : '–']].map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>
    ${kL.length ? `<div class="crisl">${kL.slice(0, 12).map(x => `<div><span>${+x.t.slice(8, 10)} ${CR_AY[+x.t.slice(5, 7) - 1]}</span><span>${x.tur === 'S' ? 'Satılık' : 'Kiralık'}${x.w < 1 ? ` · ${crSay(x.w)} işlem` : ''}${x.kb ? ' · Kıbrıs' : ''}</span><b>${crTL(x.c - x.d)}</b></div>`).join('')}</div>` : '<p class="not">Bu dönemde kapanış yok.</p>'}</section>`;

  const nasil = `<section class="kart dnnasil"><h2>Nasıl hesaplanıyor</h2>
    <div class="dnnm"><b>Ciro</b><span>Kapanış formundaki toplam hizmet bedeli. Takım işleminde üyelere eşit bölünür; ortak (co-op) işlem 0,5 işlem sayılır.</span></div>
    <div class="dnnm"><b>Pay</b><span>Danışmana %48, ofise %52. Kıbrıs işlemlerinde danışmana %90, ofise %10.</span></div>
    <div class="dnnm"><b>Gider</b><span>Reklam, REVY ve ofis giderleri düşülmez; bunlar Finans ekranındadır.</span></div>
    <div class="dnnm"><b>Gizlilik</b><span>Puan ve kota getirmez, danışman bu ekranı görmez.</span></div>
    <small class="dnalt">Son güncelleme ${V.guncel ? esc(new Date(V.guncel).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) : ''}</small></section>`;
  return hero + seg + `<div class="dnizgara crizgara"><div class="dnsol">${tablo}${nasil}</div><div class="dnsag">${detay}${grafik}</div></div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-crdonem],[data-crkisi],[data-cryenile]'); if (!t || S.sekme !== 'cnk') return;
  if (t.dataset.crdonem) CR.donem = t.dataset.crdonem;
  else if (t.dataset.crkisi) { CR.kisi = t.dataset.crkisi; if (window.innerWidth < 1100) setTimeout(() => { const d = document.querySelector('.crdetay'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); }
  else if (t.dataset.cryenile) { crYukle(true); return; }
  ciz();
});
