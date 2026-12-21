/* Doğuş Cep · Eğitimlerim (Umut 17.12.2026: "eğitimlerim bölümü getirelim. atanan yeni eğitim, izleme sayacı, tamamladı puan
   hak etti. eğitim puanını da koyalım gene." Plan ve 4 puan Umut onayıyla 17.12).
   Danışman: Uygulamalar › Eğitimlerim (sekme 'egitim'): atanan eğitimler, video Cep içinde açılan izleme penceresinde (#egOynat,
   #uyg dışında: ekran yeniden çizilince video kesilmez). Sayaç:
   - YouTube: oynatıcı konumu saniyede bir okunur; yalnız video oynarken ve sayfa öndeyken, konum doğal ilerlediyse (ileri sarma
     değil) o aralık izlenmiş sayılır. Aynı kısmı yeniden izlemek iki kez sayılmaz.
   - Diğer bağlantı (Drive, Doğuş Akademi…): pencere açık ve sayfa öndeyken düz süre sayar.
   İzlenen aralıklar 15 sn'de bir sunucuya gider (danisman-takip CepEgitim.js, action cepEgitim islem 'nabiz'); sunucu gerçek
   saatle karşılaştırır. %90 izlenince "Tamamladım" açılır → islem 'tamamla' → Aktiviteler 'egitim' (+4 puan, eğitim başına bir kez).
   Yönetici: Uygulamalar › Yönetim › Eğitimler (sekme 'egyon', yalnız Umut ve Makbule): eğitim ata, kim tamamladı / izliyor / bekliyor. */
const EG = { liste: null, t: 0, yuk: false, hata: '', kim: '', acik: '', yon: null, yonT: 0, yonYuk: false, yonHata: '', kime: ['hepsi'], gonder: false, sureOto: 0, kaldirSor: '', esik: 0.9, puan: 4 };
const EG_YON_ID = ['umut', 'makbule'];
const egYetkili = () => !!(CO() && CO().isAdmin && EG_YON_ID.includes(CO().id));
const egBugun = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
const egGun = s => { if (!s) return ''; const d = new Date(String(s).length === 10 ? s + 'T12:00:00Z' : s); return isNaN(d) ? '' : d.getUTCDate() + ' ' + AYLAR[d.getUTCMonth()]; };
const egSure = sn => { sn = Math.max(0, Math.round(sn || 0)); const d = Math.floor(sn / 60), s = sn % 60; return d >= 60 ? Math.floor(d / 60) + ' sa ' + (d % 60) + ' dk' : d + ' dk' + (s && d < 10 ? ' ' + s + ' sn' : ''); };
const egSaat = sn => { sn = Math.max(0, Math.floor(sn || 0)); const p = n => String(n).padStart(2, '0'); return (sn >= 3600 ? Math.floor(sn / 3600) + ':' : '') + p(Math.floor(sn % 3600 / 60)) + ':' + p(sn % 60); };
const egYuzde = e => e.sure ? Math.min(100, Math.floor(e.izlenen / e.sure * 100)) : 0;
const egDurum = e => e.tamam ? 'tamam' : (e.sonGun && e.sonGun < egBugun()) ? 'gecti' : e.izlenen > 0 ? 'devam' : 'yeni';
const EG_ETIKET = { yeni: ['mavi', 'Yeni'], devam: ['turuncu', 'Devam ediyor'], gecti: ['kirmizi', 'Süresi geçti'], tamam: ['yesil', 'Tamamlandı'] };
const egPill = d => `<span class="pill ${EG_ETIKET[d][0]}">${EG_ETIKET[d][1]}</span>`;
/* Not: yonetim.js'te global 'const YT' var (yönetici tablosu); YouTube API'si bu yüzden her yerde window.YT ile çağrılır. */
const EG_IK = '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v5"/>';

/* ── veri ── */
async function egYukle(zorla) {
  const kim = (CO() && CO().isAdmin && S.goz) || '';
  if (EG.yuk || !CO()) return;
  if (CO().isAdmin && !kim) return;
  if (!zorla && EG.liste && EG.kim === kim && Date.now() - EG.t < 60000) return;
  EG.yuk = true;
  try {
    const r = await pfApi('cepEgitim', { islem: 'liste', kim });
    if (r && r.success) { EG.liste = r.liste || []; EG.kim = kim; EG.t = Date.now(); EG.hata = ''; if (r.esik) EG.esik = r.esik; if (r.puan) EG.puan = r.puan; }
    else EG.hata = (r && r.error) || 'Eğitimler alınamadı.';
  } catch (e) { EG.hata = 'Bağlantı hatası, yenileyin.'; EG.t = Date.now(); }
  EG.yuk = false;
  if (S.sekme === 'egitim' || S.sekme === 'uyg') ciz();
}
/* Uygulamalar'daki "Eğitimlerim" kartı için bekleyen sayısı */
function egBekleyen() {
  if (!CO() || CO().isAdmin) return 0;
  if (!EG.liste && !EG.yuk && !EG.hata) setTimeout(egYukle, 0);
  return (EG.liste || []).filter(e => !e.tamam).length;
}

/* ── Danışman: Eğitimlerim ── */
function vEgitim() {
  const geri = `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>`;
  if (CO() && CO().isAdmin && !S.goz) return geri + `<section class="kart"><p class="not">Eğitimlerim danışman ekranıdır. Eğitim atamak için Uygulamalar › Yönetim › Eğitimler.</p><button class="ana" data-ac="egitimyon">Eğitimler'i aç</button></section>`;
  const kim = (CO().isAdmin && S.goz) || '';
  if ((!EG.liste || EG.kim !== kim) && !EG.yuk) setTimeout(() => egYukle(true), 0);
  const L = EG.kim === kim ? (EG.liste || []) : [];
  const bek = L.filter(e => !e.tamam), bit = L.filter(e => e.tamam);
  const ay = egBugun().slice(0, 7), buAy = bit.filter(e => String(e.tamam).slice(0, 7) === ay).length;
  const puan = bit.reduce((t, e) => t + (e.puan || EG.puan), 0), yeni = bek.filter(e => egDurum(e) === 'yeni').length;
  const baslik = !EG.liste ? 'Eğitimler yükleniyor' : yeni ? `${yeni} yeni eğitim sizi bekliyor` : bek.length ? `${bek.length} eğitim devam ediyor` : L.length ? 'Tüm eğitimler tamam' : 'Henüz atanmış eğitim yok';
  const hero = `<section class="kart mthero bvip eghero">
    <div class="mthbas"><div><small>Doğuş Akademi · ${esc(AYLAR[+ay.slice(5) - 1])} ${ay.slice(0, 4)}</small><h1>Eğitimlerim</h1><p class="mtnob">${esc(baslik)}</p></div>
    <button class="mtyen${EG.yuk ? ' don' : ''}" data-egyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${EG.liste ? `<div class="mthsay egsay"><div><b>${bek.length}</b><span>Bekleyen</span></div><div><b>${buAy}</b><span>Bu ay tamamlanan</span></div><div><b>${puan}</b><span>Eğitim puanı</span></div></div>` : '<div class="mthsay iskelet"><i></i><i></i></div>'}
    <p class="egkural">Süre yalnız video oynarken ve ekran açıkken sayılır; ileri sarılan kısım sayılmaz. %${Math.round(EG.esik * 100)} izlenince tamamlanır, her eğitim bir kez <b>+${EG.puan} puan</b> getirir ve Üretim'e eklenir.</p>
    ${EG.hata ? `<p class="mthata">${esc(EG.hata)}</p>` : ''}</section>`;
  const satir = e => { const d = egDurum(e), y = egYuzde(e);
    return `<button class="egsat" data-egac="${esc(e.id)}"><div class="sb"><b>${esc(e.baslik)}</b>${egPill(d)}</div>
      <small>${e.tur === 'youtube' ? 'Video' : 'Bağlantı'} · ${egSure(e.sure)}${e.sonGun ? ' · son gün ' + esc(egGun(e.sonGun)) : ''}</small>
      ${e.aciklama ? `<small class="egacik">${esc(e.aciklama)}</small>` : ''}
      <div class="bar egbar"><i style="width:${y}%"></i></div><small>${e.izlenen ? egSure(e.izlenen) + ' izlendi · %' + y : 'Henüz başlanmadı'}</small>
      <span class="ana egbtn">${S.goz ? 'Önizleme: danışman kendi hesabıyla izler' : e.izlenen ? 'Devam et' : 'İzlemeye başla'}</span></button>`; };
  const bekK = !EG.liste ? '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>'
    : `<section class="kart"><div class="sb"><h2>Atanan eğitimler</h2><b class="num">${bek.length}</b></div>${bek.length ? bek.map(satir).join('') : `<p class="not">${L.length ? 'Bekleyen eğitim yok. Yeni eğitim atanınca burada görünür.' : 'Ofis bir eğitim atadığında burada görünür.'}</p>`}</section>`;
  const bitK = bit.length ? `<section class="kart"><div class="sb"><h2>Tamamlananlar</h2><b class="num">${bit.length}</b></div>${bit.map(e => `<div class="egbit"><div class="sb"><b>${esc(e.baslik)}</b><span class="egpuan">+${e.puan || EG.puan} puan</span></div><small>Tamamlandı ${esc(egGun(e.tamam))} · ${egSure(e.izlenen)} izlendi</small></div>`).join('')}</section>` : '';
  return geri + hero + bekK + bitK;
}

/* ── İzleme penceresi (#egOynat, #uyg dışında) ── */
const OY = { e: null, yt: null, son: null, bekleyen: [], yerel: [], timer: null, nabizT: null, gonderiyor: false, sayac: 0 };
function oyBirlestir(L) { const s = L.slice().sort((a, b) => a[0] - b[0]), o = []; s.forEach(a => { const z = o[o.length - 1]; if (z && a[0] <= z[1] + 1) z[1] = Math.max(z[1], a[1]); else o.push([a[0], a[1]]); }); return o; }
const oyToplam = L => L.reduce((t, a) => t + a[1] - a[0], 0);
function oyEkle(a, b) {
  if (b <= a) return;
  OY.bekleyen.push([a, b]);
  OY.yerel = oyBirlestir(OY.yerel.concat([[a, b]]));
}
function oyIzlenen() { return Math.min(OY.e.sure, oyToplam(OY.yerel)); }
function oyAc(id) {
  const e = (EG.liste || []).find(x => x.id === id); if (!e) return;
  if (S.goz) return;   // önizlemede izlenmez
  oyKapat(true);
  OY.e = e; OY.yerel = oyBirlestir((e.araliklar || []).map(a => [a[0], a[1]])); OY.bekleyen = []; OY.son = null; OY.sayac = e.tur === 'youtube' ? 0 : oyToplam(OY.yerel);
  let k = document.getElementById('egOynat');
  if (!k) { k = document.createElement('div'); k.id = 'egOynat'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true'); document.body.appendChild(k); }
  const drive = /drive\.google\.com\/file\/d\/([^/?#]+)/.exec(e.link);
  const govde = e.tur === 'youtube' ? '<div id="egYt"></div>' : `<iframe src="${esc(drive ? 'https://drive.google.com/file/d/' + drive[1] + '/preview' : e.link)}" allow="autoplay; fullscreen" allowfullscreen title="${esc(e.baslik)}"></iframe>`;
  k.innerHTML = `<div class="egok"><div class="egust"><button type="button" class="egkapat" data-egkapat="1" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg><span>Eğitimlerim</span></button><b>${esc(e.baslik)}</b></div>
    <div class="egvid">${govde}</div>
    <div class="egalt"><div class="egsayac"><b id="egSn">${egSaat(oyIzlenen())}</b><span>/ ${egSaat(e.sure)} izlendi · <em id="egYz">%0</em></span></div>
    <div class="bar egbar"><i id="egBar" style="width:0%"></i></div>
    <p class="egnot" id="egNot">${e.tur === 'youtube' ? 'Süre yalnız video oynarken ve bu ekran açıkken sayılır; ileri sarılan kısım sayılmaz.' : 'Bu bağlantıda süre, pencere açık ve ekran öndeyken sayılır. Videoyu bu pencerede izleyin.'}</p>
    <button type="button" class="ana egtamam" id="egTamam" data-egtamam="1" disabled>Tamamladım · %${Math.round(EG.esik * 100)}'da açılır</button>
    ${e.tur !== 'youtube' ? `<a class="eglink" href="${esc(e.link)}" target="_blank" rel="noopener">Bağlantı açılmıyorsa yeni sekmede aç ↗</a>` : ''}
    <p class="mesaj" id="egMesaj" role="status"></p></div></div>`;
  k.classList.add('acik'); document.body.classList.add('egacik');
  history.pushState({ eg: e.id }, '');
  oyGuncelle();
  oyNabiz();   // sunucuda izleme kaydını başlatır (gerçek saat ölçümü buradan başlar)
  if (e.tur === 'youtube') oyYt(e);
  OY.timer = setInterval(oyTik, 1000);
  OY.nabizT = setInterval(oyNabiz, 15000);
}
function oyYt(e) {
  const kur = () => {
    OY.yt = new window.YT.Player('egYt', { videoId: e.yt, width: '100%', height: '100%',
      playerVars: { rel: 0, modestbranding: 1, playsinline: 1, start: Math.max(0, Math.floor(e.konum && e.konum < e.sure - 5 ? e.konum : 0)) },
      events: { onReady: () => { const d = OY.yt && OY.yt.getDuration ? OY.yt.getDuration() : 0; if (d && d < OY.e.sure - 5) $('#egNot').textContent = 'Videonun süresi atanan süreden kısa görünüyor; tamamlanamazsa ofise haber verin.'; } } });
  };
  if (window.YT && window.YT.Player) return kur();
  const eski = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (eski) try { eski(); } catch (x) {} if (OY.e === e) kur(); };
  if (!document.getElementById('ytApi')) { const s = document.createElement('script'); s.id = 'ytApi'; s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); }
}
function oyTik() {
  if (!OY.e || document.visibilityState !== 'visible') { OY.son = null; return; }
  if (OY.e.tur === 'youtube') {
    const p = OY.yt; if (!p || !p.getPlayerState) return;
    if (p.getPlayerState() !== 1) { OY.son = null; return; }   // 1 = oynuyor
    const t = p.getCurrentTime();
    if (OY.son != null && t > OY.son && t - OY.son <= 2.6) oyEkle(Math.floor(OY.son), Math.ceil(t));   // doğal ilerleme (en çok 2x hız); sıçrama sayılmaz
    OY.son = t;
  } else {
    if (OY.sayac >= OY.e.sure) return;
    oyEkle(OY.sayac, OY.sayac + 1); OY.sayac += 1;
  }
  oyGuncelle();
}
function oyGuncelle() {
  if (!OY.e) return;
  const iz = oyIzlenen(), y = OY.e.sure ? Math.min(100, Math.floor(iz / OY.e.sure * 100)) : 0, ok = iz >= OY.e.sure * EG.esik;
  const sn = $('#egSn'), yz = $('#egYz'), br = $('#egBar'), bt = $('#egTamam');
  if (sn) sn.textContent = egSaat(iz); if (yz) yz.textContent = '%' + y; if (br) br.style.width = y + '%';
  if (bt && !OY.gonderiyor) { bt.disabled = !ok; bt.textContent = ok ? `Tamamladım · +${OY.e.puan || EG.puan} puan` : `Tamamladım · %${Math.round(EG.esik * 100)}'da açılır`; }
}
async function oyNabiz(tamamla) {
  if (!OY.e) return null;
  const e = OY.e, giden = OY.bekleyen.splice(0);
  try {
    const r = await pfApi('cepEgitim', { islem: tamamla ? 'tamamla' : 'nabiz', id: e.id, araliklar: oyBirlestir(giden) });
    if (r && r.success && typeof r.izlenen === 'number') { e.izlenen = r.izlenen; }
    if (r && r.reddedildi && OY.e === e) { OY.yerel = oyBirlestir((e.araliklar || [])); OY.bekleyen = []; }   // sunucu kabul etmedi: yerel sayaç sunucuya döner
    else if (r && r.success && OY.e === e) e.araliklar = oyBirlestir((e.araliklar || []).concat(giden));
    return r;
  } catch (x) { OY.bekleyen = giden.concat(OY.bekleyen); return null; }   // internet yoksa sonraki nabızda tekrar gider
}
async function oyTamamla() {
  if (!OY.e || OY.gonderiyor) return;
  const e = OY.e, bt = $('#egTamam'), m = $('#egMesaj');
  OY.gonderiyor = true; if (bt) { bt.disabled = true; bt.textContent = 'Kaydediliyor…'; }
  const r = await oyNabiz(true);
  OY.gonderiyor = false;
  if (!r) { if (m) { m.textContent = 'Bağlantı hatası, tekrar deneyin.'; m.className = 'mesaj hata'; } oyGuncelle(); return; }
  if (!r.success) { if (m) { m.textContent = r.error || 'Tamamlanamadı.'; m.className = 'mesaj hata'; } oyGuncelle(); return; }
  e.tamam = r.tamam;
  if (r.aktivite && !r.zaten) S.kayitlar.push({ id: r.aktivite, k: CO().id, t: 'egitim', o: 'egitim', ts: new Date().toISOString(), mulk: e.baslik.slice(0, 60) });
  if (m) { m.textContent = r.zaten ? 'Bu eğitim zaten tamamlanmış.' : `Tebrikler, eğitim tamamlandı. +${r.puan || EG.puan} puan Üretim'e eklendi.`; m.className = 'mesaj iyi'; }
  if (bt) { bt.textContent = 'Tamamlandı'; bt.disabled = true; }
  clearInterval(OY.timer); clearInterval(OY.nabizT); OY.timer = OY.nabizT = null;
  ciz();
}
function oyKapat(sessiz) {
  if (!OY.e) return;
  if (OY.bekleyen.length) oyNabiz();
  clearInterval(OY.timer); clearInterval(OY.nabizT); OY.timer = OY.nabizT = null;
  try { OY.yt && OY.yt.destroy && OY.yt.destroy(); } catch (x) {}
  OY.yt = null; OY.e = null; OY.son = null;
  const k = document.getElementById('egOynat'); if (k) { k.classList.remove('acik'); k.innerHTML = ''; }
  document.body.classList.remove('egacik');
  if (!sessiz) { if (history.state && history.state.eg) history.back(); ciz(); }
}
window.addEventListener('popstate', () => { if (OY.e) { oyKapat(true); ciz(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && OY.e && OY.bekleyen.length) oyNabiz(); });

/* ── Yönetici: Eğitimler (yalnız Umut ve Makbule) ── */
async function egYonYukle(zorla) {
  if (!egYetkili() || S.goz || EG.yonYuk) return;
  if (!zorla && EG.yon && Date.now() - EG.yonT < 60000) return;
  EG.yonYuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepEgitim', { islem: 'liste' }); if (r && r.success) { EG.yon = r; EG.yonT = Date.now(); EG.yonHata = ''; } else EG.yonHata = (r && r.error) || 'Liste alınamadı.'; }
  catch (e) { EG.yonHata = 'Bağlantı hatası, yenileyin.'; EG.yonT = Date.now(); }
  EG.yonYuk = false; if (S.sekme === 'egyon') ciz();
}
function egHatirlat(e, k) {
  const ad = (KISI[k] || '').split(' ')[0];
  return 'https://wa.me/?text=' + encodeURIComponent(`${ad ? ad + ' merhaba, ' : 'Merhaba, '}Doğuş Cep › Uygulamalar › Eğitimlerim'de "${e.baslik}" eğitimi sizi bekliyor${e.sonGun ? ' (son gün ' + egGun(e.sonGun) + ')' : ''}. Tamamlayınca ${e.puan || EG.puan} puan Üretim'e eklenir.`);
}
function vEgitimYon() {
  const geri = `<div class="kgeri"><button class="link" data-git="uyg">‹ Yönetim</button></div>`;
  if (!egYetkili() || S.goz) return geri + `<header class="ust"><div><h1>Eğitimler</h1></div></header><section class="kart"><p class="not">Bu ekran yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!EG.yon && !EG.yonYuk && !EG.yonHata) setTimeout(egYonYukle, 0);
  const V = EG.yon || { liste: [], danismanlar: {} }, D = V.danismanlar || {}, ids = Object.keys(D);
  let tam = 0, bek = 0;
  V.liste.forEach(e => Object.values(e.durumlar || {}).forEach(d => { if (d.tamam) tam++; else bek++; }));
  const hero = `<section class="kart mthero bvip eghero">
    <div class="mthbas"><div><small>Doğuş Akademi · RE/MAX Doğuş</small><h1>Eğitimler</h1><p class="mtnob">Eğitim atayın; kim tamamladı, kim izliyor, kim bekliyor tek ekranda</p></div>
    <button class="mtyen${EG.yonYuk ? ' don' : ''}" data-egyyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${EG.yon ? `<div class="mthsay egsay"><div><b>${V.liste.length}</b><span>Aktif eğitim</span></div><div><b>${tam}</b><span>Tamamlanan</span></div><div><b>${bek}</b><span>Bekleyen</span></div></div>` : '<div class="mthsay iskelet"><i></i><i></i></div>'}
    <p class="egkural">Danışman videoyu Cep içinde izler; süre yalnız video oynarken sayılır, ileri sarma sayılmaz. %${Math.round(EG.esik * 100)} izleyen "Tamamladım" ile <b>+${V.puan || EG.puan} puan</b> alır (eğitim başına bir kez, Üretim'e eklenir).</p>
    ${EG.yonHata ? `<p class="mthata">${esc(EG.yonHata)}</p>` : ''}</section>`;
  const herkes = EG.kime.includes('hepsi');
  const form = `<form class="kart egform" id="egForm" novalidate><h2>Yeni eğitim ata</h2>
    <label class="ettel"><span>Başlık</span><input id="egBaslik" maxlength="90" placeholder="Örn. İtiraz karşılama: fiyat yüksek" required></label>
    <label class="ettel"><span>Video bağlantısı (YouTube, Drive ya da Doğuş Akademi)</span><input id="egLink" type="url" inputmode="url" placeholder="https://youtu.be/…" required></label>
    <div class="egiki"><label class="ettel"><span>Süre (dakika)</span><input id="egSure" type="number" min="1" max="240" step="1" placeholder="YouTube'da kendiliğinden" required></label>
    <label class="ettel"><span>Son gün (isteğe bağlı)</span><input id="egSon" type="date" min="${egBugun()}"></label></div>
    <label class="ettel"><span>Kısa açıklama (isteğe bağlı)</span><input id="egAcik" maxlength="400" placeholder="Neden izlenmeli, neye dikkat edilmeli"></label>
    <div class="ettel"><span>Kime</span><div class="kycip" role="group" aria-label="Kime"><button type="button" role="checkbox" aria-checked="${herkes}" data-egkime="hepsi">Herkes <em>${ids.length}</em></button>${ids.map(k => `<button type="button" role="checkbox" aria-checked="${!herkes && EG.kime.includes(k)}" data-egkime="${esc(k)}">${esc(KISA(k))}</button>`).join('')}</div></div>
    <div class="egata"><span class="egsabit">Puan <b>+${V.puan || EG.puan}</b> · tamamlayınca, bir kez</span><button type="submit" class="ana">Eğitimi ata</button></div>
    <p class="mesaj" id="egFMesaj" role="status"></p></form>`;
  const kart = e => {
    const ks = Object.keys(e.durumlar || {}), dd = k => e.durumlar[k];
    const nT = ks.filter(k => dd(k).tamam).length, nI = ks.filter(k => !dd(k).tamam && dd(k).izlenen > 0).length, nB = ks.length - nT - nI;
    const gecti = e.sonGun && e.sonGun < egBugun();
    ks.sort((a, b) => (dd(b).tamam ? 2 : dd(b).izlenen ? 1 : 0) - (dd(a).tamam ? 2 : dd(a).izlenen ? 1 : 0) || String(KISI[a]).localeCompare(String(KISI[b]), 'tr'));
    const sat = k => { const d = dd(k), y = e.sure ? Math.min(100, Math.floor(d.izlenen / e.sure * 100)) : 0;
      const dur = d.tamam ? 'tamam' : d.izlenen > 0 ? (gecti ? 'gecti' : 'devam') : (gecti ? 'gecti' : 'yeni');
      const ad = { tamam: 'Tamamladı', devam: 'İzliyor', yeni: 'Bekliyor', gecti: d.izlenen ? 'Gecikti · izliyor' : 'Gecikti' }[dur];
      return `<div class="egysat"><div class="egykim">${FOTO(k)}<b>${esc(KISA(k))}</b></div><span class="pill ${EG_ETIKET[dur][0]}">${ad}</span>
        <div class="egyiz">${d.tamam ? `<small>${esc(egGun(d.tamam))}</small>` : `<div class="bar egbar"><i style="width:${y}%"></i></div><small>${d.izlenen ? '%' + y + ' · ' + egSure(d.izlenen) : 'Başlamadı'}</small>`}</div>
        <div class="egyis">${d.tamam ? `<span class="egpuan">+${e.puan || EG.puan}</span>` : `<a class="egwa" href="${egHatirlat(e, k)}" target="_blank" rel="noopener">Hatırlat</a>`}</div></div>`; };
    return `<section class="kart egykart"><div class="sb"><div><h2>${esc(e.baslik)}</h2><small class="egyalt">${e.tur === 'youtube' ? 'YouTube' : 'Bağlantı'} · ${egSure(e.sure)} · ${e.kime === 'hepsi' ? 'herkese' : ks.length + ' kişiye'} · ${esc(egGun(e.olusturma))} atandı${e.sonGun ? ' · son gün ' + esc(egGun(e.sonGun)) : ''}</small></div><a class="eglinkk" href="${esc(e.link)}" target="_blank" rel="noopener" aria-label="Videoyu aç">↗</a></div>
      <div class="egysay"><div class="t"><b>${nT}</b><span>Tamamladı</span></div><div class="i"><b>${nI}</b><span>İzliyor</span></div><div class="b"><b>${nB}</b><span>Bekliyor</span></div></div>
      <div class="egyliste">${ks.map(sat).join('')}</div>
      <div class="egykaldir">${EG.kaldirSor === e.id ? `<span>Eğitim listeden kalkar, kazanılan puanlar yerinde kalır.</span><button type="button" class="link" data-egkaldir="${esc(e.id)}" data-onay="1">Evet, kaldır</button><button type="button" class="link" data-egkaldir="">Vazgeç</button>` : `<button type="button" class="link" data-egkaldir="${esc(e.id)}">Eğitimi kaldır</button>`}</div></section>`;
  };
  const liste = !EG.yon ? '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>'
    : V.liste.length ? V.liste.map(kart).join('') : '<section class="kart"><p class="not">Henüz atanmış eğitim yok. Yukarıdaki formdan ilk eğitimi atayabilirsiniz.</p></section>';
  return geri + hero + form + liste;
}
/* YouTube bağlantısı yapıştırılınca süre kendiliğinden okunur (gizli oynatıcı) */
function egYtId(u) { const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(String(u || '')); return m ? m[1] : ''; }
let egSureOy = null;
function egSureOku(id) {
  const yaz = d => { const i = $('#egSure'); if (i && d) { i.value = Math.max(1, Math.round(d / 60)); EG.sureOto = Math.round(d); } };
  const kur = () => {
    let k = document.getElementById('egSureGizli'); if (!k) { k = document.createElement('div'); k.id = 'egSureGizli'; k.style.cssText = 'position:fixed;left:-9999px;width:200px;height:120px'; document.body.appendChild(k); }
    k.innerHTML = '<div id="egSureOy"></div>';
    try { egSureOy && egSureOy.destroy(); } catch (x) {}
    egSureOy = new window.YT.Player('egSureOy', { videoId: id, playerVars: { mute: 1 }, events: { onReady: ev => { const d = ev.target.getDuration(); if (d) yaz(d); else { ev.target.mute(); ev.target.playVideo(); setTimeout(() => { yaz(ev.target.getDuration()); ev.target.stopVideo(); }, 1500); } } } });
  };
  if (window.YT && window.YT.Player) return kur();
  const eski = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (eski) try { eski(); } catch (x) {} kur(); };
  if (!document.getElementById('ytApi')) { const s = document.createElement('script'); s.id = 'ytApi'; s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); }
}
document.addEventListener('input', e => {
  if (e.target.id === 'egLink') { const id = egYtId(e.target.value); EG.sureOto = 0; if (id) egSureOku(id); }
  if (e.target.id === 'egSure') EG.sureOto = 0;
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'egForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const yaz = (t, iyi) => { const m = $('#egFMesaj'); if (m) { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  if (EG.gonder) return;
  const baslik = $('#egBaslik').value.trim(), link = $('#egLink').value.trim(), dk = +$('#egSure').value;
  if (baslik.length < 3) return yaz('Eğitimin başlığını yazın.');
  if (!/^https:\/\/\S+$/i.test(link)) return yaz('Video bağlantısı https:// ile başlamalı.');
  if (!(dk >= 1 && dk <= 240)) return yaz('Videonun süresini dakika olarak yazın.');
  const kime = EG.kime.includes('hepsi') ? 'hepsi' : EG.kime;
  if (kime !== 'hepsi' && !kime.length) return yaz('Eğitimin kime atanacağını seçin.');
  const sure = EG.sureOto && Math.abs(EG.sureOto / 60 - dk) < 1 ? EG.sureOto : Math.round(dk * 60);
  EG.gonder = true; const b = e.target.querySelector('button[type=submit]'); b.disabled = true; yaz('Atanıyor…', 1);
  try {
    const r = await pfApi('cepEgitim', { islem: 'ekle', baslik, link, sure, sonGun: $('#egSon').value, aciklama: $('#egAcik').value.trim(), kime });
    if (!r || !r.success) { yaz((r && r.error) || 'Atanamadı.'); return; }
    EG.kime = ['hepsi']; EG.sureOto = 0; e.target.reset();
    await egYonYukle(true); yaz('Eğitim atandı. Danışmanlar Uygulamalar › Eğitimlerim\'de görür.', 1);
  } catch (x) { yaz('Bağlantı hatası, tekrar deneyin.'); }
  finally { EG.gonder = false; const b2 = $('#egForm button[type=submit]'); if (b2) b2.disabled = false; }
}, true);
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-egac],[data-egkapat],[data-egtamam],[data-egyenile],[data-egyyenile],[data-egkime],[data-egkaldir]'); if (!b) return;
  const d = b.dataset;
  if (d.egac) { e.preventDefault(); oyAc(d.egac); return; }
  if (d.egkapat) { oyKapat(); return; }
  if (d.egtamam) { oyTamamla(); return; }
  if (d.egyenile) { egYukle(true); ciz(); return; }
  if (d.egyyenile) { egYonYukle(true); return; }
  if (d.egkime !== undefined) {
    const k = d.egkime;
    if (k === 'hepsi') EG.kime = ['hepsi'];
    else { const L = EG.kime.filter(x => x !== 'hepsi'); EG.kime = L.includes(k) ? L.filter(x => x !== k) : L.concat(k); if (!EG.kime.length) EG.kime = ['hepsi']; }
    b.parentNode.querySelectorAll('[data-egkime]').forEach(x => x.setAttribute('aria-checked', x.dataset.egkime === 'hepsi' ? EG.kime.includes('hepsi') : (!EG.kime.includes('hepsi') && EG.kime.includes(x.dataset.egkime))));
    return;
  }
  if (d.egkaldir !== undefined) {
    if (!d.onay) { EG.kaldirSor = d.egkaldir; ciz(); return; }
    b.disabled = true;
    try { const r = await pfApi('cepEgitim', { islem: 'kaldir', id: d.egkaldir }); if (r && r.success) { EG.kaldirSor = ''; await egYonYukle(true); } } catch (x) {}
    return;
  }
});
