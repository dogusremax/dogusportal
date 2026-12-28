/* Doğuş Cep · Hazır mesajlar (Umut 13.12 "danışmanın başka neye ihtiyacı olabilir" → 2): tek dokunuşla kişiye özel
   WhatsApp metni. Kişi detayından (ad, telefon, bölge), portföy detayından (mal sahibi, adres, bedel, yetki bitişi)
   ya da Uygulamalar'dan boş açılır. Metin gönderilmeden önce düzenlenebilir; hiçbir şey otomatik gitmez. */
const HM = { kisi: {}, geri: 'uyg', sec: null, metin: '' };
const HM_IMZA = () => { const o = CO() || {}; return (o.name || '') + ' · RE/MAX Doğuş'; };
const HM_SABLON = [
  ['Alıcı / kiracı', [
    ['ilk', 'İlk temas', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, ben RE/MAX Doğuş'tan ${(CO() || {}).name || ''}. ${k.bolge ? k.bolge + ' bölgesinde ' : ''}aradığınız ev için yazıyorum. Size uygun birkaç seçenek hazırladım. Bugün ya da yarın kısa bir görüşme için uygun olduğunuz bir saat var mı?`],
    ['teyit', 'Gösterim teyidi', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, ${k.zaman || 'yarın saat ___'}'de ${k.adres || '___'} adresindeki evi birlikte göreceğiz. Konumu ayrıca gönderiyorum. Bir değişiklik olursa bana buradan yazabilirsiniz.\n\n${HM_IMZA()}`],
    ['sonra', 'Gösterimden sonra', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, bugün birlikte gördüğümüz ev hakkında düşünceleriniz neler? Beğendiğiniz ve beğenmediğiniz noktaları yazarsanız aramayı ona göre daraltırım.\n\n${HM_IMZA()}`],
    ['yeni', 'Yeni portföy', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, aradığınız özelliklere uygun yeni bir ev portföyümüze girdi${k.adres ? ': ' + k.adres : ''}${k.fiyat ? ', ' + TLF(k.fiyat) : ''}. Fotoğrafları ve detayları göndermemi ister misiniz?\n\n${HM_IMZA()}`],
    ['sessiz', 'Uzun süredir konuşulmayan', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, bir süredir görüşemedik. Ev arayışınız devam ediyor mu? ${k.bolge ? k.bolge + ' bölgesinde' : 'Bölgede'} yeni seçenekler var, isterseniz güncel listeyi göndereyim.\n\n${HM_IMZA()}`]
  ]],
  ['Mal sahibi', [
    ['fsbo', 'İlan sahibine ilk mesaj', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, ${k.adres ? k.adres + ' için verdiğiniz' : 'evinizle ilgili'} ilan için yazıyorum. Ben RE/MAX Doğuş'tan ${(CO() || {}).name || ''}. Bölgede alıcı ve kiracı portföyümüz var. Evinizi doğru fiyata ve daha hızlı satabilmeniz için 10 dakikalık bir görüşme yapabilir miyiz?`],
    ['fsbodusus', 'FSBO: fiyatını düşüren ilan sahibi', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, ${k.adres ? '"' + k.adres + '" ' : ''}ilanınızda fiyat güncellemesi yaptığınızı gördüm. Ben RE/MAX Doğuş'tan ${(CO() || {}).name || ''}. Bölgede bu özelliklerde ev arayan aktif ${k.tur === 'Kiralık' ? 'kiracı adaylarımız' : 'alıcılarımız'} var. Evinizi doğru ${k.tur === 'Kiralık' ? 'kiracıyla' : 'alıcıyla'} daha hızlı buluşturmak için kısa bir görüşme yapabilir miyiz?`],
    ['fiyat', 'Fiyat güncelleme önerisi', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, ${k.adres || 'eviniz'} için son haftalarda gelen geri dönüşleri ve bölgedeki benzer evlerin satış fiyatlarını inceledim. Fiyatı birlikte gözden geçirmemizin satışı hızlandıracağını düşünüyorum. Uygun olduğunuz bir saatte kısa bir görüşme yapabilir miyiz?\n\n${HM_IMZA()}`],
    ['yetki', 'Yetki yenileme', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, ${k.adres || 'eviniz'} için yetki sözleşmemizin süresi ${k.bitis || '___'} tarihinde doluyor. Satış sürecine birlikte devam edebilmemiz için yenilemeyi konuşmak isterim. Size ne zaman uygun?\n\n${HM_IMZA()}`]
  ]],
  ['Herkes', [
    ['tesekkur', 'İşlem sonrası teşekkür + referans', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, süreç boyunca gösterdiğiniz güven için tekrar teşekkür ederim. Ev arayan ya da evini satmak, kiraya vermek isteyen bir yakınınız olursa beni önerirseniz çok sevinirim.\n\n${HM_IMZA()}`],
    ['referans', 'Referansa teşekkür', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, yönlendirdiğiniz ${k.getirilen ? k.getirilen + ' ile' : 'yakınınızla'} işlemimizi başarıyla tamamladık. Bana güvendiğiniz için çok teşekkür ederim. Sizin ya da çevrenizin ev konusunda her ihtiyacında buradayım.\n\n${HM_IMZA()}`],
    ['dogum', 'Doğum günü', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, doğum gününüzü en içten dileklerimle kutlarım. Sağlık, mutluluk ve huzur dolu nice yıllar dilerim. 🎂\n\n${HM_IMZA()}`],
    ['yildonumu', 'Ev yıl dönümü', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, evinize kavuştuğunuz günün ${k.yil ? k.yil + '. ' : ''}yıl dönümü kutlu olsun! Yeni evinizde nice güzel yıllar geçirmenizi dilerim. Evle ilgili bir ihtiyacınız ya da ev arayan bir yakınınız olursa her zaman buradayım. 🏠\n\n${HM_IMZA()}`],
    ['yilbasi', 'Yeni yıl kutlaması', k => `Merhaba${k.ad ? ' ' + k.ad : ''}, yeni yılınızı kutlar, sağlık ve huzur dolu bir yıl dilerim. Ev konusunda ihtiyacınız olursa her zaman buradayım.\n\n${HM_IMZA()}`]
  ]]
];
const hmBul = id => { for (const [, l] of HM_SABLON) for (const s of l) if (s[0] === id) return s; return null; };
const hmWa = (tel, metin) => (tel ? telWa(tel) : 'https://wa.me/') + '?text=' + encodeURIComponent(metin);

function hmAc(kisi, geri) { HM.kisi = kisi || {}; HM.geri = geri || 'uyg'; HM.sec = null; HM.metin = ''; S.sekme = 'mesaj'; ciz(); window.scrollTo(0, 0); }

function vMesaj() {
  const k = HM.kisi, ust = `<div class="kgeri"><button class="link" data-hmgeri="1">‹ ${HM.geri === 'kisi' ? 'Kişi' : HM.geri === 'portfoy' ? 'Portföy' : HM.geri === 'bugun' ? 'Bugün' : HM.geri === 'mkap' ? 'Müşterilerim' : 'Uygulamalar'}</button></div>`;
  if (HM.sec) {
    const s = hmBul(HM.sec);
    return `${ust}<section class="kart"><h2>${esc(s ? s[1] : HM.sec === 'kira' ? 'Kira yenileme' : HM.sec === 'yetkiuzat' ? 'Yetki uzatma' : 'Mesaj')}</h2>
      <p class="not">Göndermeden önce metni düzeltebilirsiniz. ___ olan yerler sizin doldurmanız içindir.</p>
      <textarea id="hmMetin" class="hmmetin" rows="9">${esc(HM.metin)}</textarea>
      ${k.tel ? '' : `<label>Telefon <span class="ipucu">boş bırakırsanız WhatsApp'ta kişiyi siz seçersiniz</span><input id="hmTel" type="tel" inputmode="tel" placeholder="0 ( 5xx ) xxx xx xx" value="${esc(k.telElle || '')}"></label>`}
      <div class="ikili-b"><button class="ana" type="button" data-hmgonder="1">WhatsApp'ta aç</button><button class="ana ikincil" type="button" data-hmkopya="1">Kopyala</button></div>
      <p class="mesaj" id="hmDurum"></p>
      <button class="link" data-hmsec="">‹ Başka mesaj seç</button></section>`;
  }
  return `${ust}<header class="ust"><div><div class="alt">${k.ad ? esc(k.ad) + (k.tel ? ' · ' + esc(TELF(k.tel)) : '') : 'Tek dokunuşla, kişiye özel'}</div><h1>Hazır mesajlar</h1></div></header>
    ${k.ad ? '' : `<section class="kart form"><label>Kime? <span class="ipucu">isteğe bağlı, mesajdaki isim</span><input id="hmAd" autocomplete="off" placeholder="Ad" value="${esc(k.adElle || '')}"></label></section>`}
    ${HM_SABLON.map(([g, l]) => `<section class="kart"><h2>${g}</h2><div class="hmliste">${l.map(([id, ad, f]) => `<button type="button" class="hmsatir" data-hmsec="${id}"><b>${ad}</b><small>${esc(f(Object.assign({}, k, { ad: k.ad || k.adElle || '' })).replace(/\s+/g, ' ').slice(0, 90))}…</small></button>`).join('')}</div></section>`).join('')}`;
}

document.addEventListener('input', e => {
  if (e.target.id === 'hmMetin') HM.metin = e.target.value;
  if (e.target.id === 'hmAd') HM.kisi.adElle = e.target.value;
  if (e.target.id === 'hmTel') HM.kisi.telElle = e.target.value;
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.hmac === 'kisi') { const m = (K.liste || []).find(x => x.id === K.acik); if (m) hmAc({ ad: String(m.ad || '').split(' ')[0], tel: m.tel, bolge: m.bolge }, 'kisi'); return; }
  if (d.hmac === 'pf') { const p = (PF.liste || []).find(x => x.anahtar === PF.acik); if (p) hmAc({ ad: String(p.malSahibi || '').split(' ')[0], tel: p.tel, adres: p.adres, fiyat: p.bedel, bitis: p.bitis ? pfGun(p.bitis) : '' }, 'portfoy'); return; }
  if (d.hmac === 'bos') { hmAc({}, 'uyg'); return; }
  if (d.hmgeri) { S.sekme = HM.geri; ciz(); window.scrollTo(0, 0); return; }
  if (d.hmsec !== undefined) {
    HM.sec = d.hmsec || null;
    const s = HM.sec && hmBul(HM.sec);
    if (s) HM.metin = s[2](Object.assign({}, HM.kisi, { ad: HM.kisi.ad || String(HM.kisi.adElle || '').trim() })).replace(/ {2,}/g, ' ').replace(/ ,/g, ',');
    ciz(); window.scrollTo(0, 0); return;
  }
  if (d.hmgonder) { const tel = HM.kisi.tel || HM.kisi.telElle || ''; window.open(hmWa(tel, HM.metin), '_blank', 'noopener'); return; }
  if (d.hmkopya) {
    const p = $('#hmDurum');
    try { await navigator.clipboard.writeText(HM.metin); if (p) { p.textContent = 'Kopyalandı.'; p.className = 'mesaj iyi'; } }
    catch (x) { const t = $('#hmMetin'); if (t) { t.select(); document.execCommand('copy'); } if (p) { p.textContent = 'Kopyalandı.'; p.className = 'mesaj iyi'; } }
  }
});
