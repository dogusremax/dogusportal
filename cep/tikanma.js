/* Doğuş Cep · Nerede tıkanıyor (Umut 20.12: "danışmanın neden işlem yapamadığını gösteren sistem";
   "uygulama yalnızca ne yaptığını değil, nerede tıkandığını da göstermeli").
   Dört basamak, her biri ofis oranıyla karşılaştırılır:
     İletişim  = arama (FSBO + etki çevresi) → randevu (1. sunum)       → düşükse iletişim becerisi
     İkna      = 1. sunum → yetki                                        → düşükse sunum ve ikna becerisi
     Pazarlama = yetki → gösterim (alıcı getirme)                        → düşükse pazarlama
     Disiplin  = Müşteri Takip'te açık kayıt → son 30 günde not yazılan  → düşükse takip disiplini
   Girdi azsa oran söylenmez, "faaliyet az" denir. Puan ve kota getirmez; yalnız Umut ve Makbule görür (sekme 'tkn').
   Sunucu: danisman-takip CepTikanma.js (action cepTikanma). */
const TKN = { v: null, t: 0, yuk: false, hata: '', donem: '90', kisi: '' };
const TK_DAN = ['aysegul_alpay', 'aysun', 'evsen', 'gamze', 'gizem', 'irem', 'ismet', 'orhan', 'ozlem_varol'];
const tkYetkili = () => !!(CO() && CO().isAdmin && ['umut', 'makbule'].includes(CO().id));
const tkSay = n => (Math.round(n * 10) / 10).toLocaleString('tr-TR');
const tkYuzde = (a, b) => b ? '%' + Math.round(a * 100 / b).toLocaleString('tr-TR') : '–';
/* Basamaklar. min: o dönemde oran söylemek için gereken en az girdi (30 gün için; 90 gün ve yıl ×3). */
const TK_ADIM = [
  { id: 'iletisim', ad: 'İletişim', kisa: 'İletişim', gir: 'arama', cik: 'randevu', girAd: 'arama', girDan: 'aramadan', cikAd: 'randevu', min: 8,
    alt: 'Arama → randevu (1. sunum)', oneri: 'İletişim becerisi geliştirilmeli: arama açılışı, itiraz karşılama ve randevu isteme. Danışman Koçu\'nda arama provası önerilir.' },
  { id: 'ikna', ad: 'Sunum ve ikna', kisa: 'İkna', gir: 'randevu', cik: 'yetki', girAd: 'sunum', girDan: 'sunumdan', cikAd: 'yetki', min: 3,
    alt: '1. sunum → yetki', oneri: 'Sunum ve ikna becerisi geliştirilmeli: fiyat konuşması, değerleme sunumu ve 2. sunumla kapanış. Koç\'ta sunum provası önerilir.' },
  { id: 'pazarlama', ad: 'Pazarlama', kisa: 'Pazarlama', kat: 1, gir: 'yetki', cik: 'gosterim', girAd: 'yetki', girDan: 'yetkiden', cikAd: 'gösterim', min: 2,
    alt: 'Yetki → gösterim (alıcı getirme)', oneri: 'Pazarlama geliştirilmeli: ilan metni ve fotoğrafı, sosyal medya paylaşımı ve alıcı listesine duyuru. Sosyal Medya Uzmanım önerilir.' },
  { id: 'disiplin', ad: 'Takip disiplini', kisa: 'Takip', gir: 'acik', cik: 'notlu', girAd: 'açık kayıt', girDan: 'açık kayıttan', cikAd: 'son 30 günde notlu', min: 5,
    alt: 'Açık müşteri → son 30 günde not', oneri: 'Takip disiplini çözülmeli: her gün Müşteri Takip notu, her müşteriye sonraki adım ve hatırlatma.' }
];
/* Adı tkYukle idi: takvim.js’teki aynı adlı işlevi eziyordu, 20.12’den beri Takvimim yüklenmiyordu (23.12). */
async function tknYukle(zorla) {
  if (!tkYetkili() || S.goz || TKN.yuk) return;
  if (!zorla && TKN.v && Date.now() - TKN.t < 120000) return;
  TKN.yuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepTikanma', { zorla: zorla ? 1 : '' }); if (r && r.success) { TKN.v = r; TKN.t = Date.now(); TKN.hata = ''; } else TKN.hata = (r && r.error) || 'Veri alınamadı.'; }
  catch (e) { TKN.hata = 'Bağlantı hatası, yenileyin.'; }
  TKN.yuk = false; if (S.sekme === 'tkn') ciz();
}
/* Bir danışmanın (ya da ofisin) dönem rakamları; disiplin her dönemde aynı (bugünkü durum). */
function tkRakam(id) {
  const P = TKN.v.donem[TKN.donem], D = TKN.v.disiplin;
  const topla = (L, k) => L.reduce((t, x) => t + ((x && x[k]) || 0), 0);
  if (id) return { ...P[id], ...D[id] };
  if (P._ofis) return { ...P._ofis, ...(D._ofis || {}) };   // danışmana giden cevap: yalnız ofis toplamı (Gelişim planım)
  const r = {}; ['arama', 'randevu', 'sunum2', 'yetki', 'gosterim', 'kapora', 'kapanis'].forEach(k => r[k] = topla(TK_DAN.map(d => P[d]), k));
  ['acik', 'notlu', 'gecikmis', 'hatirlatma'].forEach(k => r[k] = topla(TK_DAN.map(d => D[d]), k));
  return r;
}
/* Basamak durumu: iyi / orta / tikali / az (girdi az) / yok (hiç girdi yok) */
function tkDurum(a, R, O) {
  const kat = (TKN.donem === '30' || a.id === 'disiplin') ? 1 : 3;
  const g = R[a.gir] || 0, c = R[a.cik] || 0, og = O[a.gir] || 0, oc = O[a.cik] || 0;
  const oran = g ? c / g : 0, ofis = og ? oc / og : 0;
  if (!g) return { d: 'yok', g, c, oran, ofis, rel: 0 };
  if (g < a.min * kat) return { d: 'az', g, c, oran, ofis, rel: ofis ? oran / ofis : 0 };
  const rel = ofis ? oran / ofis : 1;
  return { d: rel >= 0.85 ? 'iyi' : rel >= 0.5 ? 'orta' : 'tikali', g, c, oran, ofis, rel };
}
/* Ana tıkanma: geçerli basamaklar içinde ofise göre en geride olan (orta ya da tıkalı); yoksa ilk girdisi eksik basamak. */
function tkTeshis(id) {
  const R = tkRakam(id), O = tkRakam('');
  const B = TK_ADIM.map(a => ({ a, ...tkDurum(a, R, O) }));
  const gecerli = B.filter(x => x.d === 'tikali' || x.d === 'orta').sort((x, y) => x.rel - y.rel);
  const eksik = B.find(x => x.d === 'yok' || x.d === 'az');
  const ana = gecerli[0] || null;
  return { R, B, ana, eksik: ana ? null : eksik, tamam: !ana && !eksik };
}
/* Pazarlama oranı yüzde değil kat (yetki başına gösterim); diğerleri yüzde, 100'ü aşarsa %100+ */
const tkBicim = (a, o) => a.kat ? tkSay(Math.round(o * 10) / 10) + ' kat' : o > 1 ? '%100+' : '%' + Math.round(o * 100).toLocaleString('tr-TR');
const tkOran = x => x.d === 'yok' ? '–' : tkBicim(x.a, x.oran);
const tkOfis = x => tkBicim(x.a, x.ofis);
const TK_DURUM_AD = { iyi: 'İyi', orta: 'Geride', tikali: 'Tıkalı', az: 'Az faaliyet', yok: 'Faaliyet yok' };
function tkCip(x) {
  return `<div class="tncip ${x.d}" title="${esc(x.a.alt)}"><small>${esc(x.a.kisa)}</small><b>${tkOran(x)}</b><em>${tkSay(x.g)} ${x.a.id === 'disiplin' ? 'açık' : x.a.girAd} → ${tkSay(x.c)}</em></div>`;
}
function tkOzetCumle(T) {
  if (T.ana) return `<b>${esc(T.ana.a.ad)}</b> basamağında tıkanıyor: ${tkSay(T.ana.g)} ${T.ana.a.girDan} ${tkSay(T.ana.c)} ${T.ana.a.cikAd} (${tkOran(T.ana)}, ofis ${tkOfis(T.ana)}).`;
  if (T.eksik) return `Oran söylemek için faaliyet az: ${esc(T.eksik.a.ad.toLocaleLowerCase('tr'))} basamağında ${tkSay(T.eksik.g)} ${T.eksik.a.girAd}.`;
  return 'Dört basamakta da ofis oranında ya da üstünde.';
}
/* Kişisel gelişim planı (Umut 20.12 önerisi "danışmanın eksik faaliyetlerine göre kişisel gelişim planı"):
   tıkanma basamağına göre 4 haftalık adımlar + ofis oranına çıkmak için ölçülebilir hedef. Yalnız yönetim görür. */
const TK_PLAN = {
  iletisim: ['Arama açılışı ve randevu isteme metni çalışılır; Danışman Koçu\'nda 3 arama provası.', 'Her iş günü en az 5 etki çevresi araması, sonucu Cep\'e kayıtlı.', 'En sık 5 itiraz için cevap hazırlanır, Koç\'ta prova edilir.', 'Her aramada randevu istenir; hafta sonunda arama → randevu oranı birlikte kontrol edilir.'],
  ikna: ['Değerleme sunumu dosyası (bölge fiyatı, emsal, pazarlama planı) hazırlanır.', 'Koç\'ta fiyat konuşması ve hizmet bedeli itirazı provası.', 'Her 1. sunumdan sonra en geç 7 gün içinde 2. sunum.', 'Bir sunuma broker ile birlikte girilir, sonrasında değerlendirme.'],
  pazarlama: ['Tüm portföy ilanlarının fotoğrafı ve metni yenilenir (Sosyal Medya Uzmanım).', 'Her portföy için haftada en az 2 paylaşım ve story.', 'Alıcı listesine ve ofis içine portföy duyurusu; ortak satış teklifi.', 'Gösterim almayan portföy için mal sahibiyle fiyat ve strateji görüşmesi.'],
  disiplin: ['Tüm açık müşterilere "sonraki adım" ve hatırlatma yazılır.', 'Her iş günü 10 dakika Müşteri Takip: önce hatırlatması gelenler.', 'Takip tarihi geçmiş müşteri kalmaz.', 'Sonuçlanan müşteriler kapatılır, liste güncel tutulur.']
};
function tkPlan(T) {
  const x = T.ana;
  if (!x) return T.eksik ? `<section class="kart tnplan"><h2>Gelişim planı</h2><p class="not">Önce faaliyet artmalı: oran söylemeye yetecek ${esc(T.eksik.a.girAd)} kaydı yok. Dört hafta boyunca haftalık kota eksiksiz tamamlanır; sonra plan oranlara göre çıkar.</p></section>` : '';
  const hedef = Math.ceil(x.ofis * x.g - 1e-9), su = x.c;
  const hedefCumle = x.a.kat ? `Yetki başına gösterim ${tkOran(x)} → ${tkOfis(x)} (ofis oranı). ${tkSay(x.g)} yetkide en az ${tkSay(hedef)} gösterim.`
    : `${tkSay(x.g)} ${x.a.girAd}tan ${tkSay(su)} ${x.a.cikAd} (${tkOran(x)}) → ofis oranı ${tkOfis(x)}: aynı hacimde en az ${tkSay(hedef)} ${x.a.cikAd}.`.replace('aramatan', 'aramadan').replace('sunumtan', 'sunumdan').replace('açık kayıttan', 'açık kayıttan');
  return `<section class="kart tnplan"><div class="sb"><h2>Gelişim planı · 4 hafta</h2><small class="dnalt">${esc(x.a.ad)}</small></div>
    <div class="tnhedef"><b>Hedef</b><span>${esc(hedefCumle)}</span></div>
    <ol class="tnhafta">${TK_PLAN[x.a.id].map((m, i) => `<li><small>${i + 1}. hafta</small><span>${esc(m)}</span></li>`).join('')}</ol>
    <div class="tnpbtn"><button type="button" class="dnbtn" data-ac="egitim">Eğitim ata</button><button type="button" class="dntemiz" data-ac="dkoc">Danışman Koçu</button></div></section>`;
}
function vTikanma() {
  if (!tkYetkili() || S.goz) return `<header class="ust"><div><h1>Nerede tıkanıyor</h1></div></header><section class="kart"><p class="not">Bu ekran yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!TKN.v && !TKN.yuk && !TKN.hata) setTimeout(tknYukle, 0);
  const V = TKN.v;
  const donemAd = { '30': 'Son 30 gün', '90': 'Son 90 gün', yil: 'Yıl başından beri' }[TKN.donem];
  let kutu = '';
  if (V) {
    const O = tkRakam(''), T = TK_DAN.map(tkTeshis), sayac = {};
    T.forEach(x => { if (x.ana) sayac[x.ana.a.id] = (sayac[x.ana.a.id] || 0) + 1; });
    kutu = `<div class="mthsay dnsay">${TK_ADIM.map(a => { const g = O[a.gir] || 0, c = O[a.cik] || 0;
      return `<div><b>${g ? tkBicim(a, c / g) : '–'}</b><span>${esc(a.ad)} · ofis</span><em>${sayac[a.id] ? `${sayac[a.id]} danışman burada tıkanıyor` : 'bu basamakta tıkanan yok'}</em></div>`; }).join('')}</div>`;
  }
  const hero = `<section class="kart mthero bvip dnhero tnhero">
    <div class="mthbas"><div><small>Teşhis · yalnız yönetim görür · puan getirmez</small><h1>Nerede tıkanıyor</h1><p class="mtnob">Arama → randevu → yetki → gösterim ve müşteri takibi: her danışmanın ofis oranına göre en geride kaldığı basamak</p></div>
    <button class="mtyen${TKN.yuk ? ' don' : ''}" data-tkyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${V ? kutu : '<div class="mthsay iskelet"><i></i><i></i></div>'}
    ${TKN.hata ? `<p class="mthata">${esc(TKN.hata)}</p>` : ''}</section>`;
  const seg = `<nav class="mtseg dnseg" role="tablist">${[['30', 'Son 30 gün'], ['90', 'Son 90 gün'], ['yil', 'Yıl başından']].map(([id, ad]) => `<button role="tab" data-tkdonem="${id}" aria-selected="${TKN.donem === id}"><span>${ad}</span></button>`).join('')}</nav>`;
  if (!V) return hero + seg + '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>';

  /* Danışman listesi: en çok tıkananlar üstte */
  const L = TK_DAN.map(id => ({ id, ...tkTeshis(id) })).sort((a, b) => (a.ana ? a.ana.rel : a.eksik ? 0.9 : 2) - (b.ana ? b.ana.rel : b.eksik ? 0.9 : 2));
  if (!TKN.kisi || !TK_DAN.includes(TKN.kisi)) TKN.kisi = L[0].id;
  const satir = x => `<button type="button" class="tnsat${TKN.kisi === x.id ? ' sec' : ''}" data-tkkisi="${x.id}">
      <div class="dnkim">${FOTO(x.id)}<div class="f"><b>${esc(KISA(x.id))}</b><small class="${x.ana ? x.ana.d : x.eksik ? 'az' : 'iyi'}">${x.ana ? 'Tıkanma: ' + esc(x.ana.a.ad) : x.eksik ? 'Faaliyet az' : 'Tıkanma yok'}</small></div></div>
      <div class="tncipler">${x.B.map(tkCip).join('')}</div></button>`;
  const liste = `<section class="kart tnliste"><div class="sb"><h2>Danışmana göre</h2><small class="dnalt">${donemAd} · 9 danışman · en geride olan üstte</small></div>
    <div class="tnlej"><span class="iyi">İyi</span><span class="orta">Ofisin gerisinde</span><span class="tikali">Tıkalı</span><span class="az">Az faaliyet</span></div>
    ${L.map(satir).join('')}</section>`;

  /* Seçili danışman: basamak basamak, ofisle yan yana */
  const S0 = L.find(x => x.id === TKN.kisi), R = S0.R;
  const adimK = x => { const w = Math.min(100, x.rel * 50), wo = 50;   /* çubuk: ofis oranı ortada, iki katı uçta */
    return `<div class="tnadim ${x.d}${S0.ana && S0.ana.a.id === x.a.id ? ' ana' : ''}">
      <div class="tnab"><div><b>${esc(x.a.ad)}</b><small>${esc(x.a.alt)}</small></div><span class="tndr">${TK_DURUM_AD[x.d]}</span></div>
      <div class="tnsayi"><b class="num">${tkSay(x.g)}</b><span>${x.a.girAd}</span><i>→</i><b class="num">${tkSay(x.c)}</b><span>${x.a.cikAd}</span><em>${tkOran(x)}</em></div>
      <div class="tnbar"><i style="width:${Math.max(x.g ? 2 : 0, w).toFixed(1)}%"></i><s style="left:${wo.toFixed(1)}%" title="Ofis ${tkOfis(x)}"></s></div>
      <small class="tnofis">Çizgi ofis oranı: ${tkOfis(x)}${x.a.kat ? ' (yetki başına gösterim)' : ''}${x.a.id === 'disiplin' && R.gecikmis ? ` · takip tarihi geçip not yazılmayan ${R.gecikmis} müşteri` : ''}${x.a.id === 'pazarlama' ? ` · ${tkSay(R.kapora)} kapora, ${tkSay(R.kapanis)} kapanış` : ''}</small></div>`; };
  const oneri = S0.ana ? `<div class="tnoneri"><b>Öneri</b><span>${esc(S0.ana.a.oneri)}</span></div>`
    : S0.eksik ? `<div class="tnoneri az"><b>Öneri</b><span>Önce faaliyet artmalı: ${esc(S0.eksik.a.alt.split(' → ')[0].toLocaleLowerCase('tr'))} sayısı oran söylemeye yetmiyor. Haftalık kota bu açığı kapatır.</span></div>`
    : `<div class="tnoneri iyi"><b>Öneri</b><span>Basamaklar dengeli; hacmi artırmak yeterli.</span></div>`;
  const detay = `<section class="kart tndetay"><div class="tndbas">${FOTO(S0.id)}<div><small>${donemAd}</small><h2>${esc(KISI[S0.id] || KISA(S0.id))}</h2></div></div>
    <p class="tncumle">${tkOzetCumle(S0)}</p>
    ${S0.B.map(adimK).join('')}${oneri}</section>`;
  const planK = tkPlan(S0);

  const nasil = `<section class="kart dnnasil"><h2>Nasıl ölçülüyor</h2>
    <div class="dnnm"><b>Arama</b><span>FSBO araması + etki çevresi araması (Aktiviteler). Randevu = 1. sunum kaydı.</span></div>
    <div class="dnnm"><b>Yetki</b><span>Alınan yetki kaydı. Gösterim = düz, imzalı ve ortak gösterimler. Kapora ve kapanış yalnız bilgi olarak gösterilir.</span></div>
    <div class="dnnm"><b>Takip</b><span>Müşteri Takip'te Yeni ya da Takipte durumundaki kayıtlar; son 30 günde danışmanın kendi yazdığı not (asistan ve otomatik notlar sayılmaz). Takip bugünkü duruma göredir.</span></div>
    <div class="dnnm"><b>Karar</b><span>Oran ofis oranının %85'i ve üstündeyse iyi, %50–85 arası geride, %50'nin altında tıkalı. Girdi azsa oran yerine "az faaliyet" yazar (30 günde en az 8 arama, 3 sunum, 2 yetki, 5 açık müşteri; 90 günde üç katı).</span></div>
    <div class="dnnm"><b>Gizlilik</b><span>Puan ve kota getirmez, danışman bu ekranı görmez.</span></div>
    <small class="dnalt">Son güncelleme ${V.guncel ? esc(new Date(V.guncel).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) : ''}</small></section>`;
  return hero + seg + `<div class="dnizgara tnizgara"><div class="dnsol">${liste}${nasil}</div><div class="dnsag">${detay}${planK}</div></div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tkdonem],[data-tkkisi],[data-tkyenile]'); if (!t || S.sekme !== 'tkn') return;
  if (t.dataset.tkdonem) TKN.donem = t.dataset.tkdonem;
  else if (t.dataset.tkkisi) { TKN.kisi = t.dataset.tkkisi; if (window.innerWidth < 1100) setTimeout(() => { const d = document.querySelector('.tndetay'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); }
  else if (t.dataset.tkyenile) { tknYukle(true); return; }
  ciz();
});
