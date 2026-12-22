/* Doğuş Cep · Yönetim › Danışmanlar (Umut 22.12 "danışmanlarımı daha net görmeliyim, yuvarlak dolma efektleri, grafikler").
   Dört görünüm: Halkalar (danışman kartı: foto çevresinde haftalık kota yüzdesi + 5 kota halkası), Sıralama (işlem/portföy/üretim),
   Gidişat (son 8 hafta), Tablo (tüm sayılar). Karta dokununca danışmanın ayrıntı penceresi açılır.
   Hesap Cep'in kural motorundan (motor.js ozet/sonuc) gelir; geçmiş haftalar aynı motorla sunucudaki cepTrend kayıtlarından hesaplanır.
   Yalnız yönetici oturumu; sıralama yalnız 9 danışman (IDS). */
const YD = { gor: 'halka', kat: 'Uretim', olc: 'uretim', kisi: null, tr: null, yuk: false, t: 0, imza: '', t0: 0, bek: 0 };
const YD_OLC = { uretim: ['Üretim', 'puan'], kayit: ['Kayıt', 'kayıt'], yetki: ['Yetki', 'yetki'], kapanis: ['İşlem', 'değer'] };
const ydKayit = o => o.r.filter(x => x.t !== 'etki' && x.t !== 'yorum').length;
const ydDeger = (o, m) => m === 'kayit' ? ydKayit(o) : o[m];
/* Bugün ekranındaki yüzdeyle aynı hesap: her kota kendi hedefini aşamaz */
function ydYuzde(o) { const h = o.kota.reduce((a, q) => a + q.h, 0), v = o.kota.reduce((a, q) => a + Math.min(q.v, q.h), 0); return h ? Math.floor(v / h * 100) : 100; }
const ydOran = (v, h) => h ? Math.min(100, v / h * 100) : 100;

/* --- son 8 hafta --- */
async function ydYukle() {
  if (!CO() || !CO().isAdmin || YD.yuk || (YD.t && Date.now() - YD.t < 300000)) return;   // YD.t: başarısız denemede yeniden çizim döngüsü olmasın
  YD.yuk = true;
  try { const r = await pfApi('cepTrend'); if (r && r.success) YD.tr = ydHesap(r); } catch (e) {}
  YD.t = Date.now(); YD.yuk = false;
  if (S.sekme === 'bugun' || S.sekme === 'yaris') ciz();
}
function ydHesap(r) {
  const T = window.cepTur || {}, eski = S.kayitlar, H = {};
  /* ozet() S.kayitlar'ı okur: hesap boyunca geçmiş kayıtlar takılır, sonra ekranın kendi verisi geri konur */
  try {
    S.kayitlar = r.kayitlar.filter(x => T[x.t] || x.t === 'kapanis').map(x => ({ ...x, o: x.t, t: T[x.t] || x.t }));
    IDS.forEach(k => { H[k] = r.haftalar.map(wk => { const o = ozet(k, wk); return { wk, uretim: o.uretim, kayit: ydKayit(o), yetki: o.yetki, kapanis: o.kapanis, sunum: o.sunum }; }); });
  } finally { S.kayitlar = eski; }
  return { haftalar: r.haftalar, H };
}
/* bu haftanın değeri ekrandaki canlı veriden gelir; geçmiş haftalar cepTrend'den */
function ydSeri(o, m) {
  if (!YD.tr || !YD.tr.H[o.k]) return null;
  const wk = BU(), L = YD.tr.H[o.k].filter(x => x.wk < wk).slice(-7).map(x => ({ wk: x.wk, v: x[m] }));
  return [...L, { wk, v: ydDeger(o, m), bu: true }];
}

/* --- parçalar --- */
function ydHalka(oran, { boy = 56, kalin = 6, i = 0, tam = false, ic = '', koyu = false, ad = '' } = {}) {
  const r = 50 - kalin / boy * 50, R = tam ? (koyu ? '#4ADE80' : '#16A34A') : (koyu ? '#7DB3FF' : '#1652D9');
  return `<span class="ydh${koyu ? ' ydky' : ''}" style="--b:${boy}px;--i:${i}"${ad ? ` role="img" aria-label="${esc(ad)}"` : ''}><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="yz" cx="50" cy="50" r="${r.toFixed(1)}" stroke-width="${(kalin / boy * 100).toFixed(1)}"/>${oran > 0 ? `<circle class="yd" cx="50" cy="50" r="${r.toFixed(1)}" stroke-width="${(kalin / boy * 100).toFixed(1)}" stroke="${R}" pathLength="100" stroke-dasharray="${oran.toFixed(1)} 100" transform="rotate(-90 50 50)"/>` : ''}</svg><span class="ydic">${ic}</span></span>`;
}
const ydKota = (q, i, boy = 38) => `<span class="ydq${q.ok ? ' ok' : ''}">${ydHalka(ydOran(q.v, q.h), { boy, kalin: 4.5, i, tam: q.ok, ic: q.v, ad: `${q.ad} ${q.v} / ${q.h}` })}<small>${esc(q.kisa)}</small><em>${q.ok ? '✓ ' : ''}/${q.h}</em></span>`;
/* sütun grafik: geçmiş haftalar açık, bu hafta koyu; üstüne gelince/dokununca hafta ve değer */
function ydSutun(L, en, birim, cls = '') {
  const u = Math.max(1, en);
  return `<span class="ydst ${cls}">${L.map((x, i) => `<i class="${x.bu ? 'bu' : ''}" tabindex="0" data-ip="${esc(haftaYaz(x.wk) + ': ' + sayi(x.v) + ' ' + birim)}" aria-label="${esc(haftaYaz(x.wk) + ', ' + sayi(x.v) + ' ' + birim)}"><u style="height:${x.v ? Math.max(4, x.v / u * 100).toFixed(1) : 0}%;--i:${i}"></u></i>`).join('')}</span>`;
}
const ydSeg = (ad, L, sec, attr) => `<div class="ydseg" role="group" aria-label="${ad}">${L.map(([id, t]) => `<button type="button" ${attr}="${id}" aria-pressed="${id === sec}">${t}</button>`).join('')}</div>`;

/* --- üst özet: ofisin halkaları --- */
function ydOfisHalka(s, gs) {
  const y = Math.floor(s.O.reduce((t, o) => t + ydYuzde(o), 0) / Math.max(1, s.O.length)), tut = L => L.filter(o => o.ortakOk).length;
  const K = ['musteri', 'story', 'icerik', 'fsbo', 'gun'].map((id, i) => { const L = s.O.map(o => o.kota.find(q => q.id === id)), n = L.filter(q => q && q.ok).length; return `<span class="ydq">${ydHalka(ydOran(n, IDS.length), { boy: 46, kalin: 5, i: i + 2, koyu: true, tam: n === IDS.length, ic: n, ad: `${L[0] ? L[0].ad : id}: ${n} / ${IDS.length} danışman tamamladı` })}<small>${esc(L[0] ? L[0].kisa : id)}</small></span>`; }).join('');
  return `<div class="ydofis"><div class="ydobuyuk">${ydHalka(y, { boy: 104, kalin: 10, koyu: true, tam: y >= 100, ic: `<b>%${y}</b>`, ad: `Ofis kota ortalaması yüzde ${y}` })}<div><small>Ofisin kota ortalaması</small><b>${tut(s.O)}/${IDS.length} danışman kotayı tamamladı</b><small>geçen hafta ${tut(gs.O)}/${IDS.length}</small></div></div>
    <div class="ydokota"><small>Her kotayı tamamlayan danışman sayısı</small><div>${K}</div></div></div>`;
}
/* üst özetteki sayı kutularına ofisin 8 haftalık gidişatı */
function ydOfisSerisi(s, m) {
  if (!YD.tr) return '';
  const L = s.O.map(o => ydSeri(o, m)).filter(Boolean); if (!L.length) return '';
  const T = L[0].map((x, i) => ({ ...x, v: L.reduce((t, y) => t + (y[i] ? y[i].v : 0), 0) }));
  return ydSutun(T, Math.max(...T.map(x => x.v)), (YD_OLC[m] || ['', 'sunum'])[1], 'ydmn ydky');
}

/* --- danışmanlar kartı --- */
function ydKart(s, tablo) {
  if (!YD.tr && !YD.yuk) setTimeout(ydYukle, 0);
  const G = { halka: ydHalkalar, sira: ydSiralama, gidis: ydGidisat, tablo: () => tablo };
  return `<section class="kart ypdan yddan"><div class="sb"><h2>Danışmanlarım · bu hafta</h2></div>
  ${ydSeg('Görünüm', [['halka', 'Halkalar'], ['sira', 'Sıralama'], ['gidis', 'Gidişat'], ['tablo', 'Tablo']], YD.gor, 'data-ydgor')}
  ${G[YD.gor](s)}</section>`;
}
function ydHalkalar(s) {
  const L = [...s.O].sort((a, b) => ydYuzde(b) - ydYuzde(a) || b.uretim - a.uretim || ydKayit(b) - ydKayit(a));
  return `<p class="not">Fotoğrafın çevresindeki halka haftalık kotanın ne kadarının dolduğunu gösterir. Karta dokununca ayrıntı açılır.</p><div class="ydizg">${L.map((o, n) => {
    const y = ydYuzde(o), sr = ydSeri(o, 'kayit');
    return `<button type="button" class="ydk" data-ydkisi="${o.k}" aria-label="${esc(KISI[o.k])}, kota yüzde ${y}, ayrıntıyı aç">
      <span class="ydfoto">${ydHalka(y, { boy: 84, kalin: 7, i: n, tam: o.ortakOk, ic: FOTO(o.k) })}</span>
      <span class="ydad"><b>${esc(KISA(o.k))}</b><strong>%${y}</strong></span>
      <span class="ydqs">${o.kota.map((q, i) => ydKota(q, n + i)).join('')}</span>
      <span class="ydalt"><span><small>Üretim</small><b>${o.uretim}</b></span><span><small>Yetki</small><b>${o.yetki}</b></span><span><small>İşlem</small><b>${sayi(o.kapanis)}</b></span>${sr ? `<span class="ydson"><small>Son 8 hafta</small>${ydSutun(sr, Math.max(...sr.map(x => x.v)), 'kayıt', 'ydmn').replace(/ tabindex="0"/g, '')}</span>` : ''}</span></button>`;
  }).join('')}</div>`;
}
function ydSiralama(s) {
  const kat = YD.kat, al = o => kat === 'Islem' ? o.kapanis : kat === 'Portfoy' ? o.yetki : o.uretim;
  const L = [...s.L[kat], ...s.O.filter(o => !s.L[kat].includes(o))], en = Math.max(kat === 'Uretim' ? ESIK * 1.1 : 1, ...L.map(al));
  const acik = { Islem: `Satılık kapanış ${ISLEM_AG.satilik}, kiralık kapanış ${ISLEM_AG.kiralik} değer. Eşitlikte Kapora İste ve Kira Masası kaydı olan öne geçer.`, Portfoy: 'Bu hafta alınan yetki sayısı. Eşitlikte yetkiyi önce alan üstte.', Uretim: `Bu haftanın üretim puanı. Kesik çizgi, havuz hakkı için gereken ${ESIK} puan.` }[kat];
  return `${ydSeg('Sıralama', Object.entries(KATAD), kat, 'data-ydkat')}<p class="not">${acik}</p><div class="ydsir">${L.map((o, i) => { const v = al(o), var_ = s.L[kat].includes(o); return `<button type="button" class="yds" data-ydkisi="${o.k}"><i class="ydno">${var_ ? i + 1 : '–'}</i>${FOTO(o.k)}<b>${esc(KISA(o.k))}</b><span class="ydbar">${v ? `<u style="width:${(v / en * 100).toFixed(1)}%;--i:${i}"></u>` : ''}${kat === 'Uretim' ? `<s style="left:${(ESIK / en * 100).toFixed(1)}%"></s>` : ''}</span><em>${sayi(v)}</em></button>`; }).join('')}</div>`;
}
function ydGidisat(s) {
  const seg = ydSeg('Ölçü', Object.entries(YD_OLC).map(([k, v]) => [k, v[0]]), YD.olc, 'data-ydolc');
  if (!YD.tr) return seg + (YD.t && !YD.yuk ? '<p class="not">Geçmiş haftalar şu an alınamadı. Birkaç dakika sonra yeniden denenecek.</p>' : '<div class="iskelet"><i></i><i></i><i class="h"></i></div>');
  const [, birim] = YD_OLC[YD.olc], L = s.O.map(o => { const r = ydSeri(o, YD.olc); return { o, r, top: r.reduce((t, x) => t + x.v, 0) }; }).sort((a, b) => b.top - a.top);
  const en = Math.max(...L.flatMap(x => x.r.map(y => y.v)));
  return `${seg}<p class="not">Son 8 hafta, danışmanların hepsi aynı ölçekte. Koyu sütun bu hafta ve henüz sürüyor.</p><div class="ydgz">${L.map(({ o, r, top }) => `<div class="ydg"><button type="button" class="ydgb" data-ydkisi="${o.k}">${FOTO(o.k)}<b>${esc(KISA(o.k))}</b><span><strong>${sayi(top)}</strong> ${birim}</span></button>${ydSutun(r, en, birim)}<div class="ydeks"><small>${tarihYaz(r[0].wk)}</small><small>bu hafta ${sayi(r[r.length - 1].v)}</small></div></div>`).join('')}</div>`;
}

/* --- danışman ayrıntısı (pencere) --- */
function ydDetay() {
  const k = YD.kisi, wk = BU(), s = sonuc(wk), o = s.O.find(x => x.k === k); if (!o) return '';
  const y = ydYuzde(o), g = ozet(k, ekle(wk, -7)), eks = eksikler(o);
  const sira = kat => { const i = s.L[kat].findIndex(x => x.k === k); return i < 0 ? 'sırada değil' : (i + 1) + '. sırada'; };
  const gunluk = (x, w) => [0, 1, 2, 3, 4, 5, 6].map(i => x.r.filter(z => z.t !== 'etki' && z.t !== 'yorum' && gunKey(z.ts) === ekle(w, i)).length);
  const a = gunluk(o, wk), b = gunluk(g, ekle(wk, -7)), en = Math.max(1, ...a, ...b), GN = ['Pzt', 'Sal', 'Çrş', 'Prş', 'Cum', 'Cmt', 'Paz'];
  const mt = typeof YT !== 'undefined' && YT.mt && YT.mt.find(x => ytAnahtar(x.ad) === ytAnahtar(KISI[k])), ku = typeof YT !== 'undefined' && YT.ku && (YT.ku[k] || { bugun: 0, gun7: 0 });
  const graf = m => { const r = ydSeri(o, m); return r ? `<div class="ydg"><div class="ydgb"><b>${YD_OLC[m][0]}, son 8 hafta</b><span>bu hafta <strong>${sayi(r[7] ? r[7].v : r[r.length - 1].v)}</strong></span></div>${ydSutun(r, Math.max(...r.map(x => x.v)), YD_OLC[m][1])}<div class="ydeks"><small>${tarihYaz(r[0].wk)}</small><small>bu hafta</small></div></div>` : ''; };
  const Z = YD.tr ? ['uretim', 'kayit', 'yetki', 'kapanis'].map(m => ydSeri(o, m)) : null;
  return `<div class="ydpen" role="dialog" aria-modal="true" aria-label="${esc(KISI[k])}">
    <div class="ydpust"><button type="button" data-ydgec="-1" aria-label="Önceki danışman">‹</button><small>${haftaYaz(wk)} haftası</small><button type="button" data-ydgec="1" aria-label="Sonraki danışman">›</button><button type="button" data-ydkapat="1" aria-label="Kapat">×</button></div>
    <div class="ydpic">
    <div class="ydpbas">${ydHalka(y, { boy: 112, kalin: 9, tam: o.ortakOk, koyu: true, ic: FOTO(k) })}<div><h2>${esc(KISI[k])}</h2><b>%${y}</b><small>haftalık kota · ${o.kota.filter(q => q.ok).length}/${o.kota.length} başlık tamam</small></div></div>
    <div class="ydqs buyuk">${o.kota.map((q, i) => ydKota(q, i + 1, 54)).join('')}</div>
    <p class="ydeksik">${eks.length ? '<b>Kalan:</b> ' + esc(eks.join(', ')) : '<b>Ortak kota tamam.</b>'}</p>
    <div class="ydkut">${[['Üretim', o.uretim, 'Uretim'], ['Portföy', o.yetki, 'Portfoy'], ['İşlem', sayi(o.kapanis), 'Islem']].map(([ad, v, kat]) => `<div><small>${ad}</small><b>${v}</b><em>${sira(kat)}</em></div>`).join('')}</div>
    <div class="ydg"><div class="ydgb"><b>Gün gün kayıt</b><span class="ydlej"><i class="bu"></i>bu hafta <i></i>geçen hafta</span></div><div class="ydgun">${GN.map((n, i) => `<div data-ip="${n}: bu hafta ${a[i]}, geçen hafta ${b[i]}" tabindex="0"><span><u style="height:${b[i] / en * 100}%;--i:${i}"></u><u class="bu" style="height:${a[i] / en * 100}%;--i:${i}"></u></span><small>${n}</small></div>`).join('')}</div></div>
    <div class="ydiki">${graf('uretim')}${graf('kayit')}</div>
    ${mt || ku ? `<div class="ydkut dort">${mt ? `<div><small>Müşteri</small><b>${mt.musteri}</b><em>kayıtlı</em></div><div class="${mt.geciken ? 'kotu' : ''}"><small>Geciken arama</small><b>${mt.geciken}</b><em>günü geçti</em></div><div class="${mt.sessiz > 5 ? 'kotu' : ''}"><small>Sessiz müşteri</small><b>${mt.sessiz}</b><em>14+ gün temas yok</em></div>` : ''}${ku ? `<div class="${ku.gun7 <= 2 ? 'kotu' : ''}"><small>Cep'i açtı</small><b>${ku.gun7}/7</b><em>${ku.bugun ? 'bugün açtı' : 'bugün açmadı'}</em></div>` : ''}</div>` : ''}
    ${Z && Z[0] ? `<details class="yddt"><summary>Hafta hafta tablo</summary><div class="scroll"><table class="t"><thead><tr><th scope="col">Hafta</th>${Object.values(YD_OLC).map(x => `<th scope="col">${x[0]}</th>`).join('')}</tr></thead><tbody>${Z[0].map((x, i) => `<tr><th scope="row">${haftaYaz(x.wk)}</th>${Z.map(z => `<td>${sayi(z[i].v)}</td>`).join('')}</tr>`).reverse().join('')}</tbody></table></div></details>` : ''}
    </div></div>`;
}
let YD_ODAK = null;
function ydAc(k) {
  let d = document.getElementById('ydPerde');
  if (!d) { d = document.createElement('div'); d.id = 'ydPerde'; document.body.appendChild(d); YD_ODAK = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.ydkisi : null; }
  YD.kisi = k; d.className = 'ydanim'; d.style.setProperty('--g0', '0ms'); d.innerHTML = ydDetay();
  document.documentElement.classList.add('ydkilit');
  const x = d.querySelector('[data-ydkapat]'); if (x) x.focus({ preventScroll: true });
}
function ydKapat() {
  const d = document.getElementById('ydPerde'); if (!d) return;
  d.remove(); YD.kisi = null; document.documentElement.classList.remove('ydkilit');
  const b = YD_ODAK && document.querySelector(`#uyg [data-ydkisi="${YD_ODAK}"]`); if (b) b.focus({ preventScroll: true });
}
/* Dolma efekti yalnız ekran açılınca, görünüm ya da değer değişince oynar. Veri tazelenirken ekran yeniden çizilirse kaldığı yerden sürer. */
function ydAnim(kok) {
  const dan = kok.querySelector('.yddan'); if (!dan) { YD.imza = ''; return; }
  const imza = [YD.gor, YD.kat, YD.olc, ...[...kok.querySelectorAll('.ydh[aria-label],.ydsir em')].map(x => x.getAttribute('aria-label') || x.textContent)].join('|');
  if (imza !== YD.imza) { YD.imza = imza; YD.t0 = Date.now(); }
  const g = Date.now() - YD.t0;
  if (g < 2400) { kok.style.setProperty('--g0', -g + 'ms'); kok.classList.add('ydanim'); clearTimeout(YD.bek); YD.bek = setTimeout(() => kok.classList.remove('ydanim'), 2500 - g); } else kok.classList.remove('ydanim');
}
document.addEventListener('click', e => {
  const t = e.target, al = a => { const b = t.closest(`[${a}]`); return b && b.getAttribute(a); };
  let v;
  if ((v = al('data-ydgor'))) { YD.gor = v; ciz(); } else if ((v = al('data-ydkat'))) { YD.kat = v; ciz(); } else if ((v = al('data-ydolc'))) { YD.olc = v; ciz(); }
  else if ((v = al('data-ydkisi'))) ydAc(v);
  else if ((v = al('data-ydgec'))) { const i = IDS.indexOf(YD.kisi); ydAc(IDS[(i + Number(v) + IDS.length) % IDS.length]); }
  else if (al('data-ydkapat') || t.id === 'ydPerde') ydKapat();
});
document.addEventListener('keydown', e => {
  if (!YD.kisi) return;
  if (e.key === 'Escape') { ydKapat(); return; }
  if (e.key !== 'Tab') return;
  const L = [...document.querySelectorAll('#ydPerde button,#ydPerde summary,#ydPerde [tabindex="0"]')], son = L[L.length - 1];
  if (e.shiftKey && document.activeElement === L[0]) { e.preventDefault(); son.focus(); } else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); L[0].focus(); }
});
