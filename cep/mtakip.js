/* Doğuş Cep · Müşteri Takip (Umut 15.12 "müşteri takibe giden yer geç açılıyor, bizim webe gömelim hızlansın, tasarımına
   yeni bir şeyler yapalım"). Eskiden Apps Script sayfası çerçevede açılıyordu: sayfa + Google kum havuzu + giriş + liste,
   art arda 4-5 sunucu turu. Artık Cep'in kendi ekranı: son liste telefonda saklı, ekran anında çizilir, tazesi tek istekle
   arkadan gelir (Kişiler ile aynı önbellek). Eski sayfanın bütün işleri burada:
   - Danışman: Müşterilerim (sıcaklık, not bekleyen, bugün aranacaklar), müşteri detayı (bilgiler, sıcaklık, WhatsApp
     yazışması, takip notu + hatırlatma, geçmiş), yeni müşteri (tam form), portföy eşleştir.
   - Broker: panel (sayılar, haftalık takip, sıcaklık, tip, nöbet dışı, tüm kayıtlar + durum/sil), Talep Skorbordu,
     Benim Müşterilerim (yalnız Umut).
   Eski sayfa "Klasik görünüm" düğmesiyle hâlâ açılır. Veri aynı tablo, aynı puan kuralı (Müşteri Takip doPost). */
const MT = { seg: '', acik: null, filtre: 'tum', ara: '', nobetci: null, dyuk: false, hata: '', yon: null, yonT: 0, yonYuk: false, ben: null, benT: 0, benYuk: false,
  es: { durum: '', oda: '', emlak: '', sonuc: null, yuk: false, hata: '' }, ys: {}, sil: null, br: { ara: '', dan: '', tip: '', sicak: '', hepsi: false }, sk: { f: '', dan: '' }, form: null };
const MTV_YON = 'cep_mtak_yon_v1', MTV_BEN = 'cep_mtak_ben_v1';
const MT_KAT = ['Aradım', 'SMS / Mesaj', 'WhatsApp', 'Randevu', 'Gezdirdim', 'Pazarlık', 'Yetki görüşmesi', 'İşlem sonuçlandı', 'Kayıp / Bıraktı', 'Diğer'];
const MT_SONRAKI = ['Arayacağım', 'Rapor hazırlayıp teslim edeceğim', 'Yer göstereceğim', 'Teklif ileteceğim', 'Diğer'];
const MT_ODA = ['1+0', '1+1', '2+1', '3+1', '3+2', '4+1', '4+2', '5+1', '5+2', '6+', 'Dubleks', 'Diğer'];
const MT_ES_ODA = ['1+0', '1+1', '2+1', '3+1', '3+2', '4+1', '4+2', '5+1'];
const MT_ILET = ['Telefon', 'WhatsApp', 'E-posta'];
const MT_EMLAK = ['Daire', 'Villa', 'Müstakil', 'Arsa', 'İşyeri', 'Diğer'];
const MT_SONUC = { 'Sözleşme': 1, 'Yetki aldım': 1, 'İşlem sonuçlandı': 1 };
const MT_SICAK = { sicak: ['Sıcak', '#C81E2A', '7 gün içinde temas'], ilik: ['Ilık', '#B45309', '30 gün içinde'], soguk: ['Soğuk', '#1D4ED8', '90 gün içinde'], olu: ['Ölü', '#5F6676', '90 günden eski'] };
const MT_DENEME = { M1790619118550: 1, M1790619259867: 1, M1790619561383: 1, M1790935666305: 1 };   // 28 Eylül ofis içi deneme talepleri sayılmaz
const MT_SK_TUR = { 'satılık değerleme': ['Satılık değerleme', 'Evini satmak istiyor, değer soruyor'], 'kiralık değerleme': ['Kiralık değerleme', 'Evini kiraya vermek istiyor, kira değeri soruyor'], 'kiralık daire': ['Kiralık arıyor', 'Kiralık daire arıyor'], 'satın alma': ['Satılık arıyor', 'Satılık daire arıyor'], WhatsApp: ['WhatsApp', 'WhatsApp mesajı'] };
const MT_IK = {
  tel: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 2 2.5 4.3 5 5l1.2-1.2 1.8.8-.4 1.6c-3.5.6-8-3.6-7.6-7.4l1.6-.4.8 1.8z"/></svg>',
  arti: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  kalem: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  ara: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  saat: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  hedef: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/></svg>',
  liste: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
  pano: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="9" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="14" width="8" height="7" rx="2"/></svg>',
  canli: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  ben: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
};
const mtAdmin = () => !!(CO() && CO().isAdmin);
const mtBenim = () => mtAdmin() && ['benim', 'yeni', 'esles'].includes(MT.seg);
const mtSimdiYaz = () => yerel(simdi()).toISOString().slice(0, 16).replace('T', ' ');
const mtPzt = () => { const d = yerel(simdi()); const g = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() - g + 1); return d.toISOString().slice(0, 10); };
const mtOto = t => /\(otomatik\)\s*$/.test(String(t.yazan || ''));
const mtTip = k => { const t = String(k.tip || ''); if (t !== 'Mülk sahibi') return t.replace(' adayı', ''); const m = String(k.notlar || '').match(/^\[(Satmak|Kiralamak) istiyor/); return m ? (m[1] === 'Satmak' ? 'Satıcı' : 'Ev sahibi') : 'Mülk sahibi'; };
const mtSayi = v => Number(String(v ?? '').replace(/\D/g, '')) || 0;
function mtButce(k) {
  const a = mtSayi(k.butceMin), b = mtSayi(k.butceMax), kira = k.tip === 'Kiracı adayı' || /^\[Kiralamak/.test(String(k.notlar || ''));
  const s = a && b ? (a === b ? TLF(a) : TLF(a).replace(' TL', '') + ' – ' + TLF(b)) : a ? TLF(a) + ' ve üstü' : b ? 'en çok ' + TLF(b) : '';
  return s ? s + (kira ? ' / ay' : '') : '';
}
function mtM2(k) { const a = mtSayi(k.m2Min), b = mtSayi(k.m2Max); return a && b ? (a === b ? a + ' m²' : a + '–' + b + ' m²') : a ? a + '+ m²' : b ? 'en çok ' + b + ' m²' : ''; }
const mtPill = s => MT_SICAK[s] ? `<span class="mtpill" style="--c:${MT_SICAK[s][1]}"><i></i>${MT_SICAK[s][0]}</span>` : '';
const mtAv = (k, cls = '') => `<span class="kav ${cls}" style="--r:${(MT_SICAK[k.sicaklik] || MT_SICAK.olu)[1]}">${esc(String(k.ad || '?').trim().charAt(0).toLocaleUpperCase('tr'))}</span>`;
const mtZaman = t => { const g = gunFark(String(t || '').slice(0, 10)); return g <= 0 ? 'bugün' + (String(t).length > 11 ? ' ' + String(t).slice(11, 16) : '') : g === 1 ? 'dün' : g < 999 ? g + ' gün önce' : ''; };
function mtHatirYaz(t) {
  if (!t || String(t).length < 16) return '';
  const g = String(t).slice(0, 10), s = String(t).slice(11, 16), f = -gunFark(g);
  return f === 0 ? 'Bugün ' + s : f === 1 ? 'Yarın ' + s : TRT(g) + ' ' + s;
}
const mtEl = k => (mtAdmin() && !mtBenim() ? (MT.yon && MT.yon.kayitlar) : mtBenim() ? (MT.ben && MT.ben.musteriler) : K.liste) || [];
const mtBul = id => mtEl().find(x => x.id === id) || (MT.yon && MT.yon.kayitlar || []).find(x => x.id === id) || (MT.ben && MT.ben.musteriler || []).find(x => x.id === id);

/* ---------- veri: telefonda saklı liste anında, tazesi arkadan ---------- */
function mtOnbellek() {
  if (typeof kisiOnbellek === 'function' && !K.liste) kisiOnbellek();
  if (!CO()) return;
  for (const [a, alan] of [[MTV_YON, 'yon'], [MTV_BEN, 'ben']]) {
    if (MT[alan]) continue;
    try { const c = JSON.parse(localStorage.getItem(a)); if (c && c.id === CO().id && Date.now() - c.t < 3 * 864e5) { MT[alan] = c.v; MT[alan + 'T'] = 0; } } catch (e) {}
  }
}
async function mtYukle(zorla) {
  if (!CO() || S.goz) return;
  if (!mtAdmin()) {
    if (MT.dyuk || (!zorla && K.liste && Date.now() - K.t < 60000 && MT.nobetci != null)) return;
    MT.dyuk = true;
    try {
      const r = await mtApi('liste');
      if (r && r.ok) { K.liste = r.musteriler || []; K.t = Date.now(); K.hata = ''; MT.hata = ''; MT.nobetci = r.nobetci || ''; try { localStorage.setItem(KV, JSON.stringify({ id: CO().id, t: K.t, v: K.liste })); } catch (e) {} }
      else MT.hata = (r && r.hata) || 'Liste alınamadı.';
    } catch (e) { MT.hata = 'Bağlantı yok. Telefondaki son liste gösteriliyor.'; }
    MT.dyuk = false;
  } else {
    const alan = mtBenim() ? 'ben' : 'yon', fn = alan === 'ben' ? 'benim' : 'yonetici', anah = alan === 'ben' ? MTV_BEN : MTV_YON;
    if (MT[alan + 'Yuk'] || (!zorla && MT[alan] && Date.now() - MT[alan + 'T'] < 60000)) return;
    MT[alan + 'Yuk'] = true;
    try {
      const r = await mtApi(fn);
      if (r && r.ok) {
        if (alan === 'yon') { (r.kayitlar || []).forEach(k => { k.takipler = (k.takipler || []).slice().reverse(); }); if (r.nobetci != null) MT.nobetci = r.nobetci; }
        MT[alan] = r; MT[alan + 'T'] = Date.now(); MT.hata = '';
        try { localStorage.setItem(anah, JSON.stringify({ id: CO().id, t: Date.now(), v: r })); } catch (e) {}
      } else MT.hata = (r && r.hata) || 'Veri alınamadı.';
    } catch (e) { MT.hata = 'Bağlantı yok. Telefondaki son veri gösteriliyor.'; }
    MT[alan + 'Yuk'] = false;
  }
  if (S.sekme === 'mtak') mtYenidenCiz();
}
/* Yazarken (arama kutusu, form) ekran baştan çizilmesin: yalnız liste bölümü tazelenir */
function mtYenidenCiz() {
  const odak = document.activeElement;
  if (odak && /^(INPUT|TEXTAREA|SELECT)$/.test(odak.tagName) && odak.closest('#uyg') && !odak.closest('#mtListeKap')) { const l = $('#mtListeKap'); if (l) l.innerHTML = mtListeIc(); return; }
  ciz();
}
/* Girişten sonra boşta veri ısıtılır: Müşteri Takip açılınca beklenmez */
setTimeout(() => { const f = () => { if (CO() && !S.goz) { mtOnbellek(); if (mtAdmin()) mtYukle(); } }; (window.requestIdleCallback || (g => setTimeout(g, 1500)))(f, { timeout: 5000 }); }, 2500);

/* ---------- ana ekran ---------- */
function vMusteriTakip() {
  if (S.goz) return `<header class="ust"><div><div class="alt">Müşteri bilgisi gizli</div><h1>Müşteri Takip</h1></div></header><section class="kart"><p class="not">Danışman gözüyle bakarken müşteriler gösterilmez.</p></section>`;
  if (MT.uid !== CO().id) { Object.assign(MT, { uid: CO().id, seg: '', acik: null, yon: null, ben: null, nobetci: null, hata: '', ys: {}, form: null }); }
  mtOnbellek();
  const admin = mtAdmin();
  if (!MT.seg) MT.seg = admin ? 'panel' : 'liste';
  if (admin && !['panel', 'skor', 'benim', 'yeni', 'esles'].includes(MT.seg)) MT.seg = 'panel';
  if (!admin && !['liste', 'yeni', 'esles'].includes(MT.seg)) MT.seg = 'liste';
  if (MT.acik) { const k = mtBul(MT.acik); if (k) return mtDetay(k); MT.acik = null; }
  mtYukle();
  const segler = admin
    ? [['panel', 'Broker paneli', MT_IK.pano], ['skor', 'Talep skorbordu', MT_IK.canli]].concat((MT.yon && MT.yon.benimVar) || (MT.yon == null && CO().id !== 'makbule') ? [['benim', 'Benim müşterilerim', MT_IK.ben]] : [])
    : [['liste', 'Müşterilerim', MT_IK.liste], ['yeni', 'Yeni müşteri', MT_IK.arti], ['esles', 'Eşleştir', MT_IK.hedef]];
  const benimSekme = admin && MT.seg === 'benim';
  const ic = MT.seg === 'yeni' ? mtYeniForm() : MT.seg === 'esles' ? mtEsles() : MT.seg === 'skor' ? mtSkor() : MT.seg === 'panel' ? mtPanel() : mtListe();
  return `${mtHero()}
  <nav class="mtseg" role="tablist">${segler.map(([id, ad, ik]) => `<button role="tab" data-mtseg="${id}" aria-selected="${MT.seg === id || (benimSekme && id === 'benim') || (admin && ['yeni', 'esles'].includes(MT.seg) && id === 'benim')}">${ik}<span>${ad}</span></button>`).join('')}</nav>
  ${admin && ['benim', 'yeni', 'esles'].includes(MT.seg) ? `<div class="mtalt">${[['benim', 'Liste'], ['yeni', 'Yeni müşteri'], ['esles', 'Eşleştir']].map(([id, ad]) => `<button data-mtseg="${id}" aria-pressed="${MT.seg === id}">${ad}</button>`).join('')}</div>` : ''}
  ${ic}
  <div class="mtklasik"><button class="link" data-mteski="1">Klasik görünümü aç</button><small>Eski Müşteri Takip sayfası, aynı veri</small></div>`;
}
function mtHero() {
  const admin = mtAdmin() && !mtBenim();
  const nb = MT.nobetci ? (!mtAdmin() && CO().name && MT.nobetci.split(' ')[0] === CO().name.split(' ')[0] ? '<b>Bugün nöbetçi sizsiniz</b>' : `Bugün nöbetçi: <b>${esc(MT.nobetci)}</b>`) : '';
  let say = [], dag = null, yuk = false;
  if (admin) {
    const d = MT.yon; yuk = !d;
    if (d) {
      const pzt = mtPzt(); let takipsiz = 0;
      d.kayitlar.forEach(k => { if (k.durum !== 'Tamamlandı' && !(k.takipler || []).some(t => String(t.tarih) >= pzt && !mtOto(t))) takipsiz++; });
      const bekleyen = d.kayitlar.filter(mtTalepMi).filter(k => !(k.takipler || []).some(t => !mtOto(t) && t.kategori !== 'Web formu' && t.yazan !== 'Web formu') && k.durum !== 'Tamamlandı').length;
      say = [[d.istat.toplam, 'Toplam müşteri'], [d.istat.buAy, 'Bu ay yeni', d.istat.gecenAy ? 'geçen ay ' + d.istat.gecenAy : ''], [takipsiz, 'Bu hafta takipsiz', '', takipsiz ? 'k' : 'y'], [bekleyen, 'Aranmayı bekleyen talep', '', bekleyen ? 'k' : 'y']];
      dag = d.sicaklikDagilim;
    }
  } else {
    const L = mtEl(); yuk = !(mtBenim() ? MT.ben : K.liste);
    if (!yuk) {
      const A = L.filter(m => m.durum !== 'Tamamlandı'), pzt = mtPzt(), bugun = bugunYmd();
      const eksik = A.filter(m => !(m.takipler || []).some(t => String(t.tarih) >= pzt && !mtOto(t))).length;
      const aran = A.filter(m => { const t = (m.takipler || [])[0]; return t && t.hatirlat && String(t.hatirlat).slice(0, 10) <= bugun; }).length;
      say = [[A.length, 'Aktif müşteri'], [A.filter(m => m.sicaklik === 'sicak').length, 'Sıcak'], [aran, 'Bugün aranacak', '', aran ? 'k' : 'y'], [eksik, 'Bu hafta not bekleyen', '', eksik ? 'k' : 'y']];
      dag = { sicak: 0, ilik: 0, soguk: 0, olu: 0 }; A.forEach(m => { dag[m.sicaklik] = (dag[m.sicaklik] || 0) + 1; });
    }
  }
  const top = dag ? Math.max(1, Object.values(dag).reduce((a, b) => a + (b || 0), 0)) : 1;
  const ad = mtAdmin() ? (mtBenim() ? 'Benim müşterilerim' : 'Broker paneli') : (CO().name || '').split(' ')[0];
  const yenile = MT.dyuk || MT.yonYuk || MT.benYuk;
  return `<section class="kart mthero bvip">
    <div class="mthbas"><div><small>Müşteri Takip${ad ? ' · ' + esc(ad) : ''}</small><h1>${mtAdmin() && admin ? 'Ekibin müşterileri' : 'Müşterileriniz'}</h1>${nb ? `<p class="mtnob"><i></i>${nb}</p>` : ''}</div>
    <button class="mtyen${yenile ? ' don' : ''}" data-mtyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${yuk ? '<div class="mthsay iskelet"><i></i><i></i></div>' : `<div class="mthsay">${say.map(([n, a, alt, r]) => `<div class="${r || ''}"><b class="say" data-say="${n}">${n}</b><span>${a}</span>${alt ? `<em>${alt}</em>` : ''}</div>`).join('')}</div>`}
    ${dag ? `<div class="mthdag" role="img" aria-label="Sıcaklık dağılımı">${Object.keys(MT_SICAK).map(s => dag[s] ? `<span style="flex:${dag[s]};background:${MT_SICAK[s][1]}" title="${MT_SICAK[s][0]} ${dag[s]}"></span>` : '').join('')}</div>
    <div class="mthlej">${Object.keys(MT_SICAK).map(s => `<span><i style="background:${MT_SICAK[s][1]}"></i>${MT_SICAK[s][0]} <b>${dag[s] || 0}</b></span>`).join('')}<small>son temasa göre · %${Math.round((dag.sicak || 0) / top * 100)} sıcak</small></div>` : ''}
    ${MT.hata ? `<p class="mthata">${esc(MT.hata)}</p>` : ''}
  </section>`;
}

/* ---------- danışman: Müşterilerim ---------- */
function mtListe() {
  const L = mtEl(), varmi = mtBenim() ? MT.ben : K.liste;
  if (!varmi) return '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section><section class="kart"><div class="iskelet"><i></i><i class="h"></i></div></section>';
  const bugun = bugunYmd(), pzt = mtPzt();
  const aran = L.filter(m => m.durum !== 'Tamamlandı').filter(m => { const t = (m.takipler || [])[0]; return t && t.hatirlat && String(t.hatirlat).slice(0, 10) <= bugun; });
  const eksik = L.filter(m => m.durum !== 'Tamamlandı' && !(m.takipler || []).some(t => String(t.tarih) >= pzt && !mtOto(t)));
  const gun = yerel(simdi()).getUTCDay();
  let h = '';
  if (aran.length) h += `<section class="kart mtaran"><div class="sb"><h2>${MT_IK.saat}Bugün aranacaklar <span>${aran.length}</span></h2></div><p class="not">Hatırlatma koyduğunuz müşteriler. Yeni not yazınca listeden çıkar.</p>
    <div class="mtcipler">${aran.map(m => { const t = m.takipler[0], gec = String(t.hatirlat).slice(0, 10) < bugun; return `<button data-mtac="${esc(m.id)}" class="${gec ? 'gec' : ''}">${mtAv(m)}<span><b>${esc(m.ad)}</b><small>${gec ? 'gecikti' : esc(String(t.hatirlat).slice(11, 16))}${t.sonrakiAdim ? ' · ' + esc(String(t.sonrakiAdim).slice(0, 34)) : ''}</small></span></button>`; }).join('')}</div></section>`;
  if (eksik.length && (gun === 5 || gun === 6 || gun === 0) && !mtBenim()) h += `<section class="kart mtuyari"><div><b>Bu hafta ${eksik.length} müşterinize takip notu yazılmadı</b><span>Pazartesiden önce notlar yazılırsa broker panelinde eksik görünmez.</span></div><button data-mtfiltre="eksik">Göster</button></section>`;
  if (!L.length) return h + `<section class="kart mtbos"><b>Henüz müşteri kaydınız yok</b><p class="not">"Yeni müşteri" sekmesinden ilk müşterinizi ekleyebilirsiniz.</p><button class="ana" data-mtseg="yeni">Yeni müşteri ekle</button></section>`;
  const say = { tum: L.length, eksik: eksik.length, sicak: 0, ilik: 0, soguk: 0, olu: 0 }; L.forEach(m => { say[m.sicaklik] = (say[m.sicaklik] || 0) + 1; });
  const fs = [['tum', 'Tümü'], ['eksik', 'Not bekleyen', '#B45309'], ['sicak', 'Sıcak', MT_SICAK.sicak[1]], ['ilik', 'Ilık', MT_SICAK.ilik[1]], ['soguk', 'Soğuk', MT_SICAK.soguk[1]], ['olu', 'Ölü', MT_SICAK.olu[1]]];
  h += `<section class="kart mtliste"><div class="mtara"><span>${MT_IK.ara}</span><input id="mtAra" type="search" placeholder="İsim, bölge ya da telefon ara" value="${esc(MT.ara)}" autocomplete="off"></div>
    <div class="mtfil">${fs.map(([id, ad, c]) => `<button data-mtfiltre="${id}" aria-pressed="${MT.filtre === id}">${c ? `<i style="background:${c}"></i>` : ''}${ad} <span>${say[id] || 0}</span></button>`).join('')}</div>
    <div id="mtListeKap">${mtListeIc()}</div></section>`;
  return h;
}
function mtListeIc() {
  if (mtAdmin() && !mtBenim()) return mtBrListeIc();
  const L = mtEl(), pzt = mtPzt(), q = MT.ara.trim().toLocaleLowerCase('tr'), qr = q.replace(/\D/g, '');
  const eksik = m => m.durum !== 'Tamamlandı' && !(m.takipler || []).some(t => String(t.tarih) >= pzt && !mtOto(t));
  const A = L.filter(m => {
    if (MT.filtre === 'eksik' && !eksik(m)) return false;
    if (MT_SICAK[MT.filtre] && m.sicaklik !== MT.filtre) return false;
    if (q) { const hav = ((m.ad || '') + ' ' + (m.bolge || '')).toLocaleLowerCase('tr'); if (!hav.includes(q) && !(qr.length >= 3 && String(m.tel || '').replace(/\D/g, '').includes(qr))) return false; }
    return true;
  });
  return `<div class="mtsay">${A.length} müşteri</div><div class="mtizgara">${A.length ? A.map(m => mtKart(m, eksik(m))).join('') : '<p class="not mtyok">Bu filtrede müşteri yok.</p>'}</div>`;
}
function mtKart(k, eksik, admin) {
  const ar = [mtTip(k), ((k.odalar ? k.odalar + ' ' : '') + (k.emlak || '')).trim(), k.bolge].filter(Boolean).map(esc).join(' · ');
  const ik = [mtButce(k), mtM2(k)].filter(Boolean).map(esc).join(' · ');
  const son = (k.takipler || [])[0];
  const tags = [];
  if (admin) tags.push(`<span class="mttag">${esc(k.danisman)}</span>`);
  if (eksik) tags.push('<span class="mttag u">Bu hafta not yok</span>');
  if (admin && k.nobetMi === 'Hayir') tags.push('<span class="mttag k">Nöbet dışı</span>');
  if (k.durum === 'Tamamlandı') tags.push('<span class="mttag g">Tamamlandı</span>');
  return `<article class="mtk">
    <button class="mtkust" data-mtac="${esc(k.id)}">${mtAv(k)}<span class="mtkb"><b>${esc(k.ad || 'İsimsiz')}</b><small>${ar}</small>${ik ? `<small>${ik}</small>` : ''}</span>${mtPill(k.sicaklik)}</button>
    ${tags.length ? `<div class="mttags">${tags.join('')}</div>` : ''}
    ${son ? `<div class="mtson"><div><b>${esc(son.kategori || 'Not')}</b><small>${esc(mtZaman(son.tarih))}${son.yazan && son.yazan !== k.danisman ? ' · ' + esc(son.yazan) : ''}</small></div><p>${esc(son.detay)}</p>${son.sonrakiAdim || son.hatirlat ? `<em>→ ${esc(son.sonrakiAdim || 'Hatırlatma')}${son.hatirlat ? ` <span>${MT_IK.saat}${esc(mtHatirYaz(son.hatirlat))}</span>` : ''}</em>` : ''}</div>` : `<div class="mtson bos">Henüz takip notu yok${k.tarih ? ' · kayıt ' + esc(mtZaman(k.tarih)) : ''}</div>`}
    <div class="mtaks">${k.tel ? `<a href="${telAra(k.tel)}" aria-label="Ara">${MT_IK.tel}<span>Ara</span></a><a class="wa" href="${telWa(k.tel)}" target="_blank" rel="noopener" aria-label="WhatsApp">${MT_IK.wa}<span>WhatsApp</span></a>` : ''}<button class="not" data-mtnot="${esc(k.id)}">${MT_IK.arti}<span>Not</span></button></div>
  </article>`;
}

/* ---------- müşteri detayı ---------- */
function mtDetay(k) {
  const admin = mtAdmin(), T = k.takipler || [];
  const fe = k.tip === 'Mülk sahibi' ? 'Fiyat beklentisi' : 'Bütçe';
  const bilgi = [['Tip', mtTip(k)], ['Emlak', k.emlak], ['Bölge', k.bolge], ['Oda', k.odalar], [fe, mtButce(k)], ['m²', mtM2(k)], ['Durum', k.durum], ['Kayıt', TRT(String(k.tarih || '').slice(0, 10))], ['İletişim tercihi', k.iletisim], ['E-posta', k.email], ...(admin ? [['Danışman', k.danisman]] : [])].filter(x => x[1]);
  const notlar = String(k.notlar || '');
  const ys = MT.ys[k.id];
  if (!ys) mtYsYukle(k);
  const hat = mtHatirSec();
  return `<div class="kgeri"><button class="link" data-mtkapat="1">‹ Müşteri Takip</button></div>
  <div class="mtdet">
  <div class="mtsol">
  <section class="kart mtdbas bvip">
    <div class="mtdkim">${mtAv(k, 'buyuk')}<div><h1>${esc(k.ad || 'İsimsiz')}</h1><small>${esc(mtTip(k))}${admin ? ' · ' + esc(k.danisman) : ''}${k.sonTemas ? ' · son temas ' + esc(mtZaman(k.sonTemas)) : ''}</small></div>${mtPill(k.sicaklik)}</div>
    ${k.tel ? `<div class="mtdtel"><b>${esc(TELF(k.tel))}</b><div><a href="${telAra(k.tel)}">${MT_IK.tel}Ara</a><a class="wa" href="${telWa(k.tel)}" target="_blank" rel="noopener">${MT_IK.wa}WhatsApp</a></div></div>` : ''}
    <div class="mtdsic"><span>Sıcaklık${k.sicaklikOto ? ` <em>· otomatik olsa ${MT_SICAK[k.sicaklikOto] ? MT_SICAK[k.sicaklikOto][0] : ''}</em>` : ''}</span><div>${[['sicak', 'Sıcak'], ['ilik', 'Ilık'], ['soguk', 'Soğuk'], ['', 'Otomatik']].map(([s, a]) => `<button data-mtsicak="${s}" aria-pressed="${(k.sicaklikElle || '') === s}"${s ? ` style="--c:${MT_SICAK[s][1]}"` : ''}>${a}</button>`).join('')}</div></div>
  </section>
  <section class="kart"><h2>Bilgiler</h2><dl class="kbilgi">${bilgi.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${notlar ? `<p class="alinti">${esc(notlar).replace(/\n/g, '<br>')}</p>` : ''}${mtDnotKutu(k)}
    ${admin && !mtBenim() ? `<div class="mtdurum"><span>Durum</span><div>${['Yeni', 'Takipte', 'Tamamlandı'].map(s => `<button data-mtdurum="${s}" aria-pressed="${k.durum === s}">${s}</button>`).join('')}</div>${MT.sil === k.id ? `<div class="mtsilon">Kayıt kalıcı silinsin mi?<button data-mtsilvaz="1">Vazgeç</button><button class="k" data-mtsilet="1">Sil</button></div>` : '<button class="mtsil" data-mtsil="1">Kaydı sil</button>'}</div>` : ''}
  </section>
  <section class="kart mtys"><div class="sb"><h2>${MT_IK.wa}WhatsApp yazışması</h2><small>0216 315 15 15</small></div><div class="mtysakis" id="mtYs">${mtYsIc(k, ys)}</div>${ys && ys.ok && ys.wa && admin ? `<a class="link mtysgk" href="/gelen-kutusu.html?wa=${encodeURIComponent(ys.wa)}" target="_blank" rel="noopener">Gelen Kutusu'nda cevap yaz ↗</a>` : ''}</section>
  </div>
  <div class="mtsag">
  <form id="mtNotForm" class="kart form mtnotf"><h2>Takip notu</h2>
    <div class="kcip" id="mtKat">${MT_KAT.map((c, i) => `<button type="button" data-mtkat="${esc(c)}" aria-pressed="${i === 0}">${c}</button>`).join('')}</div>
    ${typeof talepSorunAlan === 'function' ? talepSorunAlan(k.notlar) : ''}
    <label>Ne oldu?<textarea id="mtDetay" rows="3" placeholder="Örn: Cumartesi 14:00 randevu verdik, fiyatı düşürmeye razı"></textarea></label>
    <label>Sonraki adım <span class="ipucu">isteğe bağlı</span><textarea id="mtSonraki" rows="2" placeholder="Örn: Yeni fiyatla tekrar arayacağım"></textarea></label>
    <div class="kcip kucuk">${MT_SONRAKI.map(c => `<button type="button" data-mtsonraki="${esc(c)}">${c}</button>`).join('')}</div>
    <label>Ne zaman hatırlatılsın? <span class="ipucu">telefona bildirim gelir</span></label>
    <div class="kcip" id="mtHat">${hat.map(([a, v], i) => `<button type="button" data-mthat="${v}" aria-pressed="${i === 0}">${a}</button>`).join('')}</div>
    <input id="mtHatirlat" type="datetime-local" aria-label="Hatırlatma zamanı" class="mthatgir">
    <button class="ana" type="submit">Notu kaydet</button><p id="mtMesaj" class="mesaj" role="status"></p>
  </form>
  <section class="kart"><h2>Takip geçmişi <span class="mtadet">${T.length}</span></h2>${T.length ? `<ol class="mttl">${T.map(mtTakipLi).join('')}</ol>` : '<p class="not">Henüz takip notu yok.</p>'}</section>
  </div></div>`;
}
/* Danışman notu (Umut 17.12): danışmanın kendi yazdığı, sonradan düzenlenebilen müşteri notu. Mavi kayıt notu salt okunur kalır.
   Yalnız müşterinin danışmanı ve broker yazar/düzenler; önceki metin sunucuda saklanır. */
const mtDnotYetki = k => !!CO() && (CO().isAdmin || mtAnahtar(k.danisman) === mtAnahtar(CO().name));
function mtDnotKutu(k) {
  const dn = MT.dn && MT.dn.id === k.id ? MT.dn : null, v = String(k.danismanNotu || ''), yz = mtDnotYetki(k);
  if (dn) return `<div class="mtdnot duz"><div class="mtdnb"><b>Danışman notu</b><small>en çok 2000 karakter</small></div><textarea id="mtDnGir" rows="5" maxlength="2000" placeholder="Örn: Okula yakın olsun, otopark şart. Eşiyle birlikte karar veriyor.">${esc(dn.v)}</textarea>
    <div class="mtnotdb"><button type="button" class="link" data-mtdnvaz="1"${dn.kay ? ' disabled' : ''}>Vazgeç</button><button type="button" class="ana" data-mtdnkay="1"${dn.kay ? ' disabled' : ''}>${dn.kay ? 'Kaydediliyor…' : 'Kaydet'}</button></div></div>`;
  if (v) return `<div class="mtdnot"><div class="mtdnb"><b>Danışman notu</b>${k.danismanNotuDuz ? '<small>düzenlendi</small>' : ''}</div><p>${esc(v).replace(/\n/g, '<br>')}</p>${yz ? `<button type="button" class="mtdndz" data-mtdn="1">${MT_IK.kalem}Düzenle</button>` : ''}</div>`;
  return yz ? `<button type="button" class="mtdnekle" data-mtdn="1">${MT_IK.arti}Danışman notu yaz</button>` : '';
}
/* Takip notu düzenleme: yalnız notu yazan danışman ve broker; otomatik notlar ve kayıttaki müşteri notu düzenlenmez (Umut 17.12) */
const mtAnahtar = a => { const p = String(a || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim().split(' '); return p.length > 1 ? p[0] + ' ' + p[p.length - 1] : p[0]; };
const mtNotumu = t => !!t.id && !mtOto(t) && !!CO() && (CO().isAdmin || (!!mtAnahtar(t.yazan) && mtAnahtar(t.yazan) === mtAnahtar(CO().name)));
function mtTakipLi(t) {
  const td = MT.td && MT.td.tid === t.id ? MT.td : null;
  const ust = `<small>${esc(TRT(String(t.tarih || '').slice(0, 16)))} · ${esc(t.yazan || '')}${t.duzenlendi ? ' · <span class="mtduzd">düzenlendi</span>' : ''}</small>`;
  const alt = t.sonrakiAdim || t.hatirlat ? `<em>→ ${esc(t.sonrakiAdim || 'Hatırlatma')}${t.hatirlat ? ' · ' + esc(mtHatirYaz(t.hatirlat)) : ''}</em>` : '';
  if (td) return `<li><i></i><div>${ust}<div class="mtnotduz"><label for="mtTdGir">${esc(t.kategori || 'Not')}</label><textarea id="mtTdGir" rows="4" maxlength="2000">${esc(td.v)}</textarea>
    <div class="mtnotdb"><button type="button" class="link" data-mttdvaz="1"${td.kay ? ' disabled' : ''}>Vazgeç</button><button type="button" class="ana" data-mttdkay="1"${td.kay ? ' disabled' : ''}>${td.kay ? 'Kaydediliyor…' : 'Kaydet'}</button></div></div>${alt}</div></li>`;
  return `<li class="${mtOto(t) ? 'oto' : ''}"><i></i><div>${ust}<p><b>${esc(t.kategori || 'Not')}:</b> ${esc(t.detay || '')}</p>${alt}${mtNotumu(t) ? `<button type="button" class="mttdz" data-mttd="${esc(t.id)}" aria-label="Notu düzenle">${MT_IK.kalem}Düzenle</button>` : ''}</div></li>`;
}
function mtHatirSec() {
  const s = yerel(simdi()), z = d => d.toISOString().slice(0, 16);
  const gun = (n, h) => { const d = new Date(s); d.setUTCDate(d.getUTCDate() + n); d.setUTCHours(h, 0, 0, 0); return z(d); };
  const bir = new Date(s.getTime() + 3600e3); bir.setUTCMinutes(Math.ceil(bir.getUTCMinutes() / 5) * 5, 0, 0);
  const L = [['Yok', ''], ['1 saat sonra', z(bir)]];
  if (s.getUTCHours() < 17) L.push(['Bu akşam 18:00', gun(0, 18)]);
  L.push(['Yarın 10:00', gun(1, 10)], ['2 gün sonra', gun(2, 10)], ['1 hafta sonra', gun(7, 10)]);
  return L;
}
async function mtYsYukle(k) {
  if (MT.ys[k.id] === 0) return; MT.ys[k.id] = 0;
  let r; try { r = await mtApi('yazisma', { id: k.id }); } catch (e) { r = { ok: false, hata: 'Yazışma alınamadı.' }; }
  MT.ys[k.id] = r || { ok: false };
  const el = $('#mtYs'); if (el && MT.acik === k.id) { el.innerHTML = mtYsIc(k, MT.ys[k.id]); el.scrollTop = el.scrollHeight; if (r && r.ok && r.wa && mtAdmin() && !el.parentNode.querySelector('.mtysgk')) el.insertAdjacentHTML('afterend', `<a class="link mtysgk" href="/gelen-kutusu.html?wa=${encodeURIComponent(r.wa)}" target="_blank" rel="noopener">Gelen Kutusu'nda cevap yaz ↗</a>`); }
}
function mtYsIc(k, r) {
  if (!r) return '<div class="mtysbos">Yazışma yükleniyor…</div>';
  if (!r.ok) return `<div class="mtysbos">${esc(r.hata || 'Yazışma alınamadı.')}</div>`;
  const ms = (r.mesajlar || []).slice();
  const f = String(k.notlar || '').match(/^\[Site talebi · ([^\]]+)\]\s*([\s\S]*)$/), z = String(k.tarih || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/);
  if (f && z) ms.push({ t: new Date(z[1] + 'T' + z[2] + ':00+03:00').toISOString(), yon: 'gelen', form: 1, kim: 'Site formu · ' + f[1].trim(), metin: f[2].trim() || f[1].trim() });
  if (!ms.length) return '<div class="mtysbos">Bu müşteriyle 0216 315 15 15 hattında yazışma yok.</div>';
  ms.sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : 0);
  const KAY = { asistan: 'Asistan · 0216', panel: 'Gelen Kutusu', form: 'Site formu bildirimi', 'oto-cevap': 'Otomatik cevap', sablon: 'Şablon mesaj' };
  let h = r.kesik ? '<div class="mtysgun"><span>Daha eski mesajlar Gelen Kutusu\'nda</span></div>' : '', sg = '', on = null;
  for (const m of ms) {
    const d = yerel(m.t), g = d.toISOString().slice(0, 10);
    if (g !== sg) { const f2 = -gunFark(g); h += `<div class="mtysgun"><span>${f2 === 0 ? 'Bugün' : f2 === -1 ? 'Dün' : TRT(g)}</span></div>`; sg = g; on = null; }
    const giden = m.yon === 'giden', kim = m.kim || (giden ? (KAY[m.kaynak] || m.kaynak || '') : '');
    const ilk = !on || on.yon !== m.yon || on.kim !== kim;
    const tik = !giden ? '' : m.durum === 'okundu' ? '<i class="ok">✓✓</i>' : m.durum === 'iletildi' ? '<i>✓✓</i>' : m.durum === 'gönderildi' ? '<i>✓</i>' : m.durum === 'başarısız' ? '<i class="h">!</i>' : '';
    const metin = String(m.metin || '').trim() || (m.tur ? '[' + m.tur + ']' : '');
    h += `<div class="mtm ${giden ? 'g' : 'a'}${m.form ? ' f' : ''}"><div>${ilk && kim ? `<b>${esc(kim)}</b>` : ''}${esc(metin).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')}${m.medya ? `<a href="${esc(m.medya)}" target="_blank" rel="noopener">📎 Dosyayı aç</a>` : ''}<small>${d.toISOString().slice(11, 16)} ${tik}</small></div></div>`;
    on = { yon: m.yon, kim };
  }
  return h;
}

/* ---------- yeni müşteri (eski formun bütün alanları ve kuralları) ---------- */
function mtYeniForm() {
  const F = MT.form || (MT.form = { tip: '', mulk: '', fiyat: '', emlak: '', oda: [], ilet: [], sicak: '' });
  const ms = F.tip === 'Mülk sahibi', kira = F.tip === 'Kiracı adayı' || F.mulk === 'Kiralamak istiyor';
  const cip = (ad, liste, sec, coklu) => `<div class="kcip" data-mtcip="${ad}">${liste.map(x => `<button type="button" data-mtcipd="${esc(x)}" aria-pressed="${coklu ? sec.includes(x) : sec === x}">${x}</button>`).join('')}</div>`;
  return `<form id="mtYeniForm" class="mtyeni" novalidate>
  <section class="kart form"><div class="mtbol"><span>1</span><h2>Kim?</h2></div>
    <div class="mttamseg">${['Alıcı adayı', 'Kiracı adayı', 'Mülk sahibi'].map(t => `<button type="button" data-mtftip="${t}" aria-pressed="${F.tip === t}">${t}</button>`).join('')}</div>
    <label>Ad soyad<input id="mfAd" data-ses autocomplete="off" autocapitalize="words"></label>
    <label>Telefon<input id="mfTel" type="tel" inputmode="tel" data-tel="parantez" autocomplete="off" placeholder="0 ( 5xx ) xxx xx xx"></label>
    <label class="mtcheck"><input type="checkbox" id="mfYab"> Yabancı numara (ülke koduyla, örn. +49 151 2345 6789)</label>
    <div id="mfTelUyari"></div>
    <label>E-posta <span class="ipucu">bilinmiyorsa boş kalabilir</span><input id="mfEmail" type="email" inputmode="email" autocapitalize="off"></label>
  </section>
  <section class="kart form"><div class="mtbol"><span>2</span><h2>${ms ? 'Mülk' : 'Ne arıyor?'}</h2></div>
    ${ms ? `<label>Ne yapmak istiyor?</label><div class="mttamseg iki">${['Satmak istiyor', 'Kiralamak istiyor'].map(t => `<button type="button" data-mtfmulk="${t}" aria-pressed="${F.mulk === t}">${t}</button>`).join('')}</div>` : ''}
    <label>Emlak tipi</label>${cip('emlak', MT_EMLAK, F.emlak)}
    <label>${ms ? 'Mülkün adresi / konumu' : 'Bölge'}<input id="mfBolge" data-ses autocapitalize="words" placeholder="${ms ? 'Mülkün tam adresi veya konumu' : 'Örn: Fikirtepe, Kadıköy'}"></label>
    ${ms ? (F.mulk ? `<label>${kira ? 'Kira' : 'Fiyat'} beklentisi var mı?</label><div class="mttamseg iki">${['Var', 'Yok'].map(t => `<button type="button" data-mtffiyat="${t}" aria-pressed="${F.fiyat === t}">${t}</button>`).join('')}</div>${F.fiyat === 'Var' ? `<label>${kira ? 'Aylık kira beklentisi (TL)' : 'Satış fiyatı beklentisi (TL)'}<input id="mfTek" inputmode="numeric" data-tl></label>` : ''}` : '')
      : `<div class="ikili"><label>${kira ? 'Aylık kira bütçesi' : 'Bütçe'} en az (TL)<input id="mfBMin" inputmode="numeric" data-tl></label><label>En çok (TL)<input id="mfBMax" inputmode="numeric" data-tl></label></div>`}
    ${ms ? '<label>m²<input id="mfM2Tek" inputmode="numeric" data-tl="0"></label>' : '<div class="ikili"><label>m² en az<input id="mfM2Min" inputmode="numeric" data-tl="0"></label><label>m² en çok<input id="mfM2Max" inputmode="numeric" data-tl="0"></label></div>'}
    <label>Oda sayısı <span class="ipucu">birden fazla seçilebilir</span></label>${cip('oda', MT_ODA, F.oda, 1)}
  </section>
  <section class="kart form"><div class="mtbol"><span>3</span><h2>İletişim</h2></div>
    <label>Nasıl ulaşalım?</label>${cip('ilet', MT_ILET, F.ilet, 1)}
    <label>Sıcaklık <span class="ipucu">otomatik: son temasa göre hesaplanır</span></label>
    <div class="mttamseg dort">${[['', 'Otomatik'], ['sicak', 'Sıcak'], ['ilik', 'Ilık'], ['soguk', 'Soğuk']].map(([s, a]) => `<button type="button" data-mtfsicak="${s}" aria-pressed="${F.sicak === s}">${a}</button>`).join('')}</div>
    <label>Danışman notu <span class="ipucu">sonradan düzenlenebilir</span><textarea id="mfNot" rows="3" maxlength="2000" placeholder="Örn: Okula yakın olsun, otopark şart"></textarea></label>
    <p id="mfHata" class="mesaj" role="status"></p>
    <button class="ana" type="submit">Müşteriyi kaydet</button>
  </section></form>`;
}
function mtTelBicim(i) {
  if ($('#mfYab') && $('#mfYab').checked) { i.value = '+' + i.value.replace(/[^\d ]/g, '').replace(/^ +/, ''); if (i.value === '+') i.value = ''; return; }
  let v = i.value.replace(/\D/g, ''); if (v && v[0] !== '0') v = '0' + v; v = v.slice(0, 11);
  i.value = !v ? '' : v.length === 1 ? v : v.length <= 4 ? `${v[0]} (${v.slice(1)}` : v.length <= 7 ? `${v[0]} (${v.slice(1, 4)}) ${v.slice(4)}` : v.length <= 9 ? `${v[0]} (${v.slice(1, 4)}) ${v.slice(4, 7)} ${v.slice(7)}` : `${v[0]} (${v.slice(1, 4)}) ${v.slice(4, 7)} ${v.slice(7, 9)} ${v.slice(9)}`;
}
function mtTelHata(tel, yab, isim) {
  const v = String(tel || '').replace(/\D/g, '');
  if (yab) { if (!/^\+/.test(String(tel).trim()) || v.length < 8 || v.length > 15) return 'Yabancı numara + ve ülke koduyla yazılmalı (örn. +49 151 2345 6789).'; if (/^90/.test(v)) return 'Bu bir Türk numarası; "Yabancı numara" işaretini kaldırmanızı rica ederim.'; return ''; }
  if (v.length !== 11) return `Telefon 0 ile birlikte 11 hane olmalı (şu an ${v.length} hane).`;
  if (!/^05[013456]/.test(v)) return 'Cep numarası 050, 051, 053, 054, 055 ya da 056 ile başlamalı. Yabancı numaraysa "Yabancı numara" işaretlenmeli.';
  if (/(\d)\1{5}$/.test(v)) return 'Bu numara gerçek görünmüyor. Müşteri numara vermediyse kayıt açılmaz, nota yazılır.';
  const h = typeof kfTelHata === 'function' ? kfTelHata(tel, isim || '') : '';   // ortak kimlik filtresi (16.12)
  if (h) return 'Telefon: ' + h + '.';
  return '';
}
const mtBuyuk = i => { const p = i.selectionStart, s = i.value.toLocaleLowerCase('tr').split(' ').map(x => x ? x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) : x).join(' '); if (s !== i.value) { i.value = s; try { i.setSelectionRange(p, p); } catch (e) {} } };

/* ---------- eşleştir ---------- */
function mtEsles() {
  const E = MT.es, kira = E.durum === 'Kiralık';
  return `<div class="mtes"><form id="mtEsForm" class="kart form" novalidate><h2>Portföy eşleştir</h2><p class="not">Yeni portföyün özellikleri girilince kayıtlı müşterilerden en uygun 3 kişi çıkar.</p>
    <div class="mttamseg iki">${['Satılık', 'Kiralık'].map(t => `<button type="button" data-mtesd="${t}" aria-pressed="${E.durum === t}">${t}</button>`).join('')}</div>
    <label>Emlak tipi</label><div class="kcip">${MT_EMLAK.map(x => `<button type="button" data-mtese="${x}" aria-pressed="${E.emlak === x}">${x}</button>`).join('')}</div>
    <label>Bölge / konum<input id="esBolge" data-ses autocapitalize="words" placeholder="Örn: Fikirtepe, Göztepe"></label>
    <div class="ikili"><label>m²<input id="esM2" inputmode="numeric" data-tl="0" placeholder="Örn: 100"></label><label>${kira ? 'Aylık kira (TL)' : 'Satış fiyatı (TL)'}<input id="esFiyat" inputmode="numeric" data-tl placeholder="Örn: 15.000.000"></label></div>
    <label>Oda sayısı</label><div class="kcip">${MT_ES_ODA.map(x => `<button type="button" data-mteso="${x}" aria-pressed="${E.oda === x}">${x}</button>`).join('')}</div>
    <p id="esHata" class="mesaj" role="status">${esc(E.hata)}</p>
    <button class="ana" type="submit"${E.yuk ? ' disabled' : ''}>${E.yuk ? 'Aranıyor…' : E.sonuc ? 'Tekrar eşleştir' : 'Eşleştir'}</button></form>
    <div class="mtessonuc" id="mtEsSonuc">${mtEsSonuc()}</div></div>`;
}
function mtEsSonuc() {
  const r = MT.es.sonuc;
  if (!r) return `<section class="kart mtbos"><b>${MT_IK.hedef}</b><p class="not">Portföy girilip "Eşleştir"e basılınca uygun müşteriler burada görünür.</p></section>`;
  if (!r.sonuclar || !r.sonuclar.length) return '<section class="kart mtbos"><b>Uygun müşteri bulunamadı</b><p class="not">Bu portföyle eşleşen aday yok. Yeni müşteri girildikçe tekrar denenebilir.</p></section>';
  const kr = [['emlak', 'Emlak'], ['bolge', 'Bölge'], ['m2', 'm²'], ['fiyat', 'Fiyat'], ['oda', 'Oda']];
  return `<div class="sb mtesbas"><h2>${r.sonuclar.length} uygun müşteri</h2>${r.toplamAday > r.sonuclar.length ? `<small>${r.toplamAday} aday tarandı</small>` : ''}</div>` + r.sonuclar.map((s, i) => {
    const y = Math.min(100, Math.round(s.puan / 115 * 100)), renk = y >= 80 ? '#16794A' : y >= 60 ? '#B45309' : '#5F6676', C = 2 * Math.PI * 23;
    return `<section class="kart mtesk"><svg viewBox="0 0 56 56" role="img" aria-label="Uyum yüzde ${y}"><circle cx="28" cy="28" r="23" fill="none" stroke="#EEF1F6" stroke-width="5"/><circle cx="28" cy="28" r="23" fill="none" stroke="${renk}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(C * y / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 28 28)"/><text x="28" y="33" text-anchor="middle">%${y}</text></svg>
      <div><b>#${i + 1} · ${esc(s.danisman)}</b>${s.kendiMi ? ' <span class="mttag u">Sizin müşteriniz</span>' : ''}<small>${esc(s.musteriTip)} · ${y >= 80 ? 'Yüksek' : y >= 60 ? 'Orta' : 'Düşük'} uyum · kayıt ${esc(TRT(s.kayitTarih))}</small>
      <small>${[s.odalar ? s.odalar + ' ' + s.emlak : s.emlak, s.bolge, mtButce({ butceMin: s.butceMin, butceMax: s.butceMax, tip: s.musteriTip }), mtM2(s)].filter(Boolean).map(esc).join(' · ')}</small>
      <div class="mttags">${kr.map(([a, b]) => `<span class="mttag ${s.uyum && s.uyum[a] ? 'g' : ''}">${s.uyum && s.uyum[a] ? '✓ ' : ''}${b}</span>`).join('')}</div>
      <p class="not">${s.kendiMi ? 'Kendi müşteriniz: hemen arayıp bu portföy anlatılabilir.' : `<b>${esc(s.danisman)}</b> ile konuşup ortak çalışma önerilebilir.`}</p></div></section>`;
  }).join('');
}

/* ---------- broker paneli ---------- */
function mtPanel() {
  const d = MT.yon;
  if (!d) return '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>';
  const pzt = mtPzt(), ekip = {};
  d.kayitlar.forEach(k => { const e = ekip[k.danisman] || (ekip[k.danisman] = { ad: k.danisman, kayit: 0, aktif: 0, takipli: 0 }); e.kayit++; if (k.durum !== 'Tamamlandı') { e.aktif++; if ((k.takipler || []).some(t => String(t.tarih) >= pzt && !mtOto(t))) e.takipli++; } });
  const E = Object.values(ekip).sort((a, b) => ((b.aktif - b.takipli) - (a.aktif - a.takipli)) || (b.kayit - a.kayit));
  const B = MT.br, tipler = Object.entries(d.tipDagilim || {});
  return `<div class="mtpano">
  <div class="mtpsol">
  <section class="kart mtliste"><div class="sb"><h2>Tüm kayıtlar</h2><small id="mtBrSay"></small></div>
    <div class="mtara"><span>${MT_IK.ara}</span><input id="mtBrAra" type="search" placeholder="İsim, telefon ya da bölge ara" value="${esc(B.ara)}" autocomplete="off"></div>
    <div class="ikili"><select id="mtBrDan" aria-label="Danışman"><option value="">Tüm danışmanlar</option>${(d.danismanlar || []).map(x => `<option${B.dan === x ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select><select id="mtBrTip" aria-label="Tip"><option value="">Tüm tipler</option>${['Alıcı adayı', 'Kiracı adayı', 'Mülk sahibi'].map(x => `<option${B.tip === x ? ' selected' : ''}>${x}</option>`).join('')}</select></div>
    <div class="mtfil">${[['', 'Tümü']].concat(Object.keys(MT_SICAK).map(s => [s, MT_SICAK[s][0]])).map(([s, a]) => `<button data-mtbrs="${s}" aria-pressed="${B.sicak === s}">${s ? `<i style="background:${MT_SICAK[s][1]}"></i>` : ''}${a}${s ? ` <span>${(d.sicaklikDagilim || {})[s] || 0}</span>` : ''}</button>`).join('')}</div>
    <div id="mtListeKap">${mtBrListeIc()}</div></section>
  </div>
  <div class="mtpsag">
  <section class="kart"><div class="sb"><h2>Bu hafta takip notu</h2><small>yazılan / aktif</small></div>
    <div class="mtekip">${E.map(e => { const o = e.aktif ? e.takipli / e.aktif : 1, r = o >= 1 ? '#16794A' : o >= .6 ? '#B45309' : '#C81E2A', ek = e.aktif - e.takipli; return `<button data-mtbrdan="${esc(e.ad)}"><span><b>${esc(e.ad)}</b><small style="color:${ek > 0 ? '#C81E2A' : '#16794A'}">${ek > 0 ? ek + ' müşteri eksik' : 'Tamam'} · ${e.kayit} kayıt</small></span><span class="mtbar"><i style="width:${Math.round(o * 100)}%;background:${r}"></i></span><em>${e.takipli}/${e.aktif}</em></button>`; }).join('')}</div></section>
  ${tipler.length ? `<section class="kart"><h2>Müşteri tipi</h2><div class="mttipler">${tipler.map(([t, n]) => `<div><b>${n}</b><span>${esc(t || 'Belirsiz')}</span></div>`).join('')}</div></section>` : ''}
  ${(d.nobetDisi || []).length ? `<section class="kart"><div class="sb"><h2>Nöbet dışı kayıtlar</h2><span class="mttag k">${d.nobetDisi.length}</span></div>${d.nobetDisi.slice(0, 10).map(k => `<button class="mtnd" data-mtac="${esc(k.id)}"><b>${esc(k.danisman)}</b><small>${esc(TRT(String(k.tarih).slice(0, 10)))} · ${esc(k.ad)} · ${esc(k.tip)}</small></button>`).join('')}</section>` : ''}
  </div></div>`;
}
function mtBrListeIc() {
  const d = MT.yon; if (!d) return '';
  const B = MT.br, q = B.ara.trim().toLocaleLowerCase('tr'), pzt = mtPzt();
  const A = d.kayitlar.filter(k => (!B.dan || k.danisman === B.dan) && (!B.tip || k.tip === B.tip) && (!B.sicak || k.sicaklik === B.sicak) && (!q || ((k.ad || '') + ' ' + (k.tel || '') + ' ' + String(k.tel || '').replace(/\D/g, '') + ' ' + (k.bolge || '')).toLocaleLowerCase('tr').includes(q)));
  const G = B.hepsi ? A : A.slice(0, 60);
  setTimeout(() => { const s = $('#mtBrSay'); if (s) s.textContent = A.length + ' kayıt'; }, 0);
  return `<div class="mtizgara">${G.map(k => mtKart(k, k.durum !== 'Tamamlandı' && !(k.takipler || []).some(t => String(t.tarih) >= pzt && !mtOto(t)), true)).join('') || '<p class="not mtyok">Kayıt yok.</p>'}</div>${G.length < A.length ? `<button class="ana ikincil mthepsi" data-mtbrhepsi="1">Kalan ${A.length - G.length} kaydı göster</button>` : ''}`;
}

/* ---------- talep skorbordu ---------- */
function mtTalepMi(k) { return !MT_DENEME[k.id] && /^\[(Site talebi|WhatsApp) · /.test(String(k.notlar || '')); }
const mtSkZ = t => { const m = String(t || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/); return m ? new Date(m[1] + 'T' + m[2] + ':00+03:00') : null; };
const mtSure = sa => sa == null ? '–' : sa < 1 ? Math.max(1, Math.round(sa * 60)) + ' dk' : sa < 24 ? Math.round(sa) + ' sa' : String(Math.round(sa / 24 * 10) / 10).replace('.', ',') + ' gün';
function mtSkCoz(k) {
  const m = String(k.notlar || '').match(/^\[(Site talebi|WhatsApp) · ([^\]]+)\]\s*([\s\S]*)$/), site = m[1] === 'Site talebi', tur = site ? m[2].trim() : 'WhatsApp', gov = m[3];
  const t = MT_SK_TUR[tur] || [tur, tur]; let talep = t[1], kat = '';
  if (site) { const ek = []; (gov.includes('—') ? gov.split('—').slice(1).join('—').split('·') : []).map(x => x.trim()).filter(Boolean).forEach(x => { if (!kat && /(\d+\.\s*Kat|Kot\s*\d+)/i.test(x)) kat = x; else ek.push(x); }); if (ek.length) talep += ' (' + ek.join(' · ') + ')'; }
  else { const mm = gov.match(/Mesaj:\s*([\s\S]*)$/), ist = gov.match(/\[(Kiralamak istiyor|Satmak istiyor)/); talep = (ist ? ist[1] + ' · ' : '') + '“' + (mm ? mm[1] : gov).trim() + '”'; }
  const notlar = (k.takipler || []).filter(x => !mtOto(x) && x.kategori !== 'Web formu' && x.yazan !== 'Web formu').slice().sort((a, b) => String(a.tarih) < String(b.tarih) ? -1 : 1);
  const gelis = mtSkZ(k.tarih), ilk = notlar.length ? mtSkZ(notlar[0].tarih) : null;
  const durum = (k.durum === 'Tamamlandı' || notlar.some(x => MT_SONUC[x.kategori])) ? 'sonuc' : notlar.length ? 'gorusuldu' : 'bekliyor';
  return { k, kaynak: t[0], talep, kat, gelis, danisman: k.danisman === 'İrem Tetik' ? 'İrem Aleyna Tetik' : (k.danisman || ''), notlar, son: notlar[notlar.length - 1] || null, ilkSa: gelis && ilk ? Math.max(0, (ilk - gelis) / 36e5) : null, durum };
}
function mtSkor() {
  const d = MT.yon;
  if (!d) return '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>';
  const T = d.kayitlar.filter(mtTalepMi).map(mtSkCoz).sort((a, b) => (b.gelis || 0) - (a.gelis || 0));
  const bugun = new Date(bugunYmd() + 'T00:00:00+03:00'), pzt = new Date(mtPzt() + 'T00:00:00+03:00');
  const say = { bugun: 0, hafta: 0, bekliyor: 0, sonuc: 0, gorusuldu: 0 }, kay = {}, ek = {};
  T.forEach(t => { if (t.gelis >= bugun) say.bugun++; if (t.gelis >= pzt) say.hafta++; say[t.durum]++; kay[t.kaynak] = (kay[t.kaynak] || 0) + 1;
    const e = ek[t.danisman] || (ek[t.danisman] = { ad: t.danisman, talep: 0, aranan: 0, bekliyor: 0, sonuc: 0, s: [] }); e.talep++; if (t.notlar.length) e.aranan++; else e.bekliyor++; if (t.durum === 'sonuc') e.sonuc++; if (t.ilkSa != null) e.s.push(t.ilkSa); });
  const E = Object.values(ek).map(e => { const s = e.s.sort((a, b) => a - b); e.med = s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; e.oran = e.talep ? e.aranan / e.talep : 0; return e; }).sort((a, b) => (b.oran - a.oran) || (b.talep - a.talep));
  const gunler = []; for (let i = 13; i >= 0; i--) { const g = new Date(bugun.getTime() - i * 864e5); gunler.push({ g, n: T.filter(t => t.gelis && t.gelis >= g && t.gelis < new Date(g.getTime() + 864e5)).length }); }
  const enCok = Math.max(1, ...gunler.map(x => x.n)), oran = T.length ? Math.round((T.length - say.bekliyor) / T.length * 100) : 0;
  const L = T.filter(t => (!MT.sk.f || t.durum === MT.sk.f) && (!MT.sk.dan || t.danisman === MT.sk.dan));
  const sonT = MT.yonT ? new Date(MT.yonT + 3 * 3600e3).toISOString().slice(11, 16) : '';
  return `<div class="mtskkpi">
    <div><span>Toplam talep</span><b>${T.length}</b><em>bu hafta ${say.hafta} · bugün ${say.bugun}</em></div>
    <div class="${say.bekliyor ? 'k' : 'y'}"><span>Aranmayı bekleyen</span><b>${say.bekliyor}</b><em>hiç görüşme notu yok</em></div>
    <div><span>Dönüş yapılan</span><b>%${oran}</b><em>${T.length - say.bekliyor} / ${T.length} talep</em></div>
    <button class="y" data-mtskf="sonuc"><span>Sonuca giden ›</span><b>${say.sonuc}</b><em>yetki, sözleşme ya da tamamlandı</em></button></div>
  <div class="mtpano">
  <div class="mtpsag">
  <section class="kart"><div class="sb"><h2>Danışman skoru</h2><small>${sonT ? '<span class="mtcanli"></span>' + sonT + ' güncel' : 'dönüş oranına göre'}</small></div>
    <div class="mtekip">${E.map((e, i) => { const r = e.oran >= 1 ? '#16794A' : e.oran >= .6 ? '#B45309' : '#C81E2A'; return `<button data-mtskdan="${esc(e.ad)}" aria-pressed="${MT.sk.dan === e.ad}"><span><b><i class="mtsira">${i + 1}</i>${esc(e.ad)}</b><small>${e.bekliyor ? `<em style="color:#C81E2A">${e.bekliyor} bekliyor</em>` : '<em style="color:#16794A">hepsi arandı</em>'} · ilk dönüş ${mtSure(e.med)}${e.sonuc ? ' · ' + e.sonuc + ' sonuç' : ''}</small></span><span class="mtbar"><i style="width:${Math.round(e.oran * 100)}%;background:${r}"></i></span><em>${e.aranan}/${e.talep}</em></button>`; }).join('')}</div>
    <p class="not">İlk dönüş: talebin gelişinden danışmanın ilk notuna kadar geçen süre (ortanca).</p></section>
  <section class="kart"><div class="sb"><h2>Son 14 gün</h2><small>günlük talep</small></div>
    <div class="mtgun">${gunler.map((x, i) => `<div class="${i === 13 ? 'b' : ''}"><em>${x.n || ''}</em><span style="height:${Math.round(x.n / enCok * 64)}px"></span><small>${x.g.getUTCDate() === 31 ? 31 : new Date(x.g.getTime() + 3 * 3600e3).getUTCDate()}</small></div>`).join('')}</div>
    <div class="mttags">${Object.entries(kay).sort((a, b) => b[1] - a[1]).map(([a, n]) => `<span class="mttag">${esc(a)} <b>${n}</b></span>`).join('')}</div></section>
  </div>
  <div class="mtpsol"><section class="kart"><div class="sb"><h2>Talepler</h2><small>${L.length} kayıt</small></div>
    <div class="mtfil">${[['', 'Tümü', T.length], ['bekliyor', 'Aranmadı', say.bekliyor], ['gorusuldu', 'Görüşüldü', say.gorusuldu], ['sonuc', 'Sonuca gitti', say.sonuc]].map(([f, a, n]) => `<button data-mtskf="${f}" aria-pressed="${MT.sk.f === f}">${a} <span>${n}</span></button>`).join('')}${MT.sk.dan ? `<button data-mtskdan="" aria-pressed="true">${esc(MT.sk.dan)} ✕</button>` : ''}</div>
    <div class="mtsklist">${L.map(t => { const k = t.k, s = t.son, yer = [k.bolge, t.kat].filter(x => x && String(x).trim()).join(' · '), daire = [k.odalar, k.m2Min ? k.m2Min + ' m²' : ''].filter(x => x && String(x).trim()).join(' · ');
      return `<article class="mtsk ${t.durum}"><div class="sb"><div><b>${esc(k.ad)}</b>${k.tel ? `<a href="${telAra(k.tel)}">${esc(TELF(k.tel))}</a>` : ''}</div><span class="mttag ${t.durum === 'sonuc' ? 'g' : t.durum === 'bekliyor' ? 'k' : ''}">${t.durum === 'sonuc' ? 'Sonuca gitti' : t.durum === 'gorusuldu' ? 'Görüşüldü' : 'Aranmadı'}</span></div>
        <p class="mtsktal">${yer ? `<b>${esc(yer)}</b>${daire ? ' · ' : ''}` : ''}${esc(daire)}${yer || daire ? '<br>' : ''}${esc(t.talep)}</p>
        <div class="mtskson">${s ? `<small>${esc(s.kategori)} · ${esc(TRT(String(s.tarih).slice(0, 10)))} · ${esc(s.yazan)}</small>${esc(s.detay)}${s.sonrakiAdim ? `<br><b>Sonraki adım:</b> ${esc(s.sonrakiAdim)}` : ''}` : '<em>Danışman henüz not girmemiş</em>'}</div>
        <div class="mttags"><span class="mttag">${esc(t.kaynak)}</span><span class="mttag">${esc(t.danisman)}</span><span class="mttag">${esc(mtZaman(k.tarih))} · ${esc(TRT(String(k.tarih).slice(0, 16)))}</span>${t.ilkSa != null ? `<span class="mttag">ilk dönüş ${mtSure(t.ilkSa)}</span>` : ''}</div>
        <div class="mtskaks"><button data-mtac="${esc(k.id)}">Detay (${(k.takipler || []).length})</button><button class="a" data-mtnot="${esc(k.id)}">+ Not ekle</button><button data-mtdurumid="${esc(k.id)}" data-mtdurumv="${k.durum === 'Tamamlandı' ? 'Takipte' : 'Tamamlandı'}">${k.durum === 'Tamamlandı' ? 'Yeniden aç' : 'Kapat'}</button></div></article>`; }).join('') || '<p class="not">Bu filtrede talep yok.</p>'}</div></section></div>
  </div>`;
}

/* ---------- olaylar ---------- */
function mtDurumYaz(id, durum) {
  const k = mtBul(id); if (!k) return;
  const eski = k.durum; k.durum = durum; ciz();
  mtApi('durum', { id, durum }).then(r => { if (!r || !r.ok) { k.durum = eski; ciz(); kyToast('Durum kaydedilemedi, tekrar denenmesini rica ederim.'); } else { kyToast('Durum: ' + durum); try { localStorage.setItem(MTV_YON, JSON.stringify({ id: CO().id, t: Date.now(), v: MT.yon })); } catch (e) {} } }).catch(() => { k.durum = eski; ciz(); kyToast('Bağlantı yok, durum kaydedilmedi.'); });
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !b.closest('#uyg')) return; const d = b.dataset;
  const sec = el => el.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === el ? 'true' : 'false'));
  if (d.mtseg) { MT.seg = d.mtseg; MT.acik = null; MT.sil = null; if (d.mtseg === 'yeni') MT.form = null; ciz(); window.scrollTo(0, 0); mtYukle(); }
  else if (d.mtac) { MT.acik = d.mtac; MT.sil = null; S.sekme = 'mtak'; ciz(); window.scrollTo(0, 0); }
  else if (d.mtnot) { MT.acik = d.mtnot; MT.sil = null; S.sekme = 'mtak'; ciz(); setTimeout(() => { const f = $('#mtNotForm'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'start' }); const t = $('#mtDetay'); if (t) t.focus({ preventScroll: true }); } }, 60); }
  else if (d.mtkapat) { MT.acik = null; MT.sil = null; ciz(); window.scrollTo(0, 0); }
  else if (d.mtyenile) { b.classList.add('don'); mtYukle(true); }
  else if (d.mteski) uygAc('musteri', true);
  else if (d.mtfiltre) { MT.filtre = MT.filtre === d.mtfiltre && d.mtfiltre !== 'tum' ? 'tum' : d.mtfiltre; if (MT.seg !== 'liste' && MT.seg !== 'benim') MT.seg = mtAdmin() ? 'benim' : 'liste'; ciz(); }
  else if (d.mtbrs !== undefined) { MT.br.sicak = d.mtbrs; MT.br.hepsi = false; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); $('#mtListeKap').innerHTML = mtBrListeIc(); }
  else if (d.mtbrdan !== undefined) { MT.br.dan = MT.br.dan === d.mtbrdan ? '' : d.mtbrdan; MT.br.hepsi = false; ciz(); const l = $('#mtListeKap'); if (l) l.closest('.kart').scrollIntoView({ behavior: 'smooth' }); }
  else if (d.mtbrhepsi) { MT.br.hepsi = true; $('#mtListeKap').innerHTML = mtBrListeIc(); }
  else if (d.mtskf !== undefined) { MT.sk.f = MT.sk.f === d.mtskf ? '' : d.mtskf; ciz(); }
  else if (d.mtskdan !== undefined) { MT.sk.dan = MT.sk.dan === d.mtskdan ? '' : d.mtskdan; ciz(); }
  else if (d.mtdurumid) mtDurumYaz(d.mtdurumid, d.mtdurumv);
  else if (d.mtdurum && MT.acik) mtDurumYaz(MT.acik, d.mtdurum);
  else if (d.mtsil) { MT.sil = MT.acik; ciz(); }
  else if (d.mtsilvaz) { MT.sil = null; ciz(); }
  else if (d.mtsilet && MT.acik) {
    const id = MT.acik; b.disabled = true; b.textContent = 'Siliniyor…';
    mtApi('sil', { id }).then(r => { if (r && r.ok) { MT.yon.kayitlar = MT.yon.kayitlar.filter(x => x.id !== id); MT.acik = null; MT.sil = null; ciz(); kyToast('Kayıt silindi.'); } else { b.disabled = false; b.textContent = 'Sil'; kyToast('Silinemedi.'); } }).catch(() => { b.disabled = false; b.textContent = 'Sil'; kyToast('Bağlantı yok, silinemedi.'); });
  }
  else if (d.mtsicak !== undefined && MT.acik) {
    const k = mtBul(MT.acik); if (!k) return; const eski = [k.sicaklikElle, k.sicaklik];
    k.sicaklikElle = d.mtsicak; k.sicaklik = d.mtsicak || k.sicaklikOto; ciz();
    mtApi('sicaklik', { id: k.id, deger: d.mtsicak }).then(r => { if (!r || !r.ok) { [k.sicaklikElle, k.sicaklik] = eski; ciz(); kyToast('Sıcaklık kaydedilemedi.'); } else kyToast('Sıcaklık: ' + (d.mtsicak ? MT_SICAK[d.mtsicak][0] : 'Otomatik')); }).catch(() => { [k.sicaklikElle, k.sicaklik] = eski; ciz(); kyToast('Bağlantı yok, sıcaklık kaydedilmedi.'); });
  }
  else if (d.mtdn && MT.acik) { const k = mtBul(MT.acik); if (!k) return; MT.dn = { id: k.id, v: String(k.danismanNotu || '') }; ciz(); setTimeout(() => { const g = $('#mtDnGir'); if (g) { g.focus({ preventScroll: true }); g.setSelectionRange(g.value.length, g.value.length); } }, 30); }
  else if (d.mtdnvaz) { MT.dn = null; ciz(); }
  else if (d.mtdnkay && MT.dn) {
    const k = mtBul(MT.dn.id); if (!k) return; const g = $('#mtDnGir'), v = (g ? g.value : MT.dn.v).trim();
    if (v === String(k.danismanNotu || '').trim()) { MT.dn = null; ciz(); return; }
    MT.dn.v = v; MT.dn.kay = true; ciz();
    mtApi('dnot', { id: k.id, metin: v }).then(r => {
      if (r && r.ok) { k.danismanNotu = r.metin != null ? r.metin : v; k.danismanNotuDuz = !!r.duzenlendi; MT.dn = null; ciz(); kyToast('Danışman notu kaydedildi.'); }
      else { if (MT.dn) MT.dn.kay = false; ciz(); kyToast((r && r.hata) || 'Not kaydedilemedi, tekrar denenmesini rica ederim.'); }
    }).catch(() => { if (MT.dn) MT.dn.kay = false; ciz(); kyToast('Bağlantı hatası, not kaydedilemedi.'); });
  }
  else if (d.mttd && MT.acik) { const k = mtBul(MT.acik), t = k && (k.takipler || []).find(x => x.id === d.mttd); if (!t) return; MT.td = { tid: t.id, mid: k.id, v: String(t.detay || '') }; ciz(); setTimeout(() => { const g = $('#mtTdGir'); if (g) { g.focus({ preventScroll: true }); g.setSelectionRange(g.value.length, g.value.length); } }, 30); }
  else if (d.mttdvaz) { MT.td = null; ciz(); }
  else if (d.mttdkay && MT.td) {
    const k = mtBul(MT.td.mid), t = k && (k.takipler || []).find(x => x.id === MT.td.tid); if (!t) return;
    const g = $('#mtTdGir'), v = (g ? g.value : MT.td.v).trim();
    if (!v) { kyToast('Not boş bırakılamaz.'); return; }
    if (v === String(t.detay || '').trim()) { MT.td = null; ciz(); return; }
    MT.td.v = v; MT.td.kay = true; ciz();
    mtApi('notduz', { tid: t.id, detay: v }).then(r => {
      if (r && r.ok) { t.detay = r.detay != null ? r.detay : v; t.duzenlendi = true; MT.td = null; ciz(); kyToast('Not güncellendi.'); }
      else { if (MT.td) MT.td.kay = false; ciz(); kyToast((r && r.hata) || 'Not kaydedilemedi, tekrar denenmesini rica ederim.'); }
    }).catch(() => { if (MT.td) MT.td.kay = false; ciz(); kyToast('Bağlantı hatası, not kaydedilemedi.'); });
  }
  else if (d.mtkat !== undefined) sec(b);
  else if (d.mthat !== undefined) { sec(b); const i = $('#mtHatirlat'); if (i) i.value = d.mthat; }
  else if (d.mtsonraki) { sec(b); const t = $('#mtSonraki'); if (!t) return; let kendi = t.value.trim(); MT_SONRAKI.forEach(o => { if (kendi.indexOf(o) === 0) kendi = kendi.slice(o.length).replace(/^\s*[—-]\s*/, ''); }); t.value = d.mtsonraki === 'Diğer' ? kendi : d.mtsonraki + (kendi ? ' — ' + kendi : ''); t.focus(); }
  else if (d.mtftip) { MT.form = { ...(MT.form || {}), tip: d.mtftip, mulk: '', fiyat: '' }; mtFormYeniden(); }
  else if (d.mtfmulk) { MT.form.mulk = d.mtfmulk; MT.form.fiyat = ''; mtFormYeniden(); }
  else if (d.mtffiyat) { MT.form.fiyat = d.mtffiyat; mtFormYeniden(); }
  else if (d.mtfsicak !== undefined) { MT.form.sicak = d.mtfsicak; sec(b); }
  else if (d.mtcipd !== undefined) {
    const g = b.parentNode.dataset.mtcip, F = MT.form;
    if (g === 'emlak') { F.emlak = d.mtcipd; sec(b); }
    else { const L = F[g], i = L.indexOf(d.mtcipd); if (i > -1) L.splice(i, 1); else L.push(d.mtcipd); b.setAttribute('aria-pressed', i > -1 ? 'false' : 'true'); }
  }
  else if (d.mtesd) { MT.es.durum = d.mtesd; sec(b); const l = $('#esFiyat'); if (l) l.previousSibling.textContent = d.mtesd === 'Kiralık' ? 'Aylık kira (TL)' : 'Satış fiyatı (TL)'; }
  else if (d.mtese) { MT.es.emlak = d.mtese; sec(b); }
  else if (d.mteso) { MT.es.oda = d.mteso; sec(b); }
});
/* Form baştan çizilince yazılanlar kaybolmasın */
function mtFormYeniden() {
  const al = ['mfAd', 'mfTel', 'mfEmail', 'mfBolge', 'mfBMin', 'mfBMax', 'mfTek', 'mfM2Min', 'mfM2Max', 'mfM2Tek', 'mfNot'].map(id => [id, $('#' + id) ? $('#' + id).value : null]), yab = $('#mfYab') && $('#mfYab').checked, y = window.scrollY;
  ciz(); al.forEach(([id, v]) => { const i = $('#' + id); if (i && v != null) i.value = v; }); if ($('#mfYab')) { $('#mfYab').checked = yab; if (yab) $('#mfTel').dataset.tel = '0'; } window.scrollTo(0, y);
}
document.addEventListener('input', e => {
  const i = e.target; if (!i.closest || !i.closest('#uyg')) return;
  if (i.id === 'mtAra') { MT.ara = i.value; const l = $('#mtListeKap'); if (l) l.innerHTML = mtListeIc(); }
  else if (i.id === 'mtBrAra') { MT.br.ara = i.value; MT.br.hepsi = false; const l = $('#mtListeKap'); if (l) l.innerHTML = mtBrListeIc(); }
  else if (i.id === 'mtTdGir') { if (MT.td) MT.td.v = i.value; }
  else if (i.id === 'mtDnGir') { if (MT.dn) MT.dn.v = i.value; }
  else if (i.id === 'mfTel') mtTelBicim(i);
  else if (i.id === 'mfAd' || i.id === 'mfBolge' || i.id === 'esBolge') mtBuyuk(i);
  else if (i.id === 'mtHatirlat') { const g = $('#mtHat'); if (g) g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.mthat === i.value ? 'true' : 'false')); }
});
document.addEventListener('change', e => {
  const i = e.target; if (!i.closest || !i.closest('#uyg')) return;
  if (i.id === 'mtBrDan') { MT.br.dan = i.value; MT.br.hepsi = false; $('#mtListeKap').innerHTML = mtBrListeIc(); }
  else if (i.id === 'mtBrTip') { MT.br.tip = i.value; MT.br.hepsi = false; $('#mtListeKap').innerHTML = mtBrListeIc(); }
  else if (i.id === 'mfYab') { const t = $('#mfTel'); t.dataset.tel = i.checked ? '0' : 'parantez'; t.value = ''; t.placeholder = i.checked ? '+49 151 2345 6789' : '0 ( 5xx ) xxx xx xx'; $('#mfTelUyari').innerHTML = ''; }
});
document.addEventListener('focusout', async e => {
  const i = e.target; if (i.id !== 'mfTel' || String(i.value).replace(/\D/g, '').length < 10) return;
  try { const r = await mtApi('telvar', { tel: i.value }); const u = $('#mfTelUyari'); if (!u) return;
    u.innerHTML = r && r.kayit ? `<p class="mtuyar">Bu numara zaten kayıtlı: <b>${esc(r.kayit.danisman)}</b> · ${esc(TRT(String(r.kayit.tarih).slice(0, 10)))} · ${esc(r.kayit.tip)} (${esc(r.kayit.ad)}). Yeni kayıt açılmaz; o kayda not eklenebilir.</p>` : ''; } catch (x) {}
});
document.addEventListener('submit', async e => {
  const f = e.target; if (!['mtNotForm', 'mtYeniForm', 'mtEsForm'].includes(f.id)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const btn = f.querySelector('button[type=submit]');
  if (f.id === 'mtNotForm') {
    const msj = $('#mtMesaj'), yaz = (m, iyi) => { msj.textContent = m; msj.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); };
    const kat = (f.querySelector('#mtKat [aria-pressed=true]') || {}).dataset?.mtkat || '', detay = $('#mtDetay').value.trim(), son = $('#mtSonraki').value.trim().replace(/\s*—\s*$/, ''), hat = $('#mtHatirlat').value;
    if (!detay) { yaz('Ne olduğunu kısaca yazmanızı rica ederim.'); return; }
    if (hat && hat.length === 16 && hat < yerel(simdi()).toISOString().slice(0, 16)) { yaz('Hatırlatma zamanı geçmişte kalmış, ileri bir saat seçilmeli.'); return; }
    const k = mtBul(MT.acik); btn.disabled = true; btn.textContent = 'Kaydediliyor…';
    try {
      const r = await kyDene('mt', 'not', { id: MT.acik, kategori: kat || 'Diğer', detay, sonraki: son, hatirlat: hat }, 'Not: ' + ((k && k.ad) || 'Müşteri'));
      if (!r || !r.ok) { yaz((r && r.hata) || 'Kaydedilemedi.'); btn.disabled = false; btn.textContent = 'Notu kaydet'; return; }
      const zaman = mtSimdiYaz(), hy = hat ? hat.replace('T', ' ') : '';
      if (k) { k.takipler = [{ kategori: kat, detay, sonrakiAdim: son, tarih: zaman, hatirlat: hy, yazan: mtAdmin() ? 'Umut Tokkuş' : k.danisman }, ...(k.takipler || [])]; k.sonTemas = zaman; k.takipSayisi = (k.takipSayisi || 0) + 1; if (hy) k.takip = hy.slice(0, 10); if (k.durum === 'Yeni') k.durum = 'Takipte'; k.sicaklikOto = 'sicak'; if (!k.sicaklikElle) k.sicaklik = 'sicak'; }
      try { if (!mtAdmin()) localStorage.setItem(KV, JSON.stringify({ id: CO().id, t: Date.now(), v: K.liste })); } catch (x) {}
      if (!mtAdmin() && r.id) S.kayitlar.push({ id: r.id, k: CO().id, t: 'musteri', ts: simdi() });   // kota halkası anında dolsun
      ciz();
      kyToast(r.kuyruk ? 'İnternet yok: not telefonda saklandı, bağlantı gelince gönderilecek.' : r.puan ? `Not kaydedildi, +${r.puan} puan.` : (r.puanNeden || (hy ? 'Not kaydedildi · ' + mtHatirYaz(hy) + ' hatırlatılacak' : 'Not kaydedildi.')));
    } catch (x) { yaz('Bağlantı hatası, tekrar denenmesini rica ederim.'); btn.disabled = false; btn.textContent = 'Notu kaydet'; }
  } else if (f.id === 'mtYeniForm') {
    const F = MT.form, g = id => ($('#' + id) ? $('#' + id).value.trim() : ''), say = id => g(id).replace(/\D/g, ''), msj = $('#mfHata');
    const ms = F.tip === 'Mülk sahibi', eksik = [], hata = [];
    if (!F.tip) eksik.push('müşteri tipi'); if (!g('mfAd')) eksik.push('ad soyad'); if (!g('mfTel')) eksik.push('telefon');
    if (g('mfTel')) { const h = mtTelHata(g('mfTel'), $('#mfYab').checked, g('mfAd')); if (h) hata.push(h); }
    if (g('mfEmail') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(g('mfEmail'))) hata.push('E-posta geçerli değil; bilinmiyorsa boş kalabilir.');
    else if (g('mfEmail') && typeof kfMailHata === 'function') { const em = kfMailHata(g('mfEmail')); if (em) hata.push('E-posta: ' + em + '; bilinmiyorsa boş kalabilir.'); }
    if (!F.emlak) eksik.push('emlak tipi'); if (!g('mfBolge')) eksik.push(ms ? 'adres' : 'bölge');
    let bMin = '', bMax = '', m2Min = '', m2Max = '';
    if (ms) { if (!F.mulk) eksik.push('satmak/kiralamak'); if (!F.fiyat) eksik.push('fiyat beklentisi var/yok'); if (F.fiyat === 'Var') { if (!say('mfTek')) eksik.push('fiyat tutarı'); else bMin = bMax = say('mfTek'); } if (!say('mfM2Tek')) eksik.push('m²'); else m2Min = m2Max = say('mfM2Tek'); }
    else if (F.tip) { bMin = say('mfBMin'); bMax = say('mfBMax'); if (!bMin && !bMax) eksik.push('bütçe'); m2Min = say('mfM2Min'); m2Max = say('mfM2Max'); if (!m2Min && !m2Max) eksik.push('m²'); }
    if (!F.oda.length) eksik.push('oda sayısı'); if (!F.ilet.length) eksik.push('iletişim tercihi');
    if (eksik.length || hata.length) { msj.innerHTML = (eksik.length ? 'Eksik: ' + esc(eksik.join(', ')) : '') + (eksik.length && hata.length ? '<br>' : '') + hata.map(esc).join('<br>'); msj.className = 'mesaj hata'; return; }
    const danismanNotu = g('mfNot').slice(0, 2000), notlar = ms ? '[' + F.mulk + (F.fiyat === 'Yok' ? ' • Fiyat beklentisi: Yok' : '') + ']' : '';
    btn.disabled = true; btn.textContent = 'Kaydediliyor…'; msj.textContent = '';
    try {
      const r = await kyDene('mt', 'yeni', { tip: F.tip, ad: g('mfAd'), tel: g('mfTel'), email: g('mfEmail'), emlak: F.emlak, bolge: g('mfBolge'), butceMin: bMin, butceMax: bMax, m2Min, m2Max, odalar: F.oda, iletisim: F.ilet, notlar, danismanNotu, sicaklik: F.sicak }, 'Yeni müşteri: ' + g('mfAd'));
      if (!r || !r.ok) { msj.textContent = (r && r.hata) || 'Kayıt eklenemedi.'; msj.className = 'mesaj hata'; btn.disabled = false; btn.textContent = 'Müşteriyi kaydet'; return; }
      MT.form = null; MT.seg = mtAdmin() ? 'benim' : 'liste';
      if (!mtAdmin() && r.id) S.kayitlar.push({ id: r.id, k: CO().id, t: 'musteri', ts: simdi() });
      kyToast(r.kuyruk ? 'İnternet yok: kayıt telefonda saklandı, bağlantı gelince gönderilecek.' : 'Müşteri kaydedildi' + (r.puan ? `, +${r.puan} puan.` : '.') + (r.puanNeden ? ' ' + r.puanNeden : ''));
      if (!r.kuyruk) { await mtYukle(true); if (r.id && mtBul(r.id)) MT.acik = r.id; }
      ciz(); window.scrollTo(0, 0);
    } catch (x) { msj.textContent = 'Bağlantı hatası, tekrar denenmesini rica ederim.'; msj.className = 'mesaj hata'; btn.disabled = false; btn.textContent = 'Müşteriyi kaydet'; }
  } else {
    const E = MT.es, g = id => ($('#' + id) ? $('#' + id).value.trim() : ''), eksik = [];
    if (!E.durum) eksik.push('satılık/kiralık'); if (!E.emlak) eksik.push('emlak tipi'); if (!g('esBolge')) eksik.push('bölge'); if (!g('esM2')) eksik.push('m²'); if (!g('esFiyat')) eksik.push('fiyat'); if (!E.oda) eksik.push('oda sayısı');
    if (eksik.length) { const h = $('#esHata'); h.textContent = 'Eksik: ' + eksik.join(', '); h.className = 'mesaj hata'; return; }
    const p = { durum: E.durum, emlak: E.emlak, bolge: g('esBolge'), m2: g('esM2').replace(/\D/g, ''), fiyat: g('esFiyat').replace(/\D/g, ''), oda: E.oda };
    btn.disabled = true; btn.textContent = 'Aranıyor…'; E.hata = '';
    try { const r = await mtApi('esles', { portfoy: p }); if (r && r.ok) E.sonuc = r; else E.hata = (r && r.hata) || 'Sorgu başarısız.'; } catch (x) { E.hata = 'Bağlantı hatası.'; }
    btn.disabled = false; btn.textContent = 'Tekrar eşleştir';
    const s = $('#mtEsSonuc'); if (s) { s.innerHTML = mtEsSonuc(); if (innerWidth < 1100) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    const h = $('#esHata'); if (h) { h.textContent = E.hata; h.className = 'mesaj hata'; }
  }
}, true);
