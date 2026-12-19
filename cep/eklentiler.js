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
  const P = [...PF.liste.filter(p => pfImzali(p) && (p.durum === 'Yayında' || p.durum === 'Opsiyonlu') && yeni(p)).map(p => ({ p, ben: true })), ...(PF.ofis || []).filter(yeni).map(p => ({ p, ben: false }))];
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
    ${L.slice(0, 4).map(x => `<div class="uysatir"><button class="uyana" data-kisi="${esc(x.m.id)}"><b>${esc(x.m.ad || 'Müşteri')}</b><small>${esc(pfKisaAdres(x.p.adres))}${x.p.bedel ? ' · ' + esc(TLF(x.p.bedel)) : ''}</small><em class="pfroz gos">${esc(x.ben ? 'senin portföyün' : x.p.danisman)} · ${esc(pfNeden(x.u))}</em></button><button class="uykapat" data-uygor="${esc(x.an)}" aria-label="Gördüm, gizle">✓</button></div>`).join('')}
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

/* ── Haftalık özet ──
   Umut 16.12 "haftalık özet sayfasının da tasarımını düzenleyelim": Cep'in koyu lacivert üst kartı (kota yüzdesi, kayıt, puan,
   aktif gün, kapanış, gün gün şerit, yarıştaki yer), altında kota, yapılanlar, müşteri/portföy ve önümüzdeki 7 gün.
   Rakamlar Bugün ile aynı motorla (ozet/sonuc) hesaplanır; danışman yalnız kendi verisini görür. Emoji yok. */
function hfVeri(k) {
  const o = CO(); if (!o) return null;
  k = k || o.id;
  const pzt = new Date(Date.now() + 3 * 3600e3), g = (pzt.getUTCDay() + 6) % 7, saat = pzt.getUTCHours();
  if (g === 0 && saat < 12) pzt.setUTCDate(pzt.getUTCDate() - 7);   // Pazartesi sabahı: geçen hafta
  pzt.setUTCDate(pzt.getUTCDate() - (pzt.getUTCDay() + 6) % 7);
  const bas = pzt.toISOString().slice(0, 10), bitD = new Date(pzt); bitD.setUTCDate(bitD.getUTCDate() + 6); const bit = bitD.toISOString().slice(0, 10);
  const ici = t => { const d = String(t || '').slice(0, 10); return d >= bas && d <= bit; };
  const bugun = bugunYmd(), son7D = new Date(Date.parse(bugun) + 7 * 864e5).toISOString().slice(0, 10);
  const kay = (S.kayitlar || []).filter(x => x.k === k && x.durum !== 'red' && ici(yerel(x.ts).toISOString()));
  const bekleyen = kay.filter(x => x.durum === 'bekliyor').length;
  const tur = {}; kay.forEach(x => { tur[x.t] = (tur[x.t] || 0) + 1; });
  const not = (K.liste || []).reduce((s, m) => s + (m.takipler || []).filter(t => ici(t.tarih)).length, 0);
  const gos = (PF.liste || []).reduce((s, p) => s + (p.gosterim || []).filter(x => ici(x.tarih)).length, 0);
  const link = (PF.vitrin || []).filter(v => ici(v.gonderim)), bakan = link.filter(v => v.goruntu).length;
  const ranv = (TK.liste || []).filter(r => r.durum !== 'silindi' && ici(r.tarih)).length;
  const gelen = (TK.liste || []).filter(r => !r.durum && r.tarih >= bugun && r.tarih <= son7D).sort((a, b) => (a.tarih + (a.saat || '')).localeCompare(b.tarih + (b.saat || '')));
  const ara = (K.liste || []).filter(m => { const t = String(m.takip || '').slice(0, 10); return t && t >= bugun && t <= son7D; }).length;
  const sessiz = (K.liste || []).filter(m => m.sicaklik !== 'olu' && gunFark(m.sonTemas) >= SESSIZ_GUN).length;
  const yetki = (PF.liste || []).filter(p => pfImzali(p) && (p.durum === 'Yayında' || p.durum === 'Opsiyonlu') && pfKalan(p) !== null && pfKalan(p) >= 0 && pfKalan(p) <= 14);
  return { k, bas, bit, kay: kay.length, bekleyen, tur, not, gos, link: link.length, bakan, ranv, gelen, ara, sessiz, yetki };
}
/* Bugün'deki küçük kart (Cuma 15:00 – Pazartesi 12:00) */
function hfIcerik(h) {
  const t = (n, ad) => `<div><b class="num">${n}</b><small>${ad}</small></div>`;
  const tr = Object.entries(h.tur).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${esc(AD[k] || k)} ${n}`).join(' · ');
  return `<div class="pfozet hf">${t(h.kay, 'kayıt')}${t(h.not, 'müşteri notu')}${t(h.gos, 'gösterim')}${t(h.link, 'portföy linki')}</div>
    ${tr ? `<p class="not">${tr}</p>` : '<p class="not">Bu hafta henüz kayıt yok.</p>'}
    ${h.link ? `<p class="not">Gönderilen ${h.link} linkten ${h.bakan} tanesi açıldı.</p>` : ''}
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
  return `<section class="kart hfkart"><div class="sb"><h2>Haftan: ${pfGun(h.bas)} – ${pfGun(h.bit)}</h2><button class="link" data-git="hafta">Aç</button></div>${hfIcerik(h)}</section>`;
}
const HF_IK = {
  tik: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  takvim: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  sessiz: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2.5"/>',
  yetki: '<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  ok: '<path d="M9 6l6 6-6 6"/>'
};
const hfSvg = (ad, c) => `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` class="${c}"` : ''}>${HF_IK[ad]}</svg>`;
function vHafta(k) {
  if (!PF.liste) pfYukle(); if (!K.liste) kisiYukle(); if (!TK.liste) tkYukle();
  const h = hfVeri(k);
  const geri = `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>`;
  if (!h) return geri + `<header class="ust"><div><h1>Haftalık özet</h1></div></header>`;
  k = h.k;
  const wk = h.bas, o = ozet(k, wk), og = ozet(k, ekle(wk, -7)), s = sonuc(wk);
  const buHafta = wk === BU();
  const tamam = o.kota.filter(q => q.ok).length;
  const topH = o.kota.reduce((a, q) => a + q.h, 0), topV = o.kota.reduce((a, q) => a + Math.min(q.v, q.h), 0);
  const yuzde = topH ? Math.round(topV / topH * 100) : 0;
  const bugunG = (new Date(Date.now() + 3 * 3600e3).getUTCDay() + 6) % 7, kalan = 6 - bugunG;
  const durum = !buHafta ? 'Hafta kapandı' : kalan ? kalan + ' gün kaldı' : 'bugün son gün';
  const fark = (a, b, ek) => { const d = a - b; return d > 0 ? `<em class="art">+${sayi(d)}${ek || ''}</em>` : d < 0 ? `<em class="eks">${sayi(d)}${ek || ''}</em>` : '<em>aynı</em>'; };
  const yorum = yuzde >= 100 ? 'Ortak kota tamam. Kategori kotası da tamamlanırsa havuz hakkı gelir.' : yuzde >= 70 ? 'Kotanın büyük kısmı tamam, bitişe az kaldı.' : yuzde >= 40 ? 'Yarı yol geçildi, ritim korunmalı.' : yuzde > 0 ? 'İyi bir başlangıç; her gün küçük bir adım yeter.' : 'Bu hafta henüz kayıt yok; ilk adım bugün atılabilir.';
  /* gün gün şerit: Pzt–Paz kayıt sayısı; aktif gün (etki ve yorum saymaz) dolu */
  const gunSay = {}, aktif = new Set();
  o.r.forEach(x => { const g = gunKey(x.ts); gunSay[g] = (gunSay[g] || 0) + 1; if (x.t !== 'etki' && x.t !== 'yorum') aktif.add(g); });
  const enCok = Math.max(1, ...Object.values(gunSay));
  const gunler = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((ad, i) => {
    const g = ekle(wk, i), n = gunSay[g] || 0, gel = buHafta && i > bugunG, bu = buHafta && i === bugunG;
    return `<div class="hfg${aktif.has(g) ? ' akt' : ''}${gel ? ' gel' : ''}${bu ? ' bu' : ''}"><i><b style="height:${n ? Math.max(14, Math.round(n / enCok * 100)) : 0}%"></b></i><span>${n || (gel ? '' : '0')}</span><small>${ad}</small></div>`;
  }).join('');
  const siraNo = kat => { const i = s.L[kat].findIndex(x => x.k === k); return i < 0 ? 0 : i + 1; };
  const sira = (kat, ad, deger) => { const n = siraNo(kat); return `<button class="hfsr${n === 1 ? ' bir' : n && n <= 3 ? ' ilk' : ''}" data-git="yaris" data-ysek2="${kat}"><i>${n ? n + '.' : '–'}</i><span><small>${ad}</small><b>${deger}</b></span><em>${n ? n + '. sırada' : 'sırada değil'}</em></button>`; };
  const kpi = (ad, v, alt, f) => `<div class="hfk"><small>${ad}</small><b>${v}</b><span>${alt}</span>${f || ''}</div>`;
  const ust = `<section class="kart bvip hfust">
    <div class="hfsol">
      <div class="bvbas">
        <div class="halka bvtop" style="--c:${yuzde >= 100 ? '#22C55E' : '#5B9BFF'}"><svg viewBox="0 0 120 120" role="img" aria-label="Haftalık kota yüzde ${yuzde}"><circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="11"/><circle cx="60" cy="60" r="50" fill="none" stroke="url(#hfgrad)" stroke-width="11" stroke-linecap="round" stroke-opacity="${yuzde ? 1 : 0}" stroke-dasharray="${(yuzde / 100 * 314.16).toFixed(1)} 314.16" transform="rotate(-90 60 60)"/><defs><linearGradient id="hfgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7DD3FC"/><stop offset="1" stop-color="${yuzde >= 100 ? '#22C55E' : '#3B82F6'}"/></linearGradient></defs><text x="60" y="68" text-anchor="middle">${yuzde}</text></svg><span class="bvyuz">%</span></div>
        <div class="bvmetin">
          <small>${haftaYaz(wk)} · ${durum}</small>
          <h2>Disiplin kotası <b>${tamam}/5</b></h2>
          <p>${esc(yorum)}</p>
        </div>
      </div>
      <div class="hfgun" aria-label="Gün gün kayıtlar">${gunler}</div>
      <p class="hfgnot"><i></i>Aktif gün <b>${o.kota[4].v}/${o.kota[4].h}</b><span>Etki araması ve yorum gün saymaz</span></p>
    </div>
    <div class="hfsag">
      <div class="hfkpi">
        ${kpi('Kayıt', o.r.length, 'geçen hafta ' + og.r.length, fark(o.r.length, og.r.length))}
        ${kpi('Üretim puanı', `${o.uretim}<small>/${ESIK}</small>`, 'geçen hafta ' + og.uretim, fark(o.uretim, og.uretim))}
        ${kpi('Aktif gün', `${o.kota[4].v}<small>/5</small>`, 'geçen hafta ' + og.kota[4].v, fark(o.kota[4].v, og.kota[4].v))}
        ${kpi('Kapanış', sayi(o.kapanis), o.surec ? o.surec + ' süreç' : 'geçen hafta ' + sayi(og.kapanis), fark(o.kapanis, og.kapanis))}
      </div>
      <div class="sb"><h2>Yarıştaki yer</h2><button class="link" data-git="yaris">Sıralama ›</button></div>
      <div class="hfsira">
        ${sira('Uretim', 'Üretim', o.uretim + ' puan')}
        ${sira('Portfoy', 'Portföy', o.yetki + ' yetki')}
        ${sira('Islem', 'İşlem', sayi(o.kapanis) + ' kapanış')}
      </div>
    </div>
  </section>`;
  const kotaK = `<section class="kart hfkota"><div class="sb"><h2>Kota durumu</h2><span class="hfroz${tamam === 5 ? ' ok' : ''}">${tamam}/5 tamam</span></div>
    ${o.kota.map(q => { const or = q.h ? Math.min(100, Math.round(q.v / q.h * 100)) : 100; return `<div class="hfq${q.ok ? ' ok' : ''}"><span class="hfqad"><i style="background:${KOTA_RENK[q.id]}"></i>${esc(q.ad)}</span><span class="hfqbar"><b style="width:${or}%;background:${q.ok ? '#16A34A' : KOTA_RENK[q.id]}"></b></span><span class="hfqsay"><span>${q.v}<small>/${q.h}</small></span>${q.ok ? hfSvg('tik', 'hftik') : ''}</span></div>`; }).join('')}
    ${tamam < 5 ? `<p class="not">Kalan: ${o.kota.filter(q => !q.ok).map(q => `${q.h - q.v} ${esc(EK_AD[q.id])}`).join(', ')}.</p>` : '<p class="not">Ortak kota bu hafta tamamlandı.</p>'}
  </section>`;
  const tur = Object.entries(o.c).sort((a, b) => b[1] - a[1]);
  const yapK = `<section class="kart hfyap"><div class="sb"><h2>Bu hafta yapılanlar</h2><span class="hfroz">${o.r.length} kayıt</span></div>
    ${tur.length ? tur.map(([t, n]) => `<div class="hfsat"><span>${esc(AD[t] || t)}</span><b>${n}</b><em>${PUAN[t] ? '+' + PUAN[t] * n + ' puan' : t === 'yetki' ? 'Portföy' : (t === 'kapanis' || t === 'kapora_iste' || t === 'kira_masasi') ? 'İşlem' : ['musteri', 'story', 'icerik', 'fsbo'].includes(t) ? 'kota' : 'kayıt'}</em></div>`).join('') : '<p class="not">Bu hafta henüz kayıt yok.</p>'}
    ${h.bekleyen ? `<p class="not hfbek">${h.bekleyen} kayıt belge kontrolü bekliyor; kontrol bitince puanı yazılır.</p>` : ''}
  </section>`;
  const mpK = `<section class="kart hfmp"><h2>Müşteri ve portföy</h2>
    <div class="hfmpiz">
      <div><b>${h.not}</b><small>müşteri notu</small></div>
      <div><b>${h.gos}</b><small>gösterim</small></div>
      <div><b>${h.link}</b><small>portföy linki${h.link ? ` · <em>${h.bakan} açıldı</em>` : ''}</small></div>
      <div><b>${h.ranv}</b><small>takvim randevusu</small></div>
    </div>
  </section>`;
  const satir = (ik, n, ad, git, alt) => `<button class="hfgel" data-git="${git}"><span class="hfgik">${hfSvg(ik)}</span><span class="hfgm"><b>${n} ${ad}</b>${alt ? `<small>${alt}</small>` : ''}</span>${hfSvg('ok', 'hfok')}</button>`;
  const gelK = `<section class="kart hfgelk"><div class="sb"><h2>Önümüzdeki 7 gün</h2><span class="hfroz">${pfGun(bugunYmd())} – ${pfGun(ekle(bugunYmd(), 7))}</span></div>
    ${satir('takvim', h.gelen.length, 'randevu', 'takvimim', h.gelen.slice(0, 3).map(r => esc(pfGun(r.tarih) + (r.saat ? ' ' + r.saat : '') + ' · ' + r.baslik)).join('<br>'))}
    ${satir('tel', h.ara, 'müşterinin arama günü geliyor', 'kisi')}
    ${satir('sessiz', h.sessiz, 'müşteri 14+ gündür sessiz', 'kisi')}
    ${h.yetki.length ? satir('yetki', h.yetki.length, 'yetki 14 gün içinde bitiyor', 'portfoy', h.yetki.slice(0, 2).map(p => esc(pfKisaAdres(p.adres))).join('<br>')) : ''}
  </section>`;
  return `${geri}
  <header class="ust"><div><div class="alt">${buHafta ? 'Bu hafta' : 'Geçen hafta'} · pazartesiden pazara</div><h1>Haftalık özet</h1></div></header>
  ${ust}
  <div class="hfkol">${kotaK}${yapK}</div>
  <div class="hfkol">${mpK}${gelK}</div>`;
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.uygor) { const s = uyGorOku(); s.add(b.dataset.uygor); uyGorYaz(s); ciz(); }
});
