/* Doğuş Cep · Müşteri ver (Umut 16.12: "danışmana WhatsApp'tan ya da sözlü gönderiyorum, artık sistemden yaparım.
   Bu iş için bir alan kur bana, oradan yaparım.")
   Yalnız Umut ve Makbule (Uygulamalar › Yönetim › Müşteri ver, sekme 'mver').
   Yeni müşteri: ad, telefon, tip, nereden geldi, ne istiyor, danışman → Müşteri Takip'e açılır, danışmana bildirim + WhatsApp.
   Bekleyenler: ofis nöbetinde gelip broker adına kalan kayıtlar, tek dokunuşla danışmana.
   Kontrol: talep filtresine takılanlar (neden etiketiyle), Havuza al / Arşivle (TalepFiltre.js, Umut 20.12).
   Verdiklerim: son 14 gün, WhatsApp/bildirim durumuyla. Verilen her müşteri "Atanan müşteri dönüşümü"ne girer.
   Sunucu: danisman-takip CepMusteriVer.js → dogus-whatsapp-service CepMusteriVer.js (action cepMusteriVer). */
const MV = { sek: 'yeni', v: null, t: 0, yuk: false, hata: '', gonder: false, tip: '', kaynak: '', dan: '', acik: '', secim: {}, sonuc: '',
  kim: 'ofis', pas: '', ortak: '', pay: '', filtre: '', hv: null, hvYuk: false };
/* Umut 17.12: "kendi portföylerimden veya alıcılarımdan danışmanlara paslıyorum, ortaklık yapıyorum; manuel girebileyim,
   danışman görsün görevi alsın, takipte kalsın ne oldu ne bitti görelim." → kim 'benim'; ofis dönüşüm oranına girmez, ayrı izlenir. */
const MV_PAS = ['Portföyüm', 'Alıcım', 'Kiracım', 'Diğer'];
const MV_ORTAK = ['Tamamen veriyorum', 'Ortaklık'];
const MV_PAY = ['%25', '%50', '%75'];
const MV_YON_ID = ['umut', 'makbule'];
const MV_TIP = ['Mülk sahibi', 'Alıcı adayı', 'Kiracı adayı', 'Diğer'];
const MV_KAYNAK = ['Telefonla aradı', 'Ofise geldi', 'WhatsApp', 'Referans', 'Diğer'];
// Cep kimliği → Müşteri Takip'teki ad (TalepYonlendir.js TY_DANISMANLAR)
const MV_DAN = [['aysegul_alpay', 'Ayşegül Alpay'], ['aysun', 'Aysun Yılmaz'], ['evsen', 'Evşen Özazman'], ['gamze', 'Gamze Yetkin'], ['gizem', 'Gizem Gök'],
  ['irem', 'İrem Tetik'], ['ismet', 'İsmet Aydın'], ['orhan', 'Orhan Özazman'], ['ozlem_varol', 'Özlem Varol']];
const mvYetkili = () => !!(CO() && CO().isAdmin && MV_YON_ID.includes(CO().id));
const mvIdAd = ad => { const a = String(ad || '').split(' ')[0].toLocaleLowerCase('tr'); const x = MV_DAN.find(([, n]) => n.split(' ')[0].toLocaleLowerCase('tr') === a); return x ? x[0] : ''; };
const mvZaman = s => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}:\d{2}))?/); return m ? `${+m[3]} ${AYLAR[+m[2] - 1]}${m[4] ? ' · ' + m[4] : ''}` : ''; };
async function mvYukle(zorla) {
  if (!mvYetkili() || S.goz || MV.yuk) return;
  if (!zorla && MV.v && Date.now() - MV.t < 60000) return;
  MV.yuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepMusteriVer', { islem: 'liste' }); if (r && r.success) { MV.v = r; MV.t = Date.now(); MV.hata = ''; } else MV.hata = (r && r.error) || 'Liste alınamadı.'; }
  catch (e) { MV.hata = 'Bağlantı hatası, yenileyin.'; }
  MV.yuk = false; if (S.sekme === 'mver') ciz();
}
/* Talep havuzu (Umut 20.12, yarı otomatik): geçen haftanın hak sahipleri (motor.js sonuc().hak, sıra İşlem → Portföy → Üretim)
   sunucuya gider; sunucu bu hafta kimin kaç talep aldığını sayar, "sıradaki"ni söyler. Broker tek dokunuşla verir.
   Ayar HAVUZ_DAGITIM: kapali | test (kimseye bir şey gitmez, yalnız kayıt) | acik. Sunucu: HavuzDagitim.js. */
function mvHak() {
  try {
    const h = sonuc(ekle(BU(), -7)).hak, ad = [];
    ['Islem', 'Portfoy', 'Uretim'].forEach(kat => (h[kat] || []).forEach(k => { const x = MV_DAN.find(([id]) => id === k); if (x && !ad.includes(x[1])) ad.push(x[1]); }));
    return ad;
  } catch (e) { return []; }
}
async function mvHavuzYukle() {
  if (!mvYetkili() || S.goz || MV.hvYuk) return;
  MV.hvYuk = true;
  try { const r = await pfApi('cepMusteriVer', { islem: 'havuzDurum', hak: JSON.stringify(mvHak()) }); MV.hv = r && r.success ? r : { kip: '?', hata: (r && r.error) || 'Havuz durumu alınamadı.' }; }
  catch (e) { MV.hv = { kip: '?', hata: 'Bağlantı hatası.' }; }
  MV.hvYuk = false; if (S.sekme === 'mver') ciz();
}
const MV_KIP = { kapali: ['Kapalı', ''], test: ['Test kipi', 'mavi'], acik: ['Açık', 'yesil'] };
function mvHavuzKart() {
  const h = MV.hv;
  if (!h) { if (!MV.hvYuk) setTimeout(mvHavuzYukle, 0); return '<section class="kart mvhavuz"><div class="iskelet"><i></i><i class="h"></i></div></section>'; }
  if (h.hata) return `<section class="kart mvhavuz"><h2>Talep havuzu</h2><p class="mthata">${esc(h.hata)}</p></section>`;
  const [kad, kcl] = MV_KIP[h.kip] || ['?', ''];
  const hak = h.hak || [], sayi = h.sayi || {};
  return `<section class="kart mvhavuz"><div class="sb"><h2>Talep havuzu · bu hafta</h2><span class="pill ${kcl}">${kad}</span></div>
    ${hak.length ? `<div class="mvhak">${hak.map(ad => `<div class="mvhk${ad === h.siradaki ? ' hsira' : ''}">${FOTO(mvIdAd(ad))}<b>${esc(ad.split(' ')[0])}</b><small>${sayi[ad] || 0} talep${ad === h.siradaki ? ' · sıradaki' : ''}</small></div>`).join('')}</div>`
      : '<p class="not">Geçen hafta havuz hakkı kazanan yok.</p>'}
    <p class="not">${h.kip === 'kapali' ? 'Dağıtım kapalı; açılması Umut Bey\'in onayıyla olur. Bekleyenleri her zamanki gibi elle verebilirsiniz.'
      : h.kip === 'test' ? 'Test kipi: "Sıradakine ver" yalnız kime gideceğini kaydeder; danışmana ve müşteriye hiçbir mesaj gitmez.'
      : 'Talep sorunlu işaretlenirse sayılmaz, hak sahibinin sırası yanmaz. Herkes bir talep alınca sıra başa döner.'}</p></section>`;
}
/* 9 danışman fotoğraflı seçim (tek dokunuş) */
function mvDanSec(sec, veri) {
  return `<div class="mvdan" role="radiogroup" aria-label="Danışman">${MV_DAN.map(([id, ad]) => `<button type="button" role="radio" aria-checked="${sec === ad}" ${veri}="${esc(ad)}">${FOTO(id)}<span>${esc(ad.split(' ')[0])}</span></button>`).join('')}</div>`;
}
function vMusteriVer() {
  if (!mvYetkili() || S.goz) return `<header class="ust"><div><h1>Müşteri ver</h1></div></header><section class="kart"><p class="not">Bu alan yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!MV.v && !MV.yuk && !MV.hata) setTimeout(mvYukle, 0);
  const B = (MV.v && MV.v.bekleyen) || [], Vr = (MV.v && MV.v.verilen) || [], KL = (MV.v && MV.v.kontrol) || [];
  const hero = `<section class="kart mthero bvip mvhero">
    <div class="mthbas"><div><small>Ofis müşterileri · RE/MAX Doğuş</small><h1>Müşteri ver</h1><p class="mtnob">Ofise gelen müşteriyi ya da kendi portföy ve alıcınızı danışmana buradan verin: kayda geçer, danışmana görev olarak düşer, ne olduğu takipte görünür.</p></div>
    <button class="mtyen${MV.yuk ? ' don' : ''}" data-mvyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    <div class="mthsay mvsay">${[[MV.v ? B.length : '…', 'Ofiste bekleyen', B.length ? 'k' : ''], [MV.v ? Vr.length : '…', 'Son 90 günde verilen', 'y']].map(([n, a, c]) => `<div class="${c}"><b>${n}</b><span>${a}</span></div>`).join('')}</div>
    ${MV.hata ? `<p class="mthata">${esc(MV.hata)}</p>` : ''}</section>`;
  const seg = `<nav class="mtseg mvseg" role="tablist">${[['yeni', 'Yeni müşteri'], ['bekle', `Bekleyenler${B.length ? ' · ' + B.length : ''}`], ['kontrol', `Kontrol${KL.length ? ' · ' + KL.length : ''}`], ['ver', 'Takip']].map(([id, ad]) => `<button role="tab" data-mvsek="${id}" aria-selected="${MV.sek === id}"><span>${ad}</span></button>`).join('')}</nav>`;
  const sonuc = MV.sonuc ? `<p class="mvsonuc" role="status">${esc(MV.sonuc)}</p>` : '';
  let govde = '';
  if (MV.sek === 'yeni') {
    govde = `<form id="mvForm" class="kart mvform" autocomplete="off">
      <div class="mvkim" role="radiogroup" aria-label="Müşteri kimden">${[['ofis', 'Ofise gelen müşteri', 'Site, 0216 WhatsApp, nöbet, ofise arayan'], ['benim', 'Benim müşterim', 'Portföyümden, alıcımdan: pas ya da ortaklık']].map(([v, a, e]) => `<button type="button" role="radio" aria-checked="${MV.kim === v}" data-mvkim="${v}"><b>${a}</b><small>${e}</small></button>`).join('')}</div>
      <h2>Müşteri</h2>
      <label class="ettel"><span>Ad soyad</span><input id="mvAd" required minlength="2" maxlength="80" placeholder="Örn. Ahmet Yılmaz"></label>
      <label class="ettel"><span>Cep telefonu</span><input id="mvTel" required inputmode="tel" maxlength="20" placeholder="0 ( 5xx ) xxx xx xx"></label>
      <h3>Müşteri tipi</h3>
      <div class="kycip" role="radiogroup">${MV_TIP.map(t => `<button type="button" role="radio" aria-checked="${MV.tip === t}" data-mvtip="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      ${MV.kim === 'ofis' ? `<h3>Nereden geldi</h3>
      <div class="kycip" role="radiogroup">${MV_KAYNAK.map(t => `<button type="button" role="radio" aria-checked="${MV.kaynak === t}" data-mvkay="${esc(t)}">${esc(t)}</button>`).join('')}</div>`
      : `<h3>Ne veriyorum</h3>
      <div class="kycip" role="radiogroup">${MV_PAS.map(t => `<button type="button" role="radio" aria-checked="${MV.pas === t}" data-mvpas="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <h3>Nasıl</h3>
      <div class="kycip" role="radiogroup">${MV_ORTAK.map(t => `<button type="button" role="radio" aria-checked="${MV.ortak === t}" data-mvortak="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      ${MV.ortak === 'Ortaklık' ? `<h3>Danışmanın payı</h3><div class="kycip" role="radiogroup">${MV_PAY.map(t => `<button type="button" role="radio" aria-checked="${MV.pay === t}" data-mvpay="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
      <label class="ettel"><span>Mülk adresi ya da ilan linki <em>(isteğe bağlı)</em></span><input id="mvAdres" maxlength="300" placeholder="Örn. 11. Etap B Blok D.94 ya da sahibinden linki"></label>`}
      <label class="ettel"><span>${MV.kim === 'ofis' ? 'Ne istiyor <em>(kısaca)</em>' : 'Açıklama'}</span><textarea id="mvIstek" rows="2" maxlength="400" placeholder="${MV.kim === 'ofis' ? 'Örn. 13. Etap 2+1 satmak istiyor, değerleme bekliyor' : 'Örn. 3+1 kiralık arıyor, bütçe 45 bin, Mart\'ta taşınacak'}"></textarea></label>
      <h2 class="mvh2">Hangi danışmana</h2>
      ${mvDanSec(MV.dan, 'data-mvdan')}
      <label class="ettel"><span>Danışmana not <em>(isteğe bağlı)</em></span><input id="mvNot" maxlength="300" placeholder="Örn. Bugün arayın, sıcak müşteri"></label>
      ${sonuc}
      <button type="submit" class="mvver"${MV.gonder ? ' disabled' : ''}>${MV.gonder ? 'Veriliyor…' : (MV.dan ? esc(MV.dan.split(' ')[0]) + "'a ver" : 'Danışmana ver')}</button>
      <small class="mvalt">${MV.kim === 'ofis' ? 'Danışmana "Ofis size yeni müşteri atadı" bildirimi ve WhatsApp mesajı gider; müşteri ofis dönüşüm oranına girer.' : 'Danışmana "Umut Bey size müşteri verdi" bildirimi ve WhatsApp mesajı gider. Müşteri danışmanın Müşteri Takip listesine görev olarak düşer, ertesi gün hatırlatılır. Ofis dönüşüm oranına girmez, "Takip"te ayrı izlenir.'} Numara başka danışmanda kayıtlıysa verilmez, size söylenir.</small></form>`;
  } else if (MV.sek === 'bekle') {
    govde = !MV.v ? '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>'
      : mvHavuzKart() + `<section class="kart mvliste"><div class="sb"><h2>Ofiste bekleyen müşteriler</h2><b class="num">${B.length}</b></div>
        <p class="not">Ofis nöbetinde site formu ve 0216 WhatsApp'tan gelip sizin adınıza kalanlar. Dokunun, danışmanı seçin, verin.</p>${sonuc}
        ${B.length ? B.map(x => { const ac = MV.acik === x.id, sec = MV.secim[x.id] || '';
          return `<div class="mvb${ac ? ' acik' : ''}"><button type="button" class="mvbbas" data-mvac="${esc(x.id)}">
            <div class="f"><b>${esc(x.ad || 'İsimsiz')}</b><small>${esc([x.tip, x.tur, x.bolge].filter(Boolean).join(' · '))}</small></div>
            <div class="mvbsag"><span class="pill ${x.kaynak === 'WhatsApp' ? 'yesil' : 'mavi'}">${esc(x.kaynak || '')}</span><small>${esc(mvZaman(x.tarih))}</small></div></button>
            ${ac ? `<div class="mvbic">${x.detay ? `<p class="mvdetay">${esc(x.detay)}</p>` : ''}${x.tel ? `<a class="kbytel" href="tel:${esc(String(x.tel).replace(/[^\d+]/g, ''))}">${esc(TELF(x.tel))}</a>` : ''}
              ${x.havuz === false ? '<p class="mvalt">Havuz dışı talep (Kıbrıs, Akasya ya da başka site): ofiste kalır, danışmanı kendiniz seçin.</p>' : ''}${x.havuz !== false && MV.hv && MV.hv.siradaki && (MV.hv.kip === 'test' || MV.hv.kip === 'acik') ? `<button type="button" class="mvver mvsira" data-mvhver="${esc(x.id)}"${MV.gonder ? ' disabled' : ''}>${MV.hv.kip === 'test' ? 'Test · ' : ''}Sıradaki hak sahibine ver: ${esc(MV.hv.siradaki.split(' ')[0])}</button><small class="mvalt">ya da danışmanı kendiniz seçin:</small>` : ''}
              ${mvDanSec(sec, 'data-mvbdan')}
              <button type="button" class="mvver" data-mvbver="${esc(x.id)}"${!sec || MV.gonder ? ' disabled' : ''}>${MV.gonder ? 'Veriliyor…' : sec ? esc(sec.split(' ')[0]) + "'a ver" : 'Danışman seçin'}</button></div>` : ''}</div>`; }).join('')
          : '<p class="not">Bekleyen müşteri yok. Ofise gelen her müşteri bir danışmanda.</p>'}</section>`;
  } else if (MV.sek === 'kontrol') {
    // Talep filtresi (TalepFiltre.js, Umut 20.12): kurala takılanlar havuza girmedi; silinmez, buradan havuza alınır ya da arşivlenir
    const ars = (MV.v && MV.v.kontrolArsiv) || 0;
    govde = !MV.v ? '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>'
      : `<section class="kart mvliste"><div class="sb"><h2>Kontrol bekleyen talepler</h2><b class="num">${KL.length}</b></div>
        <p class="not">Kurala takılan talepler havuza girmedi. Silinmedi; bakıp havuza alabilir ya da arşivleyebilirsiniz.</p>${sonuc}
        ${KL.length ? KL.map(x => { const ac = MV.acik === x.anahtar;
          return `<div class="mvb${ac ? ' acik' : ''}"><button type="button" class="mvbbas" data-mvac="${esc(x.anahtar)}">
            <div class="f"><b>${esc(x.ad || (x.kayitsiz ? 'WhatsApp sohbeti' : 'İsimsiz'))}</b><small>${esc([x.tur, x.danisman ? 'şu an ' + x.danisman : ''].filter(Boolean).join(' · '))}</small></div>
            <div class="mvbsag"><span class="pill ${/WhatsApp/.test(x.kaynak) ? 'yesil' : 'mavi'}">${esc(x.kaynak || '')}</span><small>${esc(mvZaman(x.tarih))}</small></div></button>
            <div class="mvneden">${(x.nedenler || []).map(n => `<span class="pill sari">${esc(n)}</span>`).join('')}</div>
            ${ac ? `<div class="mvbic">${x.detay ? `<p class="mvdetay">${esc(String(x.detay).replace(/^Mesaj:\s*/, ''))}</p>` : ''}${x.tel && /\d{6}/.test(x.tel) ? `<a class="kbytel" href="tel:${esc(String(x.tel).replace(/[^\d+]/g, ''))}">${esc(TELF(x.tel))}</a>` : ''}
              <div class="mvkkarar"><button type="button" class="mvver" data-mvkkarar="havuz" data-mvkk="${esc(x.anahtar)}"${MV.gonder ? ' disabled' : ''}>Havuza al</button>
              <button type="button" class="mvarsiv" data-mvkkarar="arsiv" data-mvkk="${esc(x.anahtar)}"${MV.gonder ? ' disabled' : ''}>Arşivle</button></div></div>` : ''}</div>`; }).join('')
          : '<p class="not">Kontrol bekleyen talep yok. Gelen talepler havuza net olarak akıyor.</p>'}
        ${ars ? `<p class="mvalt">${ars} talep arşivde; kayıtları Müşteri Takip'te duruyor.</p>` : ''}</section>`;
  } else {
    const L = Vr.filter(x => !MV.filtre || (x.kim || 'ofis') === MV.filtre);
    const adim = (ad, t) => `<span class="mvad${t ? ' ok' : ''}"><i></i><b>${ad}</b><small>${t ? esc(mvZaman(t)) : '—'}</small></span>`;
    govde = !MV.v ? '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>'
      : `<section class="kart mvliste"><div class="sb"><h2>Verdiğim müşteriler: ne oldu</h2><b class="num">${L.length}</b></div>
        <div class="kycip mvfil" role="radiogroup">${[['', 'Hepsi'], ['ofis', 'Ofise gelen'], ['benim', 'Benim müşterilerim']].map(([v, a]) => `<button type="button" role="radio" aria-checked="${MV.filtre === v}" data-mvfil="${v}">${a}</button>`).join('')}</div>
        ${L.length ? L.map(x => { const id = mvIdAd(x.danisman), d = x.durum || {}, benim = x.kim === 'benim';
          const etiket = benim ? (x.etiket || [x.pas, x.ortak === 'Ortaklık' ? `ortak ${x.pay || ''}`.trim() : 'pas'].filter(Boolean).join(' · ')) : String(x.kaynak || 'Ofis').replace(/^Ofis verdi · /, '');
          return `<div class="mvv"><div class="mvvust"><div class="dnkim">${FOTO(id)}<div class="f"><b>${esc(x.ad || 'Müşteri')}</b><small>${esc(KISA(id) || x.danisman)} · ${esc(x.tip || '')}</small></div></div>
            <span class="pill ${benim ? 'mor' : 'mavi'}">${esc(etiket)}</span>${d.kayip ? '<span class="pill kirmizi">Bıraktı</span>' : ''}</div>
            <div class="mvadimlar">${adim('Verildi', x.tarih)}${adim('Arandı', d.arandi)}${adim('Görüşme', d.gorusme)}${adim('Yetki', d.yetki)}${adim('Kapanış', d.kapanis)}</div>
            ${x.son ? `<p class="mvson"><b>Son not ${esc(mvZaman(x.sonT))}:</b> ${esc(x.son)}</p>` : `<p class="mvson bos">Danışman henüz not yazmadı.</p>`}</div>`; }).join('')
          : '<p class="not">Bu listede müşteri yok.</p>'}</section>`;
  }
  return hero + seg + govde;
}
async function mvGonder(veri, bas) {
  if (MV.gonder) return; MV.gonder = true; MV.sonuc = ''; ciz();
  try {
    const r = await pfApi('cepMusteriVer', { islem: 'ver', ...veri });
    if (!r || !r.success) { MV.sonuc = (r && r.error) || 'Verilemedi, tekrar deneyin.'; return; }
    MV.sonuc = `✓ ${bas} ${String(r.danisman || '').split(' ')[0]}'a verildi. ${r.wa ? 'WhatsApp gitti' : r.mail ? 'WhatsApp gitmedi, e-posta gitti' : 'WhatsApp gitmedi'}${r.push ? ', bildirim ' + r.push + ' cihaza ulaştı.' : '.'}`;
    return true;
  } catch (e) { MV.sonuc = 'Bağlantı hatası, tekrar deneyin.'; }
  finally { MV.gonder = false; mvYukle(true); }
}
async function mvHavuzVer(id) {
  if (MV.gonder || !MV.hv) return; MV.gonder = true; MV.sonuc = ''; ciz();
  const x = ((MV.v && MV.v.bekleyen) || []).find(y => y.id === id), ad = (x && x.ad) || 'Müşteri';
  try {
    const r = await pfApi('cepMusteriVer', { islem: 'havuzVer', id, hak: JSON.stringify(mvHak()), beklenen: MV.hv.siradaki });
    if (!r || !r.success) { MV.sonuc = (r && r.error) || 'Verilemedi, tekrar deneyin.'; return; }
    const ilk = String(r.danisman || '').split(' ')[0];
    MV.sonuc = r.kip === 'test' ? `Test: ${ad} sıradaki hak sahibine giderdi (${ilk}). Kimseye mesaj gitmedi, yalnız kayıt tutuldu.`
      : `✓ ${ad} havuzdan verildi: ${ilk}. ${r.wa ? 'WhatsApp gitti' : r.mail ? 'WhatsApp gitmedi, e-posta gitti' : 'WhatsApp gitmedi'}${r.push ? ', bildirim ' + r.push + ' cihaza ulaştı.' : '.'}`;
    return true;
  } catch (e) { MV.sonuc = 'Bağlantı hatası, tekrar deneyin.'; }
  finally { MV.gonder = false; MV.hv = null; mvHavuzYukle(); mvYukle(true); }
}
document.addEventListener('click', async e => {
  if (S.sekme !== 'mver') return;
  const t = e.target.closest('[data-mvkkarar],[data-mvsek],[data-mvkim],[data-mvpas],[data-mvortak],[data-mvpay],[data-mvfil],[data-mvtip],[data-mvkay],[data-mvdan],[data-mvac],[data-mvbdan],[data-mvbver],[data-mvhver],[data-mvyenile]'); if (!t) return;
  const d = t.dataset;
  if (d.mvyenile) { mvYukle(true); MV.hv = null; mvHavuzYukle(); return; }
  if (d.mvhver) { if (await mvHavuzVer(d.mvhver)) MV.acik = ''; ciz(); return; }
  if (d.mvkkarar) {
    if (MV.gonder) return; MV.gonder = true; MV.sonuc = ''; ciz();
    try {
      const r = await pfApi('cepMusteriVer', { islem: 'kontrol', kayit: d.mvkk, karar: d.mvkkarar });
      if (r && r.success) { MV.v = r; MV.t = Date.now(); MV.acik = ''; MV.sonuc = d.mvkkarar === 'havuz' ? '✓ Talep havuza alındı, Bekleyenler sekmesinde.' : '✓ Talep arşivlendi.'; }
      else MV.sonuc = (r && r.error) || 'Kaydedilemedi, tekrar deneyin.';
    } catch (er) { MV.sonuc = 'Bağlantı hatası, tekrar deneyin.'; }
    MV.gonder = false; ciz(); return;
  }
  if (d.mvsek) { MV.sek = d.mvsek; MV.sonuc = ''; }
  else if (d.mvkim) { MV.kim = d.mvkim; MV.sonuc = ''; }
  else if (d.mvpas) MV.pas = d.mvpas;
  else if (d.mvortak) { MV.ortak = d.mvortak; if (d.mvortak !== 'Ortaklık') MV.pay = ''; }
  else if (d.mvpay) MV.pay = d.mvpay;
  else if (d.mvfil !== undefined && t.hasAttribute('data-mvfil')) MV.filtre = d.mvfil;
  else if (d.mvtip) MV.tip = d.mvtip;
  else if (d.mvkay) MV.kaynak = d.mvkay;
  else if (d.mvdan) MV.dan = d.mvdan;
  else if (d.mvac) { MV.acik = MV.acik === d.mvac ? '' : d.mvac; MV.sonuc = ''; }
  else if (d.mvbdan) { const id = t.closest('.mvb').querySelector('[data-mvac]').dataset.mvac; MV.secim[id] = d.mvbdan; }
  else if (d.mvbver) { const id = d.mvbver, x = ((MV.v && MV.v.bekleyen) || []).find(y => y.id === id); if (await mvGonder({ id, danisman: MV.secim[id] }, (x && x.ad) || 'Müşteri')) MV.acik = ''; ciz(); return; }
  // form alanlarındaki yazı yeniden çizimde kaybolmasın
  const f = $('#mvForm'), sakla = f ? { ad: $('#mvAd').value, tel: $('#mvTel').value, istek: $('#mvIstek').value, not: $('#mvNot').value, adres: $('#mvAdres') ? $('#mvAdres').value : '' } : null;
  ciz();
  if (sakla && $('#mvForm')) { $('#mvAd').value = sakla.ad; $('#mvTel').value = sakla.tel; $('#mvIstek').value = sakla.istek; $('#mvNot').value = sakla.not; if ($('#mvAdres')) $('#mvAdres').value = sakla.adres; }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'mvForm') return; e.preventDefault();
  const ad = $('#mvAd').value.trim(), tel = $('#mvTel').value.trim(), istek = $('#mvIstek').value.trim(), not = $('#mvNot').value.trim();
  const yaz = m => { MV.sonuc = m; ciz(); $('#mvAd').value = ad; $('#mvTel').value = tel; $('#mvIstek').value = istek; $('#mvNot').value = not; };
  if (!MV.tip) return yaz('Müşteri tipini seçin.');
  const benim = MV.kim === 'benim', adres = $('#mvAdres') ? $('#mvAdres').value.trim() : '';
  if (!benim && !MV.kaynak) return yaz('Müşterinin nereden geldiğini seçin.');
  if (benim && !MV.pas) return yaz('Ne verdiğinizi seçin: portföy, alıcı, kiracı.');
  if (benim && !MV.ortak) return yaz('Tamamen mi veriyorsunuz, ortaklık mı, seçin.');
  if (benim && MV.ortak === 'Ortaklık' && !MV.pay) return yaz('Danışmanın payını seçin.');
  if (!MV.dan) return yaz('Danışmanı seçin.');
  const ok = await mvGonder({ ad, tel, tip: MV.tip, sahip: MV.kim, kaynak: benim ? '' : MV.kaynak, pas: benim ? MV.pas : '', ortak: benim ? MV.ortak : '', pay: benim ? MV.pay : '', adres, istek, not, danisman: MV.dan }, ad);
  if (ok) { MV.tip = ''; MV.kaynak = ''; MV.dan = ''; MV.pas = ''; MV.ortak = ''; MV.pay = ''; ciz(); }
  else { ciz(); if ($('#mvForm')) { $('#mvAd').value = ad; $('#mvTel').value = tel; $('#mvIstek').value = istek; $('#mvNot').value = not; } }
}, true);
