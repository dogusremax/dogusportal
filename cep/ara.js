/* Doğuş Cep · Genel arama (Umut 15.12 "ana sayfaya bir ara alanı koy sol üst köşeye; danışman uygulamada herhangi bir şey
   ararsa bulabilsin"). Telefonda Bugün'ün en üstünde, bilgisayarda yan menüde logonun altında (her ekranda; / ya da Ctrl+K).
   Yazdıkça sonuç verir; sonuçlar türüne göre gruplanır, dokununca ilgili ekran açılır.
   Arama tamamen telefondaki kayıtlarda yapılır (sunucuya gitmez): anında çalışır, internet yokken de bulur.
   Danışman yalnız kendi verisini arar (kendi kişileri, portföyleri, randevuları, notları, evrakları, müşterileri);
   ofis portföyleri Portföyler › Ofis'te zaten herkese açık olduğu için mal sahibi bilgisi olmadan çıkar.
   Yönetici: uygulamalar, danışmanlar (gözüyle gör) ve Müşteri Takip kayıtları. Finans yalnız Umut ve Makbule (tumUyg süzer). */
const ARA = { q: '', sec: 0, sonuc: [], acik: false, genis: {} };
const ARA_SON = 'cep_ara_son_v1';
const ARA_IK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/></svg>';

/* Türkçe harfler sadeleşir (ş→s, ı→i…), harf sayısı korunur: vurgulama asıl metinde aynı yere düşer */
const ARA_HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', é: 'e' };
function araNrm(s) {
  return Array.from(String(s ?? ''), c => { const l = c.toLocaleLowerCase('tr'); const x = ARA_HARF[l] || l; return x.length === c.length ? x : c; }).join('');
}
const araRakam = s => String(s ?? '').replace(/\D/g, '');

/* ---- aranacak kayıtlar (hepsi telefondaki önbellekten) ---- */
const ARA_GRUP = {
  uyg: ['Uygulamalar ve ekranlar', 'uyg'], kisi: ['Kişiler', 'kisi'], pf: ['Portföyler', 'pf'], tk: ['Takvim', 'tk'], not: ['Notlar', 'not'],
  ev: ['Evraklar', 'ev'], mu: ['Müşterilerim', 'mu'], dan: ['Danışmanlar', 'dan'], yar: ['Yardım ve cevaplar', 'yar']
};
const ARA_IKON = {
  uyg: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  kisi: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  pf: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  tk: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  not: '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M6 3v18M10 8h5M10 12h5M10 16h3"/>',
  ev: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  mu: '<path d="M20 6L9 17l-5-5"/>',
  dan: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  yar: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7M12 17h0"/>'
};
/* Cep'in kendi ekranları ve Kaydet türleri; anahtar kelimeler danışmanın aklına gelecek sözcükler */
const ARA_EKRAN = [
  ['bugun', 'Bugün', 'Ana sayfa, haftalık hedefim', 'ana sayfa kota hedef disiplin halka hafta motivasyon'],
  ['yaris', 'Performans', 'İşlem, portföy, üretim sıralaması', 'performans yarış sıralama skor kürsü şampiyon birinci havuz madalya'],
  ['kaydet', 'Yeni kayıt', 'Kaydet ekranı', 'kaydet kayıt puan ekle'],
  ['kisi', 'Kişiler', 'Müşterileriniz, bugün aranacaklar', 'müşteri rehber arama aranacak sessiz'],
  ['portfoy', 'Portföyüm', 'Yetkilerin, gösterimler, mal sahibine rapor', 'portföy yetki ilan ev daire mal sahibi rapor'],
  ['evrak', 'Evrak Arşivim', 'Yetki, yer gösterme, kontrat, dekont', 'evrak belge drive klasör pdf dekont kontrat'],
  ['islem', 'İşlemlerim', 'Kaporadan tapuya adım adım', 'işlem tapu kapora süreç kredi'],
  ['takvimim', 'Takvimim', 'Randevular, söyle takvime yazsın', 'takvim randevu ajanda plan hatırlatma'],
  ['mkap', 'Müşterilerim', 'Kapanışlar, kira ve tahliye tarihleri, özel gün', 'kapanış kira sözleşme tahliye özel gün bayram yılbaşı'],
  ['mesaj', 'Hazır mesajlar', 'Kişiye özel WhatsApp', 'whatsapp mesaj şablon hazır'],
  ['hesap', 'Alıcı hesaplayıcı', 'Tapu harcı, masraf, kredi, bütçe', 'hesap harç tapu kredi masraf bütçe'],
  ['bolge', 'Bölge fiyatı', 'm² fiyatı, ev ne eder', 'fiyat metrekare m2 değer bölge sahibinden'],
  ['itiraz', 'İtirazlara cevap', 'Hizmet bedeli çok, kendim satarım…', 'itiraz cevap komisyon hizmet bedeli ikna'],
  ['hafta', 'Haftalık özet', 'Bu hafta yapılanlar, önümüzdeki 7 gün', 'özet hafta rapor'],
  ['kural', 'Kurallar', 'Havuz hakkı, puan, kota ve kayıt kuralları', 'kural puan kota havuz hak eşik nasıl hesaplanır']
];
const ARA_KAYDET = [
  ['sunum', 'Sunum kaydet (1. / 2.)', '+10 puan · kişi ve adres', 'sunum 1. 2. birinci ikinci müşteri mal sahibi adres puan'],
  ['kibris', 'Kıbrıs sunumu kaydet', '+8 puan · müşteri ve proje', 'kıbrıs sunum proje müşteri puan'],
  ['fsbo', 'FSBO araması', 'Arama sonucu işaretlenir', 'fsbo sahibinden ilan arama'],
  ['etki', 'Etki çevresi kaydı', 'Ad, soyad, telefon', 'etki çevresi tanıdık arama'],
  ['yetki', 'Yetkiyi elle yükle', 'Techsign dışı yetki belgesi', 'yetki sözleşme pdf yükle techsign'],
  ['oto', 'Otomatik gelenler', 'Yetki, gösterim, story, kapora', 'otomatik story post içerik kapora nöbet']
];
const ARA_UYG_EK = { odeme: 'kapora iban ödeme link', kira: 'kira kontrat kiracı', kapanis: 'kapanış satış kiralama ciro', matbu: 'sözleşme form belge yetki evrak', yergoster: 'yer gösterme gösterim imza', musteri: 'müşteri talep', posta: 'mail e-posta eposta', takvim: 'nöbet toplantı oda', karusel: 'instagram facebook ilan', kart: 'dijital kart qr web site', yorum: 'google yorum', dtskor: 'skorbord', skor: 'skorbord ciro', notal: 'not defter', moral: 'psikoloğum psikolog moral motivasyon psikolog dertleş moralim bozuk', astro: 'astroloğum astrogum astroloji burç burcum yükselen ay burcu yıldız fal horoskop uyum', dkoc: 'koç koçum danışman koçu plan yapılacaklar kota prova itiraz soru hedef', tasarla: 'tasarım tasarla şablon görsel broşür kartvizit sticker afiş remaxletasarla', smu: 'sosyal medya uzmanı uzmanım instagram facebook linkedin tiktok youtube hesap kurulum ayar bio profil fotoğraf çekim ışık ses mikrofon chatgpt yapay zeka prompt düzenleme meta business', icoc: 'içerik koçu story reels gönderi post paylaşım instagram sosyal medya açıklama etiket hashtag fikir video', kibrisyon: 'kıbrıs sunum müşteri proje liste', sunumyon: 'sunum kayıt liste 1. 2. mal sahibi', finans: 'gelir gider nakit fatura' };
/* Kısa cevaplar: danışmanın en çok sorduğu kurallar (kılavuzdan) */
const ARA_SSS = [
  ['Puan nasıl yazılır?', '1. ve 2. sunum 10, Kıbrıs sunumu 8, imzalı gösterim 5, kapora 20 puan. Emlak Konut nöbeti yalnız kayda geçer, puan getirmez. Kanıtı olmayan iş puan getirmez.', 'kaydet', 'puan üretim kural'],
  ['İşlem sıralaması nasıl hesaplanır?', 'Kapanışlarınız puan değil "değer" toplar. Bir satılık kapanış 2 değer, bir kiralık kapanış 1 değerdir. Hedef ya da zorunluluk yoktur; ne kadar çok kapanış, o kadar yüksek değer. Ortak işlemde yalnızca payınız kadarı yazılır. Kapora İste ve Kira Masası kayıtları değer getirmez, yalnızca eşitlikte sizi öne geçirir. Örnek: 1 satılık + 2 kiralık = 4 değer.', 'yaris', 'işlem sıralama değer kapanış satılık kiralık kapora kira masası'],
  ['Haftalık hedefim (kota) nedir?', '5 müşteri takip, 5 story/post, 3 içerik, FSBO araması ve 5 aktif gün. Hafta pazartesi başlar.', 'bugun', 'kota hedef haftalık disiplin'],
  ['Havuz hakkı nasıl alınır?', 'Kategoride birinci olup ortak kotayı tamamlayıp kategori şartını tutturan, siteden gelen müşteriyi alır.', 'yaris', 'havuz hak müşteri dağıtım'],
  ['Gösterim puanı nasıl düşer?', 'Matbu yer gösterme belgesi müşteriye imzalatılınca gösterim kendiliğinden yazılır (+5).', 'ac:yergoster', 'gösterim yer gösterme matbu'],
  ['Yetki nasıl sayılır?', 'Techsign ile dijital imzalanan yetki kendiliğinden düşer; diğerleri Kaydet › Yetkiyi elle yükle.', 'kaydet:yetki', 'yetki portföy techsign'],
  ['Story / post nasıl sayılır?', '@remaxdogus etiketiyle paylaşılan story ve postlar kendiliğinden sayılır. Story / post günde en çok 2, içerik (reels, karusel, video) günde en çok 1 sayılır.', 'kaydet:oto', 'story post instagram etiket içerik'],
  ['Story\'den reels sayılır mı?', 'Hayır. Her içerik kendi sınıfında özgün olmalı: story\'den reels yapmak, reels\'i story\'de paylaşmak, aynı içeriği yeniden yüklemek ya da ofis paylaşımını tekrarlamak sayılmaz.', 'kaydet:oto', 'story reels özgün tekrar kopya sosyal medya standart karusel portföy'],
  ['Çıkış nasıl yapılır?', 'Başlıktaki fotoğrafınıza (bilgisayarda sol alttaki adınıza) dokununca Çıkış yap düğmesi çıkar.', 'uyg', 'çıkış pin oturum']
];
/* ekranların simgesi: uygulama simgelerinden en yakını */
const ARA_EK_IK = { bugun: 'kapanis', yaris: 'skor', kaydet: 'kapanis', kisi: 'musteri', portfoy: 'kira', evrak: 'evrak', islem: 'satis', takvimim: 'takvim', mkap: 'musteri', mesaj: 'sizden', hesap: 'hesap', bolge: 'dtskor', itiraz: 'rehber', hafta: 'koc', talep: 'talepmasa',
  sunum: 'kapanis', kibris: 'kibris', fsbo: 'fsbo', etki: 'kart', yetki: 'kira', oto: 'bildirim', ofis: 'ilanlink' };
const araDuz = v => Object.values(v || {}).filter(x => typeof x === 'string' || typeof x === 'number').join(' ');
function araKaynak() {
  const O = CO(); if (!O) return [];
  const yon = O.isAdmin && !S.goz, goz = O.isAdmin && S.goz, L = [];
  const ekle = (g, baslik, alt, ek, git, ex) => L.push({ g, baslik: String(baslik || ''), alt: String(alt || ''), ek: String(ek || ''), git, ...ex });
  /* ekranlar */
  if (yon) ekle('uyg', 'Yönetim', 'Danışmanlar, kotalar, bu hafta', 'yönetim kota tablo danışman', 'git:bugun');
  else for (const [id, ad, alt, ek] of ARA_EKRAN) ekle('uyg', ad, alt, ek, 'git:' + id, { uyg: ARA_EK_IK[id] });
  if (!yon) for (const [id, ad, alt, ek] of ARA_KAYDET) ekle('uyg', ad, alt, 'kaydet ' + ek, 'kaydet:' + id, { uyg: ARA_EK_IK[id] });
  if (!yon) ekle('uyg', 'Ofis portföyleri', 'Ofisin bütün portföyleri', 'ofis portföy ilan', 'pfseg:ofis', { uyg: 'ilanlink' });
  const gor = new Set(L.map(x => x.baslik));
  for (const g of (window.cepKs ? cepKs.tumUyg() : [])) for (const [id, ad, alt] of g.l) if (!gor.has(ad)) ekle('uyg', ad, alt, g.grup + ' ' + (ARA_UYG_EK[id] || ''), 'ac:' + id, { uyg: id });
  for (const [s, c, git, ek] of ARA_SSS) if (!yon || !/^kaydet/.test(git)) ekle('yar', s, c, ek, git);
  for (const [grup, l] of (typeof ITIRAZ !== 'undefined' ? ITIRAZ : [])) for (const [s, c] of l) ekle('yar', '“' + s.replace(/^"|"$/g, '') + '”', grup + ' itirazı · ' + c, 'itiraz ' + c, 'itiraz:' + s);
  if (O.isAdmin) for (const k of IDS) ekle('dan', KISI[k] || k, 'Danışman gözüyle gör', 'danışman', 'goz:' + k, { foto: k });
  if (goz) return L;   // önizlemede danışmanın kişisel verisi telefonda yok, yalnız ekranlar
  /* kişisel veri */
  if (yon) {
    if (typeof mtOnbellek === 'function' && !MT.yon) mtOnbellek();
    const M = ((typeof MT !== 'undefined' && MT.yon && MT.yon.kayitlar) || []).concat((typeof MT !== 'undefined' && MT.ben && MT.ben.musteriler) || []);
    const tek = new Set();
    for (const m of M) { if (tek.has(m.id)) continue; tek.add(m.id); ekle('kisi', m.ad || 'İsimsiz', [m.danisman, m.tip, m.durum].filter(Boolean).join(' · '), araDuz(m), 'mtac:' + m.id, { tel: m.tel }); }
  } else {
    if (typeof kisiOnbellek === 'function' && !K.liste) kisiOnbellek();
    for (const m of (K.liste || [])) ekle('kisi', m.ad || 'İsimsiz', [String(m.tip || '').replace(' adayı', ''), m.durum && m.durum !== 'Aktif' ? m.durum : '', m.sonTemas ? 'son temas ' + TRT(String(m.sonTemas).slice(0, 10)) : ''].filter(Boolean).join(' · '), araDuz(m), 'kisi:' + m.id, { tel: m.tel });
    if (typeof pfOnbellek === 'function' && !PF.liste) pfOnbellek();
    for (const p of (PF.liste || [])) ekle('pf', pfKisaAdres(p.adres), [p.tur, p.bedel && TLF(p.bedel), p.malSahibi].filter(Boolean).join(' · '), araDuz(p) + ' ' + (p.tur === 'Kiralık' ? 'kiralık' : 'satılık'), 'pf:' + p.anahtar);
    for (const p of (PF.ofis || [])) ekle('pf', pfKisaAdres(p.adres), ['Ofis portföyü', p.tur, p.bedel && TLF(p.bedel)].filter(Boolean).join(' · '), [p.adres, p.tur, p.bedel, p.ilan, p.oda].filter(Boolean).join(' '), 'pfofis:' + p.dId + '|' + p.anahtar);
    if (typeof tkOnbellek === 'function' && !TK.liste) tkOnbellek();
    for (const r of (TK.liste || [])) ekle('tk', r.baslik, [r.tarih && TRT(r.tarih), r.saat, r.adres, TK_TUR[r.tur]].filter(Boolean).join(' · '), araDuz(r), 'tk:' + r.id, { tarih: r.tarih });
    for (const x of ((typeof MU !== 'undefined' && MU.uid === O.id && MU.liste) || [])) ekle('mu', pfKisaAdres(x.adres) || 'Kapanış', [x.tur, x.sahip, x.alici, x.tarih && TRT(String(x.tarih).slice(0, 10))].filter(Boolean).join(' · '), araDuz(x), 'mu:kap', { tel: x.tel || x.aliciTel || x.sahipTel });
    for (const k of ((typeof KR !== 'undefined' && KR.uid === O.id && KR.liste) || [])) ekle('mu', pfKisaAdres(k.adres) || 'Kira sözleşmesi', ['Kira', 'Kiracı ' + (k.kiraci || '-'), 'Ev sahibi ' + (k.sahip || '-')].join(' · '), araDuz(k), 'mu:soz');
  }
  if (typeof ntOnbellek === 'function' && typeof NT !== 'undefined' && !NT.liste) ntOnbellek();
  for (const n of ((typeof NT !== 'undefined' && NT.liste) || [])) if (!ntBos(n)) ekle('not', ntAd(n), (n.metin || '').replace(/\s+/g, ' ').slice(0, 90), n.metin, 'not:' + n.id);
  if (!yon && typeof EV !== 'undefined' && EV.veri && (!EV.sakliId || EV.sakliId === O.id))
    for (const b of (EV.veri.bolumler || [])) for (const d of (b.dosyalar || [])) ekle('ev', evAd(d.ad, O.name || ''), [b.ad, d.t && TRT(String(d.t).slice(0, 10))].filter(Boolean).join(' · '), d.yol, 'ev:' + b.ad + '|' + d.id);
  return L;
}

/* ---- puanlama: her sözcük bir yerde geçmeli; başlıkta sözcük başı en değerli ---- */
function araPuan(x, T, rak) {
  if (!x._b) { x._b = araNrm(x.baslik); x._a = araNrm(x.alt + ' ' + x.ek); x._r = araRakam(x.tel || ''); }
  let p = 0;
  for (const t of T) {
    const bi = x._b.indexOf(t);
    if (bi >= 0) { p += bi === 0 ? 34 : /[\s\-.,/(“]/.test(x._b[bi - 1]) ? 26 : 16; continue; }
    const ai = x._a.indexOf(t);
    if (ai >= 0) { p += ai === 0 || /[\s\-.,/(“]/.test(x._a[ai - 1]) ? 10 : 5; continue; }
    if (rak && /^\d+$/.test(t) && x._r && x._r.includes(t)) { p += 30; continue; }
    return 0;
  }
  if (rak.length >= 3 && x._r && x._r.includes(rak)) p += 20;
  if (x.g === 'uyg') p += 3;
  return p;
}
function araBul(q) {
  const T = araNrm(q).split(/\s+/).filter(Boolean).map(t => /^0?\d{3,}$/.test(t) ? t.replace(/^0/, '') : t);
  if (!T.length) return [];
  const rak = araRakam(q).replace(/^0/, '');
  const G = {};
  /* Umut 26.12: yönetici ilan numarası yazınca doğrudan "ne zamandır ilanda" (ilansure.js) */
  if (CO() && CO().isAdmin && !S.goz && typeof isrYetkili === 'function' && isrYetkili() && /^[1-9]\d{8,9}$/.test(q.replace(/[\s#.]/g, ''))) G.uyg = [{ g: 'uyg', baslik: 'İlan ' + q.trim() + ' ne zamandır ilanda?', alt: 'İlan süresi', ek: '', git: 'isr:' + q.replace(/\D/g, ''), uyg: 'ilansure', p: 99 }];
  for (const x of araKaynak()) { const p = araPuan(x, T, rak); if (p) (G[x.g] = G[x.g] || []).push({ ...x, p }); }
  return Object.entries(G).map(([g, l]) => ({ g, l: l.sort((a, b) => b.p - a.p) })).sort((a, b) => b.l[0].p - a.l[0].p || 0);
}
/* eşleşen yerleri <mark> ile göster (sadeleşmiş metinde bulunur, asıl metinde aynı yer işaretlenir) */
function araVurgu(s, q) {
  const n = araNrm(s), T = araNrm(q).split(/\s+/).filter(t => t.length > 0), I = [];
  for (const t of T) { let i = n.indexOf(t); while (i >= 0 && t) { I.push([i, i + t.length]); i = n.indexOf(t, i + t.length); } }
  if (!I.length) return esc(s);
  I.sort((a, b) => a[0] - b[0]); const B = [];
  for (const r of I) { const l = B[B.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else B.push([...r]); }
  let o = '', j = 0; for (const [a, b] of B) { o += esc(s.slice(j, a)) + '<mark>' + esc(s.slice(a, b)) + '</mark>'; j = b; }
  return o + esc(s.slice(j));
}

/* ---- görünüm ---- */
function araSonlar() { try { const c = JSON.parse(localStorage.getItem(ARA_SON)); return c && CO() && c.id === CO().id ? c.v : []; } catch (e) { return []; } }
function araSonEkle(q) { q = q.trim(); if (q.length < 2 || !CO()) return; const v = [q, ...araSonlar().filter(x => araNrm(x) !== araNrm(q))].slice(0, 6); try { localStorage.setItem(ARA_SON, JSON.stringify({ id: CO().id, v })); } catch (e) {} }
function araOneri() {
  const O = CO(); if (!O) return [];
  const yon = O.isAdmin && !S.goz;
  const id = yon ? ['musteri', 'talepmasa', 'finans', 'duyuru', 'kapanis'] : ['musteri', 'matbu', 'odeme', 'kapanis', 'posta'];
  const A = [];
  for (const g of (window.cepKs ? cepKs.tumUyg() : [])) for (const u of g.l) if (id.includes(u[0])) A.push(u);
  return A.sort((a, b) => id.indexOf(a[0]) - id.indexOf(b[0]));
}
function araSatir(x, i, q) {
  const tel = x.tel && araRakam(x.tel).length >= 10;
  const ik = x.foto ? FOTO(x.foto) : `<span class="arik ${x.g}"><svg viewBox="0 0 24 24" aria-hidden="true">${x.uyg && window.cepKs ? cepKs.ikonIc(x.uyg) : ARA_IKON[x.g]}</svg></span>`;
  return `<div class="arsat${i === ARA.sec ? ' sec' : ''}" role="option" aria-selected="${i === ARA.sec}" id="arsat${i}"><button type="button" class="arbtn" data-arasec="${i}">${ik}<span class="f"><b>${araVurgu(x.baslik, q)}</b>${x.alt ? `<small>${araVurgu(x.alt.length > 120 ? x.alt.slice(0, 118) + '…' : x.alt, q)}</small>` : ''}</span></button>${tel ? `<a class="artel" href="tel:${esc(String(x.tel).replace(/[^\d+]/g, ''))}" aria-label="Ara"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></a>` : ''}</div>`;
}
function araIcCiz() {
  const k = document.getElementById('araSonuc'); if (!k) return;
  const q = ARA.q.trim();
  ARA.sonuc = [];
  if (!q) {
    const son = araSonlar(), on = araOneri();
    k.innerHTML = `${son.length ? `<div class="argrup"><div class="arbas"><span>Son aramalar</span><button type="button" class="arsil" data-arasonsil="1">Temizle</button></div><div class="arcip">${son.map(s => `<button type="button" data-arason="${esc(s)}">${ARA_IK}${esc(s)}</button>`).join('')}</div></div>` : ''}
    <div class="argrup"><div class="arbas"><span>Sık açılanlar</span></div><div class="aruyg">${on.map(([id, ad]) => `<button type="button" data-araac="${id}"><span class="arik uyg"><svg viewBox="0 0 24 24" aria-hidden="true">${cepKs.ikonIc(id)}</svg></span>${esc(ad)}</button>`).join('')}</div></div>
    <p class="aripucu">${CO() && CO().isAdmin && !S.goz ? 'Uygulama, danışman, müşteri adı ya da telefon yazılabilir.' : 'Kişi adı, telefon, portföy adresi, randevu, not, evrak ya da uygulama adı yazılabilir.'} İnternet olmadan da arar.</p>`;
    return;
  }
  const G = araBul(q);
  if (!G.length) { k.innerHTML = `<div class="arbos"><span class="arik">${ARA_IK}</span><b>“${esc(q)}” için sonuç yok</b><small>Farklı bir yazımla ya da adın bir kısmıyla denenebilir.</small></div>`; return; }
  let h = '';
  for (const { g, l } of G) {
    const n = ARA.genis[g] ? l.length : Math.min(l.length, 5);
    h += `<div class="argrup" role="group" aria-label="${ARA_GRUP[g][0]}"><div class="arbas"><span>${ARA_GRUP[g][0]}</span><em>${l.length}</em></div>`;
    for (const x of l.slice(0, n)) { h += araSatir(x, ARA.sonuc.length, q); ARA.sonuc.push(x); }
    if (l.length > n) h += `<button type="button" class="artum" data-aragenis="${g}">Tümünü göster (${l.length})</button>`;
    h += '</div>';
  }
  k.innerHTML = h;
  if (ARA.sec >= ARA.sonuc.length) ARA.sec = 0;
}
function araAc(ilk) {
  if (!CO()) return;
  let p = document.getElementById('araPanel');
  if (!p) {
    p = document.createElement('div'); p.id = 'araPanel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'Cep\'te ara');
    p.innerHTML = `<div class="arkap" data-arakapat="1"></div><div class="arkutu"><div class="arust"><label class="argir">${ARA_IK}<input id="araGir" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Cep'te ara" aria-controls="araSonuc"><button type="button" class="artemiz" data-aratemiz="1" aria-label="Temizle" hidden>×</button></label><button type="button" class="arvaz" data-arakapat="1">Vazgeç</button><kbd class="arkbd">Esc</kbd></div><div id="araSonuc" role="listbox" aria-label="Sonuçlar"></div></div>`;
    document.body.appendChild(p);
  }
  ARA.acik = true; ARA.sec = 0; ARA.genis = {};
  if (typeof ilk === 'string') ARA.q = ilk;
  document.body.classList.add('arada');
  const i = document.getElementById('araGir'); i.value = ARA.q; p.querySelector('.artemiz').hidden = !ARA.q;
  araIcCiz();
  i.focus(); i.select();   // telefonda klavye ancak dokunuşla aynı anda odaklanınca açılır
  requestAnimationFrame(() => p.classList.add('acik'));
  /* tazesini arkadan getir (gerekirse); gelince sonuçlar kendiliğinden yenilenir */
  const O = CO();
  if (O && !O.isAdmin && !S.goz) {
    const y = [kisiYukle(), pfYukle(), tkYukle()];
    if (typeof ntYukle === 'function') y.push(ntYukle());
    if (typeof evYukle === 'function' && !EV.veri) y.push(evYukle());
    if (typeof muYukle === 'function') y.push(muYukle());
    if (typeof krYukle === 'function') y.push(krYukle());
    Promise.allSettled(y).then(() => { if (ARA.acik) araIcCiz(); });
  }
}
function araKapat() {
  const p = document.getElementById('araPanel'); if (!p) return;
  ARA.acik = false; p.classList.remove('acik'); document.body.classList.remove('arada');
  const i = document.getElementById('araGir'); if (i) i.blur();
}
/* sahte bir düğmeye basılmış gibi: ekranların kendi tıklama kuralları (yükleme, geçmiş, geri düğmesi) aynen çalışır */
function araTik(veri) { const b = document.createElement('button'); b.type = 'button'; b.hidden = true; Object.assign(b.dataset, veri); document.body.appendChild(b); b.click(); b.remove(); }
function araGit(x) {
  araSonEkle(ARA.q); araKapat();
  const [tur, ...r] = x.git.split(':'), v = r.join(':');
  if (tur === 'git') araTik({ git: v });
  else if (tur === 'isr') { araTik({ ac: 'ilansure' }); isrSor(v); }
  else if (tur === 'ac') araTik({ ac: v });
  else if (tur === 'kaydet') { araTik({ git: 'kaydet' }); araTik({ tur: v }); }
  else if (tur === 'kisi') araTik({ kisi: v });
  else if (tur === 'mtac') { araTik({ ac: 'musteri' }); araTik({ mtac: v }); }
  else if (tur === 'pf') araTik({ pf: v });
  else if (tur === 'pfofis') araTik({ pfofis: v });
  else if (tur === 'pfseg') { araTik({ git: 'portfoy' }); araTik({ pfseg: v }); }
  else if (tur === 'goz') araTik({ goz: v });
  else if (tur === 'tk') { araTik({ git: 'takvimim' }); if (x.tarih) TK.gun = String(x.tarih).slice(0, 10); TK.gor = 'gun'; TK.acik = v; ciz(); }
  else if (tur === 'not') { araTik({ ac: 'notal' }); if (typeof ntAc === 'function') ntAc(v); }
  else if (tur === 'mu') { araTik({ git: 'mkap' }); araTik({ museg: v }); }
  else if (tur === 'ev') { const [bol] = v.split('|'); araTik({ git: 'evrak' }); EV.bol = bol; EV.ara = ARA.q.trim(); ciz(); }
  else if (tur === 'itiraz') {
    araTik({ git: 'itiraz' });
    const d = [...document.querySelectorAll('details.itz')].find(e => e.querySelector('summary').textContent === v);
    if (d) { d.open = true; setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30); return; }
  }
  window.scrollTo(0, 0);
}
/* Bugün'de (telefon) arama alanı: ekranın en üstü, sol köşeden başlar; logo başlıkta Bugün'e dönme işlevini korur */
function araSus(kok) {
  if (!kok || !CO() || S.sekme !== 'bugun' || kok.querySelector('.arabant')) return;
  const h = kok.querySelector(':scope>header.ust'); if (!h) return;
  h.insertAdjacentHTML('beforebegin', `<button type="button" class="arabant" data-araac2="1" aria-label="Cep'te ara">${ARA_IK}<span>Cep'te ara</span><small>Kişi, portföy, uygulama…</small></button>`);
}
window.NAVARA = `<button type="button" class="navara" data-araac2="1" aria-label="Cep'te ara" aria-keyshortcuts="Control+K">${ARA_IK}<span>Cep'te ara</span><kbd>Ctrl K</kbd></button>`;

/* ---- olaylar ---- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-araac2],[data-arakapat],[data-arasec],[data-arason],[data-arasonsil],[data-araac],[data-aragenis],[data-aratemiz]'); if (!b) return;
  const d = b.dataset;
  if (d.araac2) { e.preventDefault(); araAc(); return; }
  if (d.arakapat) { araKapat(); return; }
  if (d.arasec) { const x = ARA.sonuc[+d.arasec]; if (x) araGit(x); return; }
  if (d.arason) { ARA.q = d.arason; const i = document.getElementById('araGir'); i.value = ARA.q; b.closest('#araPanel').querySelector('.artemiz').hidden = false; araIcCiz(); i.focus(); return; }
  if (d.arasonsil) { try { localStorage.removeItem(ARA_SON); } catch (x) {} araIcCiz(); return; }
  if (d.araac) { araKapat(); araTik({ ac: d.araac }); return; }
  if (d.aragenis) { ARA.genis[d.aragenis] = 1; araIcCiz(); return; }
  if (d.aratemiz) { ARA.q = ''; const i = document.getElementById('araGir'); i.value = ''; b.hidden = true; araIcCiz(); i.focus(); }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'araGir') return;
  ARA.q = e.target.value; ARA.sec = 0; ARA.genis = {};
  const t = document.querySelector('#araPanel .artemiz'); if (t) t.hidden = !ARA.q;
  araIcCiz(); const k = document.getElementById('araSonuc'); if (k) k.scrollTop = 0;
});
document.addEventListener('keydown', e => {
  const yaz = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') || (document.activeElement && document.activeElement.isContentEditable);
  if (!ARA.acik) {
    if (!CO() || document.getElementById('cerceve').classList.contains('acik')) return;
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !yaz)) { e.preventDefault(); araAc(); }
    return;
  }
  if (e.key === 'Escape') { e.preventDefault(); araKapat(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return; }
  const n = ARA.sonuc.length; if (!n) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); ARA.sec = (ARA.sec + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
    document.querySelectorAll('#araSonuc .arsat').forEach((s, i) => { s.classList.toggle('sec', i === ARA.sec); s.setAttribute('aria-selected', i === ARA.sec); });
    const s = document.getElementById('arsat' + ARA.sec); if (s) s.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter' && e.target.id === 'araGir') { e.preventDefault(); araGit(ARA.sonuc[ARA.sec]); }
});
window.addEventListener('popstate', () => { if (ARA.acik) araKapat(); });
