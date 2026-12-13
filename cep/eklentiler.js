/* Doğuş Cep · Umut 13.12 ("Yeni portföye uygun alıcı uyarısı. İtirazlara cevap rehberi. Haftalık özet."):
   1) Bugün: son 14 günde giren (kendi + ofis) portföylerle bütçesi/bölgesi tutan müşterilerin; "gördüm" denince bir daha çıkmaz.
   2) İtirazlara cevap rehberi (Uygulamalar).
   3) Haftalık özet: Cuma 15:00 – Pazartesi 12:00 arası Bugün'de kart; Uygulamalar'dan her zaman açılır.
   Hepsi telefonda, eldeki veriden (Kişiler, Portföyüm, Takvimim, kayıtlar) hesaplanır; yeni sunucu çağrısı yok. */
const UY_GOR = 'cep_uyari_gor_v1';
const uyGorOku = () => { try { return new Set(JSON.parse(localStorage.getItem(UY_GOR) || '[]')); } catch (e) { return new Set(); } };
const uyGorYaz = s => { try { localStorage.setItem(UY_GOR, JSON.stringify([...s].slice(-300))); } catch (e) {} };

function uyEslesmeler() {
  if (!PF.liste || !K.liste) return [];
  const gor = uyGorOku(), yeni = p => p.imza && gunFark(p.imza) <= 14;
  const P = [...PF.liste.filter(p => (p.durum === 'Yayında' || p.durum === 'Opsiyonlu') && yeni(p)).map(p => ({ p, ben: true })), ...(PF.ofis || []).filter(yeni).map(p => ({ p, ben: false }))];
  const L = [];
  P.forEach(({ p, ben }) => K.liste.forEach(m => {
    if (m.sicaklik === 'olu') return;
    const u = pfUyumlu(m, p), an = (ben ? '' : p.dId + '|') + p.anahtar + '|' + m.id;
    if (u && !gor.has(an)) L.push({ p, ben, m, u, an });
  }));
  return L.sort((a, b) => b.u.puan - a.u.puan || String(b.p.imza).localeCompare(String(a.p.imza)));
}
function bugunAliciUyari() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  const L = uyEslesmeler(); if (!L.length) return '';
  return `<section class="kart uykart"><h2>🔔 Yeni portföy, uygun müşterin var <span class="pfsay">${L.length}</span></h2>
    ${L.slice(0, 4).map(x => `<div class="uysatir"><button class="uyana" data-kisi="${esc(x.m.id)}"><b>${esc(x.m.ad || 'Müşteri')}</b><small>${esc(pfKisaAdres(x.p.adres))}${x.p.bedel ? ' · ' + esc(x.p.bedel) + ' TL' : ''}</small><em class="pfroz gos">${esc(x.ben ? 'senin portföyün' : x.p.danisman)} · ${esc(pfNeden(x.u))}</em></button><button class="uykapat" data-uygor="${esc(x.an)}" aria-label="Gördüm, gizle">✓</button></div>`).join('')}
    ${L.length > 4 ? `<p class="not">+${L.length - 4} eşleşme daha. Gördüklerini ✓ ile kapatınca sıradakiler gelir.</p>` : ''}
  </section>`;
}

/* ── İtirazlara cevap rehberi ── */
const ITIRAZ = [
  ['Mal sahibi', [
    ['"Komisyon çok yüksek."', 'Komisyonu evi satmanın maliyeti olarak değil, eline geçecek fiyatın güvencesi olarak anlat. Doğru fiyatlama, profesyonel fotoğraf, ilan, alıcı havuzu ve pazarlığı sizin yerinize ben yönetiyorum. Tecrübe gösteriyor ki pazarlığı profesyonelin yürüttüğü evlerde satış fiyatı komisyondan daha fazla fark ediyor. İsterseniz bölgedeki son satışları birlikte inceleyelim.'],
    ['"Kendim satarım."', 'Elbette satabilirsiniz; sormak istediğim, bunun size zamanı ve güvenliği. Her gelen arayanı kim olduğunu bilmeden eve almak, kredisi çıkmayacak alıcıyla vakit kaybetmek, tapu ve kapora sürecini tek başına yürütmek riskli. Ben alıcıyı önceden eliyor, yalnız ciddi ve ödeme gücü olanı getiriyorum. 30 gün deneyelim; sonuç alamazsak yolumuza devam ederiz.'],
    ['"Başka emlakçılara da verdim."', 'Çok emlakçıya verilen ev ilan sitelerinde farklı fiyatlarla görünür, alıcı "bu ev satılmıyor, bir sorunu var" diye düşünür ve pazarlık gücünüz düşer. Tek yetkili danışman sizin evinizi kendi portföyü gibi sahiplenir, bütçe ayırır, raporlar. Size her hafta yazılı rapor veriyorum; bunu kaç kişi veriyor?'],
    ['"Fiyatım bu, indirmem."', 'Fiyatı siz belirlersiniz; benim görevim piyasanın ne söylediğini size göstermek. Bölgedeki benzer evlerin ilan ve satış fiyatlarına birlikte bakalım (Cep\'te Bölge fiyatı). İlk iki haftada gelen ilgiye göre birlikte karar verelim; ilgi yoksa piyasa bize bir şey söylüyordur.'],
    ['"Acelem yok, bekleyeyim."', 'Beklemek bir strateji, ama maliyeti var: aidat, vergi, kaçan alıcılar ve piyasanın yönü. Size hiçbir yükümlülük olmadan bir değerleme hazırlayayım; ne zaman satmak isterseniz elinizde güncel bir rakam olsun.'],
    ['"Yetki sözleşmesi imzalamak istemiyorum."', 'Yetki, benim sizin evinize zaman ve bütçe ayırmamın güvencesi; sizi değil, süreci bağlar. Süre kısa (3 ay) ve her hafta ne yaptığımı yazılı olarak görüyorsunuz. Sonuç vermezsem uzatmak zorunda değilsiniz.']
  ]],
  ['Alıcı / kiracı', [
    ['"Komisyonu neden ben ödüyorum?"', 'Size yalnız ev göstermiyorum: tapu ve imar kontrolü, borç/haciz sorgusu, pazarlık, kredi ve tapu günü sürecini ben yürütüyorum. Bir sorun çıkarsa muhatabınız var. Komisyon, alacağınız evin güvencesi.'],
    ['"Daha ucuzunu sahibinden buluyorum."', 'Olabilir; ilan fiyatı ile gerçek durum arasındaki farkı ben kontrol ediyorum. Gördüğünüz evi bana iletin, tapu ve borç durumuna bakayım. Ayrıca ilana çıkmadan önce bize gelen portföyleri ilk siz görürsünüz.'],
    ['"Düşünüp döneceğim."', 'Tabii, acele etmeyin. Kafanızdaki soru işareti fiyat mı, konum mu, yoksa evin kendisi mi? Söylerseniz o konuda size bilgi hazırlayayım. Bu arada aynı eve başka ilgilenen de var; karar vermeden önce sizi bilgilendireyim mi?'],
    ['"Kredi çıkar mı bilmiyorum."', 'Hemen bakalım: Cep\'teki Alıcı hesaplayıcı ile gelirinize göre çekebileceğiniz krediyi ve bakabileceğiniz ev fiyatını birlikte hesaplayalım. Bankalardan ön onay almanıza da yardımcı olurum.'],
    ['"Fiyatı çok yüksek."', 'Bölgedeki benzer evlerin m² fiyatlarına birlikte bakalım (Bölge fiyatı). Fiyat yüksekse teklifinizi gerekçesiyle mal sahibine ben ileteyim; mal sahibi profesyonelden gelen teklifi daha ciddiye alır.']
  ]],
  ['Telefonda', [
    ['"Sadece fiyat soracaktım."', 'Fiyatı hemen söyleyeyim. Evin size uygun olup olmadığını anlamam için iki soru sorabilir miyim: kaç oda arıyorsunuz ve bütçeniz hangi aralıkta? Elimde buna uyan başka seçenekler de olabilir.'],
    ['"Emlakçıyla çalışmıyorum."', 'Anlıyorum, kötü deneyimler olmuş olabilir. Ben size yalnız uygun olanı gösteririm; uymayanla vaktinizi almam. Numaranızı kaydedip sadece kriterinize uyan ev çıktığında haber vereyim, olur mu?']
  ]]
];
function vItiraz() {
  return `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>
  <header class="ust"><div><div class="alt">Ne diyeceğini bil, sakin kal</div><h1>İtirazlara cevap</h1></div></header>
  <section class="kart"><p class="not">Ezberleme, kendi cümlelerinle söyle. Önce dinle, itirazı tekrar et ("Yani komisyonu yüksek buluyorsunuz"), sonra cevap ver ve bir sonraki adımı sor.</p></section>
  ${ITIRAZ.map(([g, l]) => `<section class="kart"><h2>${g}</h2>${l.map(([s, c]) => `<details class="itz"><summary>${esc(s)}</summary><p>${esc(c)}</p></details>`).join('')}</section>`).join('')}`;
}

/* ── Haftalık özet ── */
function hfVeri() {
  const o = CO(); if (!o) return null;
  const pzt = new Date(Date.now() + 3 * 3600e3), g = (pzt.getUTCDay() + 6) % 7, saat = pzt.getUTCHours();
  if (g === 0 && saat < 12) pzt.setUTCDate(pzt.getUTCDate() - 7);   // Pazartesi sabahı: geçen hafta
  pzt.setUTCDate(pzt.getUTCDate() - (pzt.getUTCDay() + 6) % 7);
  const bas = pzt.toISOString().slice(0, 10), bitD = new Date(pzt); bitD.setUTCDate(bitD.getUTCDate() + 6); const bit = bitD.toISOString().slice(0, 10);
  const ici = t => { const d = String(t || '').slice(0, 10); return d >= bas && d <= bit; };
  const bugun = bugunYmd(), son7D = new Date(Date.parse(bugun) + 7 * 864e5).toISOString().slice(0, 10);
  const kay = (S.kayitlar || []).filter(x => x.k === o.id && x.durum !== 'red' && ici(yerel(x.ts).toISOString()));
  const tur = {}; kay.forEach(x => { tur[x.t] = (tur[x.t] || 0) + 1; });
  const not = (K.liste || []).reduce((s, m) => s + (m.takipler || []).filter(t => ici(t.tarih)).length, 0);
  const gos = (PF.liste || []).reduce((s, p) => s + (p.gosterim || []).filter(x => ici(x.tarih)).length, 0);
  const link = (PF.vitrin || []).filter(v => ici(v.gonderim)), bakan = link.filter(v => v.goruntu).length;
  const ranv = (TK.liste || []).filter(r => r.durum !== 'silindi' && ici(r.tarih)).length;
  const gelen = (TK.liste || []).filter(r => !r.durum && r.tarih >= bugun && r.tarih <= son7D).sort((a, b) => (a.tarih + (a.saat || '')).localeCompare(b.tarih + (b.saat || '')));
  const ara = (K.liste || []).filter(m => { const t = String(m.takip || '').slice(0, 10); return t && t >= bugun && t <= son7D; }).length;
  const sessiz = (K.liste || []).filter(m => m.sicaklik !== 'olu' && gunFark(m.sonTemas) >= SESSIZ_GUN).length;
  const yetki = (PF.liste || []).filter(p => (p.durum === 'Yayında' || p.durum === 'Opsiyonlu') && pfKalan(p) !== null && pfKalan(p) >= 0 && pfKalan(p) <= 14);
  return { bas, bit, kay: kay.length, tur, not, gos, link: link.length, bakan, ranv, gelen, ara, sessiz, yetki };
}
function hfIcerik(h) {
  const t = (n, ad) => `<div><b class="num">${n}</b><small>${ad}</small></div>`;
  const tr = Object.entries(h.tur).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${esc(AD[k] || k)} ${n}`).join(' · ');
  return `<div class="pfozet hf">${t(h.kay, 'kayıt')}${t(h.not, 'müşteri notu')}${t(h.gos, 'gösterim')}${t(h.link, 'portföy linki')}</div>
    ${tr ? `<p class="not">${tr}</p>` : '<p class="not">Bu hafta sisteme kayıt girmemişsin.</p>'}
    ${h.link ? `<p class="not">Gönderdiğin ${h.link} linkten ${h.bakan} tanesi açıldı.</p>` : ''}
    <h3>Önümüzdeki 7 gün</h3>
    <ul class="hfl">
      <li><b>${h.gelen.length}</b> randevu${h.gelen.length ? ': ' + h.gelen.slice(0, 3).map(r => esc(pfGun(r.tarih) + (r.saat ? ' ' + r.saat : '') + ' ' + r.baslik)).join('; ') : ''}</li>
      <li><b>${h.ara}</b> müşterinin arama günü geliyor</li>
      <li><b>${h.sessiz}</b> müşteri 14+ gündür sessiz</li>
      ${h.yetki.length ? `<li><b>${h.yetki.length}</b> yetki 14 gün içinde bitiyor: ${h.yetki.slice(0, 2).map(p => esc(pfKisaAdres(p.adres))).join('; ')}</li>` : ''}
    </ul>`;
}
function bugunHaftaKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  const d = new Date(Date.now() + 3 * 3600e3), g = d.getUTCDay(), s = d.getUTCHours();
  if (!((g === 5 && s >= 15) || g === 6 || g === 0 || (g === 1 && s < 12))) return '';
  const h = hfVeri(); if (!h) return '';
  return `<section class="kart hfkart"><div class="sb"><h2>📊 Haftan: ${pfGun(h.bas)} – ${pfGun(h.bit)}</h2><button class="link" data-git="hafta">Aç</button></div>${hfIcerik(h)}</section>`;
}
function vHafta() {
  if (!PF.liste) pfYukle(); if (!K.liste) kisiYukle(); if (!TK.liste) tkYukle();
  const h = hfVeri();
  return `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>
  <header class="ust"><div><div class="alt">${h ? pfGun(h.bas) + ' – ' + pfGun(h.bit) : ''}</div><h1>Haftalık özet</h1></div></header>
  <section class="kart hfkart">${h ? hfIcerik(h) : ''}</section>`;
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.uygor) { const s = uyGorOku(); s.add(b.dataset.uygor); uyGorYaz(s); ciz(); }
});
