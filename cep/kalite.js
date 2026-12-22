/* Doğuş Cep · Kalite göstergeleri (Umut 20.12: "sayı değil kalite"; 22.12 "tamam başla").
   Dört gösterge, her biri ofis oranıyla karşılaştırılır (Nerede tıkanıyor ile aynı renk dili):
     İlk dönüş = ofis talebi danışmana düştükten sonra 2 saat içinde ilk takip notu (arama saati kaydı yok → ilk kayıtlı dönüş)
     Takip     = açık müşterilerde "sonraki adım" yazılmış olanlar (+ iki ve üzeri not, hatırlatma, gecikmiş, "Yeni"de kalan)
     Sosyal    = Instagram gönderi başına etkileşim: (beğeni + yorum) / takipçi. Kaydedilen post/story sayısı yanında
     FSBO      = Cep'te sonucu işaretlenen aramadan randevu; randevudan yetki
   Havuz talepleri (11 Ocak'tan) ilk dönüş ve sonuç süresinde ayrıca işaretlenir.
   Puan ve kota GETİRMEZ; yalnız Umut ve Makbule görür (sekme 'kal'). Sunucu: danisman-takip CepKalite.js (action cepKalite). */
const KAL = { v: null, t: 0, yuk: false, hata: '', donem: '90', kisi: '' };
const KL_DAN = ['aysegul_alpay', 'aysun', 'evsen', 'gamze', 'gizem', 'irem', 'ismet', 'orhan', 'ozlem_varol'];
const klYetkili = () => !!(CO() && CO().isAdmin && ['umut', 'makbule'].includes(CO().id));
const klYuzde = (a, b) => b ? '%' + Math.round(a * 100 / b).toLocaleString('tr-TR') : '–';
const klOn = n => (Math.round(n * 10) / 10).toLocaleString('tr-TR');
const klSure = dk => dk == null ? '–' : dk < 60 ? dk + ' dk' : dk < 48 * 60 ? klOn(dk / 60) + ' saat' : Math.round(dk / 1440) + ' gün';
const klOrtanca = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const KL_AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const klGun = s => { const p = String(s || '').slice(0, 10).split('-'); return p.length === 3 ? `${+p[2]} ${KL_AY[+p[1] - 1]}` : ''; };

async function klYukle(zorla) {
  if (!klYetkili() || S.goz || KAL.yuk) return;
  if (!zorla && KAL.v && Date.now() - KAL.t < 120000) return;
  KAL.yuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepKalite', { zorla: zorla ? 1 : '' }); if (r && r.success) { KAL.v = r; KAL.t = Date.now(); KAL.hata = ''; } else KAL.hata = (r && r.error) || 'Veri alınamadı.'; }
  catch (e) { KAL.hata = 'Bağlantı hatası, yenileyin.'; }
  KAL.yuk = false; if (S.sekme === 'kal') ciz();
}
function klBas() {
  const bugun = (KAL.v && KAL.v.bugun) || new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
  if (KAL.donem === 'yil') return bugun.slice(0, 4) + '-01-01';
  return new Date(Date.parse(bugun) - (+KAL.donem) * 864e5).toISOString().slice(0, 10);
}
/* Bir danışmanın (id boşsa 9 danışmanın) dönem rakamları */
function klRakam(id) {
  const V = KAL.v, b = klBas(), ben = d => id ? d === id : KL_DAN.includes(d);
  const T = V.talepler.filter(x => x.t.slice(0, 10) >= b && ben(x.d));
  const ilk = T.filter(x => x.ilk != null).map(x => x.ilk), son = T.filter(x => x.son != null);
  const G = V.gonderi.filter(x => x.t >= b && x.d.some(ben));
  const oranlar = G.filter(x => x.tk > 0).map(x => ((x.b || 0) + x.y) * 100 / x.tk);
  const K = V.kayit.filter(x => x.t >= b && ben(x.d)), F = V.fzbo.filter(x => x.t >= b && ben(x.d)), FS = V.fsbo.filter(x => x.t >= b && ben(x.d));
  const dk = {}; F.forEach(x => { const k = x.d + '|' + x.z; dk[k] = (dk[k] || 0) + 1; });
  const tk = {}; KL_DAN.filter(ben).forEach(d => { const x = V.takip[d] || {}; Object.keys(x).forEach(a => tk[a] = (tk[a] || 0) + x[a]); });
  return {
    T, talep: T.length, ilk2: ilk.filter(v => v <= 120).length, ilk24: ilk.filter(v => v <= 1440).length, notsuz: T.length - ilk.length,
    ortIlk: klOrtanca(ilk), sonuc: son.length, ortSon: klOrtanca(son.map(x => x.son)), havuz: T.filter(x => x.h).length,
    gonderi: G.length, begeni: G.reduce((t, x) => t + (x.b || 0), 0), yorum: G.reduce((t, x) => t + x.y, 0),
    etk: oranlar.length ? oranlar.reduce((t, v) => t + v, 0) / oranlar.length : 0, etkN: oranlar.length, ortak: G.some(x => x.ort),
    post: K.filter(x => x.k === 'p').length, story: K.filter(x => x.k === 's').length,
    fzbo: F.length, toplu: Object.values(dk).filter(n => n >= 3).reduce((t, n) => t + n, 0),
    sonucF: FS.length, ulas: FS.filter(x => x.s !== 'Ulaşılamadı').length, randevu: FS.filter(x => x.s === 'Randevu').length,
    istemiyor: FS.filter(x => x.s === 'İstemiyor').length, yetki: FS.filter(x => x.y).length, kendi: FS.filter(x => x.kendi).length,
    ...tk
  };
}
/* Göstergeler. g/c: girdi/çıktı; min: 30 günde oran söylemek için gereken en az girdi (90 gün ve yıl ×3). */
const KL_GOS = [
  { id: 'donus', ad: 'İlk dönüş', kisa: 'Dönüş', alt: 'Ofis talebi → 2 saat içinde ilk not', g: R => R.talep, c: R => R.ilk2, min: 3, gAd: 'talep', cAd: '2 saat içinde' },
  { id: 'takip', ad: 'Takip kalitesi', kisa: 'Takip', alt: 'Açık müşteri → sonraki adım yazılı', g: R => R.acik, c: R => R.adim, min: 5, sabit: 1, gAd: 'açık', cAd: 'sonraki adımlı' },
  { id: 'sosyal', ad: 'Sosyal etkileşim', kisa: 'Sosyal', alt: 'Gönderi başına (beğeni + yorum) / takipçi', g: R => R.etkN, oran: R => R.etk, min: 3, gAd: 'gönderi', yuzde: 1 },
  { id: 'fsbo', ad: 'FSBO dönüşümü', kisa: 'FSBO', alt: 'Sonucu işaretlenen arama → randevu', g: R => R.sonucF, c: R => R.randevu, min: 8, gAd: 'sonuçlu arama', cAd: 'randevu' }
];
function klDurum(a, R, O) {
  const kat = (KAL.donem === '30' || a.sabit) ? 1 : 3, g = a.g(R) || 0, og = a.g(O) || 0;
  const oran = a.oran ? a.oran(R) : g ? a.c(R) / g : 0, ofis = a.oran ? a.oran(O) : og ? a.c(O) / og : 0;
  if (!g) return { a, d: 'yok', g, oran, ofis, rel: 0 };
  const rel = ofis ? oran / ofis : 1;
  if (g < a.min * kat) return { a, d: 'az', g, oran, ofis, rel };
  return { a, d: rel >= 0.85 ? 'iyi' : rel >= 0.5 ? 'orta' : 'tikali', g, oran, ofis, rel };
}
const klBicim = (a, o) => a.yuzde ? '%' + klOn(o) : '%' + Math.round(Math.min(1, o) * 100).toLocaleString('tr-TR');
const klOran = x => x.d === 'yok' ? '–' : klBicim(x.a, x.oran);
const KL_DURUM_AD = { iyi: 'İyi', orta: 'Ofisin gerisinde', tikali: 'Çok geride', az: 'Veri az', yok: 'Veri yok' };
function klCip(x) {
  const alt = x.d === 'yok' ? (x.a.id === 'fsbo' ? 'sonuç kaydı yok' : 'kayıt yok') : x.a.yuzde ? `${x.g} gönderi` : `${x.g} ${x.a.gAd}`;
  return `<div class="tncip ${x.d}" title="${esc(x.a.alt)}"><small>${esc(x.a.kisa)}</small><b>${klOran(x)}</b><em>${esc(alt)}</em></div>`;
}
function klKutu(n, a, e) { return `<div><b>${n}</b><span>${a}</span>${e ? `<em>${e}</em>` : ''}</div>`; }

function vKalite() {
  if (!klYetkili() || S.goz) return `<header class="ust"><div><h1>Kalite göstergeleri</h1></div></header><section class="kart"><p class="not">Bu ekran yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!KAL.v && !KAL.yuk && !KAL.hata) setTimeout(klYukle, 0);
  const V = KAL.v, donemAd = { '30': 'Son 30 gün', '90': 'Son 90 gün', yil: 'Yıl başından beri' }[KAL.donem];
  let kutu = '', O = null;
  if (V) {
    O = klRakam('');
    kutu = `<div class="mthsay dnsay">${[
      klKutu(klYuzde(O.ilk2, O.talep), 'İlk dönüş 2 saatte', `${O.talep} talep · ortanca ${klSure(O.ortIlk)}`),
      klKutu(klYuzde(O.adim, O.acik), 'Sonraki adımı yazılı', `${O.acik} açık müşteri`),
      klKutu(O.etkN ? '%' + klOn(O.etk) : '–', 'Gönderi etkileşimi', `${O.gonderi} gönderi · takipçiye oran`),
      klKutu(O.sonucF ? klYuzde(O.randevu, O.sonucF) : '–', 'FSBO aramadan randevu', O.sonucF ? `${O.sonucF} sonuçlu arama` : `${O.fzbo} arama · sonuç kaydı yok`)
    ].join('')}</div>`;
  }
  const hero = `<section class="kart mthero bvip dnhero tnhero klhero">
    <div class="mthbas"><div><small>Yalnız yönetim görür · puan ve kota getirmez</small><h1>Kalite göstergeleri</h1><p class="mtnob">Kaç tane değil, nasıl: talebe ilk dönüş, takip, sosyal medya etkileşimi ve FSBO'dan randevuya dönüş</p></div>
    <button class="mtyen${KAL.yuk ? ' don' : ''}" data-klyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${V ? kutu : '<div class="mthsay iskelet"><i></i><i></i></div>'}
    ${KAL.hata ? `<p class="mthata">${esc(KAL.hata)}</p>` : ''}</section>`;
  const seg = `<nav class="mtseg dnseg" role="tablist">${[['30', 'Son 30 gün'], ['90', 'Son 90 gün'], ['yil', 'Yıl başından']].map(([id, ad]) => `<button role="tab" data-kldonem="${id}" aria-selected="${KAL.donem === id}"><span>${ad}</span></button>`).join('')}</nav>`;
  if (!V) return hero + seg + '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>';

  /* Danışman listesi: ofisin en gerisinde kalan üstte */
  const L = KL_DAN.map(id => { const R = klRakam(id), B = KL_GOS.map(a => klDurum(a, R, O)), G = B.filter(x => x.d === 'iyi' || x.d === 'orta' || x.d === 'tikali');
    return { id, R, B, skor: G.length ? G.reduce((t, x) => t + Math.min(1.5, x.rel), 0) / G.length : 9, zayif: G.slice().sort((x, y) => x.rel - y.rel)[0] }; })
    .sort((a, b) => a.skor - b.skor);
  if (!KAL.kisi || !KL_DAN.includes(KAL.kisi)) KAL.kisi = L[0].id;
  const satir = x => `<button type="button" class="tnsat${KAL.kisi === x.id ? ' sec' : ''}" data-klkisi="${x.id}">
      <div class="dnkim">${FOTO(x.id)}<div class="f"><b>${esc(KISA(x.id))}</b><small class="${x.zayif && x.zayif.d !== 'iyi' ? x.zayif.d : 'iyi'}">${x.zayif && x.zayif.d !== 'iyi' ? 'Geride: ' + esc(x.zayif.a.ad) : x.zayif ? 'Ofis oranında' : 'Veri az'}</small></div></div>
      <div class="tncipler">${x.B.map(klCip).join('')}</div></button>`;
  const liste = `<section class="kart tnliste"><div class="sb"><h2>Danışmana göre</h2><small class="dnalt">${donemAd} · 9 danışman · ofisin en gerisinde olan üstte</small></div>
    <div class="tnlej"><span class="iyi">Ofis oranında</span><span class="orta">Ofisin gerisinde</span><span class="tikali">Çok geride</span><span class="az">Veri az</span></div>
    ${L.map(satir).join('')}</section>`;

  /* Seçili danışman: dört kart */
  const X = L.find(x => x.id === KAL.kisi), R = X.R, Bx = id => X.B.find(b => b.a.id === id);
  const bar = (x) => `<div class="tnbar"><i style="width:${Math.max(x.g ? 2 : 0, Math.min(100, x.rel * 50)).toFixed(1)}%"></i><s style="left:50%" title="Ofis ${klBicim(x.a, x.ofis)}"></s></div>
    <small class="tnofis">Çizgi ofis oranı: ${klBicim(x.a, x.ofis)}</small>`;
  const sayi = (L2) => `<div class="klsay">${L2.map(([n, a]) => `<div><b class="num">${n}</b><span>${a}</span></div>`).join('')}</div>`;
  const bas = (x) => `<div class="tnab"><div><b>${esc(x.a.ad)}</b><small>${esc(x.a.alt)}</small></div><span class="tndr">${KL_DURUM_AD[x.d]}</span></div>`;
  const gec = R.T.filter(x => x.ilk == null || x.ilk > 120).sort((a, b) => (b.ilk == null ? 1e9 : b.ilk) - (a.ilk == null ? 1e9 : a.ilk) || (a.t < b.t ? 1 : -1)).slice(0, 6);
  const donK = (x => `<div class="tnadim ${x.d}">${bas(x)}
      ${sayi([[R.talep, 'talep'], [R.ilk2, '2 saat içinde'], [R.ilk24, '24 saat içinde'], [R.notsuz, 'hiç not yok']])}
      ${x.g ? bar(x) : ''}
      <small class="tnofis">Ortanca ilk dönüş ${klSure(R.ortIlk)} · sonuç notu ${R.sonuc} talepte${R.sonuc ? `, ortanca ${klSure(R.ortSon)}` : ''}${R.havuz ? ` · ${R.havuz} havuz talebi` : ''}</small>
      ${gec.length ? `<div class="klgec"><small>2 saati geçen ya da notu olmayan talepler</small>${gec.map(t => `<div><span>${esc(t.ad || 'Müşteri')}<em>${klGun(t.t)} · ${t.kay}${t.h ? ' · havuz' : ''}</em></span><b class="${t.ilk == null ? 'yok' : ''}">${t.ilk == null ? 'not yok' : klSure(t.ilk)}</b></div>`).join('')}</div>` : ''}</div>`)(Bx('donus'));
  const takK = (x => `<div class="tnadim ${x.d}">${bas(x)}
      ${sayi([[R.acik, 'açık müşteri'], [R.adim, 'sonraki adımlı'], [R.iki, 'iki ve üzeri not'], [R.notlu30, 'son 30 günde notlu']])}
      ${x.g ? bar(x) : ''}
      <small class="tnofis">${R.yeni} müşteri hiç not almadan "Yeni"de · takip tarihi geçip not yazılmayan ${R.gecikmis} · hatırlatma kurulu ${R.hat}</small></div>`)(Bx('takip'));
  const sosK = (x => `<div class="tnadim ${x.d}">${bas(x)}
      ${sayi([[R.gonderi, 'Instagram gönderisi'], [R.gonderi ? klOn(R.begeni / R.gonderi) : '–', 'gönderi başı beğeni'], [R.gonderi ? klOn(R.yorum / R.gonderi) : '–', 'gönderi başı yorum'], [`${R.post} / ${R.story}`, 'Cep\'e kayıtlı post / story']])}
      ${x.g ? bar(x) : ''}
      <small class="tnofis">${R.ortak ? 'Orhan ve Aysun ortak hesabı ikisine de yazılır · ' : ''}Story izlenmesi Instagram'dan okunamıyor; story yalnız kayıt sayısıyla görünür.</small></div>`)(Bx('sosyal'));
  const fsK = (x => `<div class="tnadim ${x.d}">${bas(x)}
      ${sayi([[R.fzbo, 'kayıtlı arama'], [R.sonucF, 'sonucu işaretli'], [R.randevu, 'randevu'], [R.yetki, 'yetki']])}
      ${x.g ? bar(x) : ''}
      <small class="tnofis">${R.sonucF ? `${R.ulas} ulaşıldı · ${R.istemiyor} istemiyor${R.kendi ? ` · ${R.kendi} kendi ilanı` : ''} · ` : 'Eski kayıtlarda ilan ve sonuç yok; 1 Ocak\'tan Cep\'teki FSBO kaydı sonucu tutar. · '}${R.toplu ? `${R.toplu} arama aynı dakikada art arda girilmiş` : 'toplu giriş yok'}</small></div>`)(Bx('fsbo'));
  const detay = `<section class="kart tndetay"><div class="tndbas">${FOTO(X.id)}<div><small>${donemAd}</small><h2>${esc(KISI[X.id] || KISA(X.id))}</h2></div></div>
    ${donK}${takK}${sosK}${fsK}</section>`;

  const nasil = `<section class="kart dnnasil"><h2>Nasıl ölçülüyor</h2>
    <div class="dnnm"><b>İlk dönüş</b><span>Site formu ya da 0216 WhatsApp talebinin danışmana düştüğü an (ofis yönlendirmesi ya da havuzdan verilişte o an) ile danışmanın ilk takip notu arasındaki süre. Arama saati kaydedilmediği için ölçü ilk kayıtlı dönüştür. Asistan ve otomatik notlar sayılmaz.</span></div>
    <div class="dnnm"><b>Takip</b><span>Müşteri Takip'te açık kayıtlar (Nerede tıkanıyor ile aynı). Sonraki adım, iki ve üzeri not, hatırlatma ve "Yeni"de kalan bugünkü duruma göredir.</span></div>
    <div class="dnnm"><b>Sosyal</b><span>Her gece danışman hesaplarının son 25 gönderisinin beğeni ve yorumu okunur; takipçi sayısına bölünür. Beğeniyi gizleyen hesapta yalnız yorum sayılır.</span></div>
    <div class="dnnm"><b>FSBO</b><span>Cep'te Kaydet › FSBO ile sonucu işaretlenen aramalar (ofis listesi ve kendi ilanları). Randevu ilanı Müşteri Takip'e mülk sahibi olarak açar; yetki ilan "yetki" olunca ya da o kayıtta "Yetki aldım" notu yazılınca sayılır.</span></div>
    <div class="dnnm"><b>Karar</b><span>Oran ofis oranının %85'i ve üstündeyse ofis oranında, %50–85 arası geride, altı çok geride. Veri azsa oran yerine "veri az" yazar. Puan ve kota getirmez, danışman bu ekranı görmez.</span></div>
    <small class="dnalt">Son güncelleme ${V.guncel ? esc(new Date(V.guncel).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) : ''}</small></section>`;
  return hero + seg + `<div class="dnizgara tnizgara klizgara"><div class="dnsol">${liste}${nasil}</div><div class="dnsag">${detay}</div></div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-kldonem],[data-klkisi],[data-klyenile]'); if (!t || S.sekme !== 'kal') return;
  if (t.dataset.kldonem) KAL.donem = t.dataset.kldonem;
  else if (t.dataset.klkisi) { KAL.kisi = t.dataset.klkisi; if (window.innerWidth < 1100) setTimeout(() => { const d = document.querySelector('.tndetay'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); }
  else if (t.dataset.klyenile) { klYukle(true); return; }
  ciz();
});
