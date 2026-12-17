/* Doğuş Cep · Atanan müşteri dönüşümü (Umut 16.12: "benim için önemli olan ofisin atadığı müşterileri yetkiye ve
   kapanışa çevirme oranı, bu mutlaka olmalı").
   Atanan = Müşteri Takip'te ofis kanalından açılan kayıt (site formu, 0216 WhatsApp, nöbet, ofis yönlendirmesi).
   Yetki = Alınan Yetkiler'de aynı danışmanın, müşteri adı/telefonu tutan ya da danışmanın bağladığı yetkisi.
   Kapanış = KAPANIŞ FORMU 2026'da (satılık/kiralık ayrı, ciro = hizmet bedeli; atanan başına ciro = ciro / atanan) sahip/alıcı telefonu atanan müşterinin telefonuyla aynı olan kapanış.
   Yönetici ekranı (Uygulamalar › Yönetim › Atanan müşteri dönüşümü, sekme 'atdon'): yalnız Umut ve Makbule.
   Sıralama yalnız 9 danışman arasında; Umut ve Makbule sayılmaz. Danışman yalnız kendi rakamını görür.
   Sunucu: danisman-takip CepDonusum.js (action cepDonusum). */
const DN = { v: null, t: 0, yuk: false, hata: '', donem: 'yil', kisi: '', tur: '' };
const DN_YON_ID = ['umut', 'makbule'];
const DN_DANISMAN = ['aysegul_alpay', 'aysun', 'evsen', 'gamze', 'gizem', 'irem', 'ismet', 'orhan', 'ozlem_varol'];
const DN_AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const dnYetkili = () => !!(CO() && CO().isAdmin && DN_YON_ID.includes(CO().id));
const dnYuzde = (a, b) => b ? '%' + (Math.round(a * 1000 / b) / 10).toLocaleString('tr-TR') : '–';
const dnTL = n => n >= 1e6 ? (Math.round(n / 1e5) / 10).toLocaleString('tr-TR') + ' mn TL' : n >= 1e3 ? Math.round(n / 1e3).toLocaleString('tr-TR') + ' bin TL' : (n || 0).toLocaleString('tr-TR') + ' TL';
const dnGun = s => { const p = String(s || '').slice(0, 10).split('-'); return p.length === 3 ? `${+p[2]} ${DN_AY[+p[1] - 1]}` : ''; };
const dnFark = (a, b) => Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 864e5));
function dnDonemde(x) {
  if (DN.donem === 'yil') return true;
  const bugun = new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
  if (DN.donem === 'ay') return x.t.slice(0, 7) === bugun.slice(0, 7);
  return Date.parse(bugun) - Date.parse(x.t) <= 90 * 864e5;
}
async function dnYukle(zorla) {
  if (!dnYetkili() || S.goz || DN.yuk) return;
  if (!zorla && DN.v && Date.now() - DN.t < 120000) return;
  DN.yuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepDonusum', { islem: 'yonetici', zorla: zorla ? 1 : '' }); if (r && r.success) { DN.v = r; DN.t = Date.now(); DN.hata = ''; } else DN.hata = (r && r.error) || 'Veri alınamadı.'; }
  catch (e) { DN.hata = 'Bağlantı hatası, yenileyin.'; }
  DN.yuk = false; if (S.sekme === 'atdon') ciz();
}
/* Bir listenin özet sayıları */
const dnK = x => !!x.k && (!DN.tur || x.kt === DN.tur);   // Umut 16.12: "satılık kiralık ayır"
function dnSay(L) {
  const mulk = L.filter(x => x.tip === 'Mülk sahibi').length, y = L.filter(x => x.y).length, K = L.filter(dnK);
  const ks = L.filter(x => x.k && x.kt === 'Satılık'), kk = L.filter(x => x.k && x.kt === 'Kiralık'), top = a => a.reduce((t, x) => t + (x.hb || 0), 0);
  return { n: L.length, mulk, y, k: K.length, hb: top(K), ks: ks.length, kk: kk.length, hbS: top(ks), hbK: top(kk), islS: ks.reduce((t, x) => t + (x.ki || 1), 0) };
}
const dnKisiBasi = s => s.n ? dnTL(Math.round(s.hb / s.n)) : '–';
function vDonusum() {
  if (!dnYetkili() || S.goz) return `<header class="ust"><div><h1>Atanan müşteri dönüşümü</h1></div></header><section class="kart"><p class="not">Bu ekran yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!DN.v && !DN.yuk && !DN.hata) setTimeout(dnYukle, 0);
  const V = DN.v, T = V ? V.liste.filter(dnDonemde) : [], B = V ? (V.bekleyen || []).filter(dnDonemde) : [];
  const s = dnSay(T);
  const donemAd = { ay: 'Bu ay', '3ay': 'Son 3 ay', yil: '2026' }[DN.donem];
  const kutu = [[s.n, 'Atanan müşteri', ''], [s.y, 'Yetkiye dönen', dnYuzde(s.y, s.n)], [s.k, 'Kapanışa dönen', `${dnYuzde(s.k, s.n)}${DN.tur ? '' : ` · ${s.ks} satılık, ${s.kk} kiralık`}`], [dnTL(s.hb), DN.tur ? DN.tur + ' ciro' : 'Ciro (hizmet bedeli)', `atanan başına ${dnKisiBasi(s)}`]];
  const hero = `<section class="kart mthero bvip dnhero">
    <div class="mthbas"><div><small>Ofis müşterileri · RE/MAX Doğuş</small><h1>Atanan müşteri dönüşümü</h1><p class="mtnob">Site formu, 0216 WhatsApp ve ofis nöbetinden danışmana verilen müşteriler: yetkiye ve kapanışa dönen</p></div>
    <button class="mtyen${DN.yuk ? ' don' : ''}" data-dnyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${V ? `<div class="mthsay dnsay">${kutu.map(([n, a, e], i) => `<div${i === 2 ? ' class="y"' : ''}><b>${n}</b><span>${a}</span>${e ? `<em>${e}</em>` : ''}</div>`).join('')}</div>` : '<div class="mthsay iskelet"><i></i><i></i></div>'}
    ${DN.hata ? `<p class="mthata">${esc(DN.hata)}</p>` : ''}</section>`;
  const seg = `<nav class="mtseg dnseg" role="tablist">${[['ay', 'Bu ay'], ['3ay', 'Son 3 ay'], ['yil', '2026']].map(([id, ad]) => `<button role="tab" data-dndonem="${id}" aria-selected="${DN.donem === id}"><span>${ad}</span></button>`).join('')}</nav>`;
  const turf = `<div class="kycip dntur" role="radiogroup" aria-label="Kapanış türü">${[['', 'Satılık + kiralık'], ['Satılık', 'Satılık'], ['Kiralık', 'Kiralık']].map(([v, a]) => `<button type="button" role="radio" aria-checked="${DN.tur === v}" data-dntur="${v}">${a}</button>`).join('')}</div>`;
  if (!V) return hero + seg + '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>';

  /* Huni */
  const adim = [[s.n, 'Atanan müşteri', 'ofisin verdiği tüm müşteriler', 100],
    [s.mulk, 'Mülk sahibi', 'yetki alınabilecek olanlar', s.n ? s.mulk * 100 / s.n : 0],
    [s.y, 'Yetki alındı', `mülk sahiplerinin ${dnYuzde(s.y, s.mulk)}`, s.n ? s.y * 100 / s.n : 0],
    [s.k, 'Kapanış', `atananların ${dnYuzde(s.k, s.n)}`, s.n ? s.k * 100 / s.n : 0]];
  const huni = `<section class="kart dnhuni"><div class="sb"><h2>Dönüşüm hunisi</h2><small class="dnalt">${donemAd} · atama tarihine göre</small></div>
    ${adim.map(([n, a, e, w], i) => `<div class="dnadim"><div class="dnadb"><b class="num">${n}</b><div><span>${a}</span><small>${e}</small></div></div><div class="dnbar"><i class="a${i}" style="width:${Math.max(n ? 2.5 : 0, w).toFixed(1)}%"></i></div></div>`).join('')}
    <div class="dnsk">${[['Satılık', s.ks, s.islS, s.hbS], ['Kiralık', s.kk, s.kk, s.hbK]].map(([a, m, isl, hb]) => `<div class="${a === 'Satılık' ? 's' : 'k'}"><small>${a}</small><b>${dnTL(hb)}</b><span>${m} müşteri${isl > m ? ` · ${isl} işlem` : ''} · atanan başına ${s.n ? dnTL(Math.round(hb / s.n)) : '–'}</span></div>`).join('')}</div></section>`;

  const bekle = B.length ? `<section class="kart dnbekle"><div class="dnbik" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 8v5M12 16.5v.5M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg></div>
    <div class="f"><b>${B.length} müşteri danışmana verilmedi</b><small>Ofis nöbetinde gelip Umut Bey'in listesinde kalanlar (${donemAd.toLocaleLowerCase('tr')}). Bunlar dönüşüm oranına girmez.</small></div>
    <button type="button" class="dnbtn" data-ac="talepmasa">Talep Masası</button></section>` : '';

  /* Danışman tablosu: yalnız 9 danışman */
  /* Umut 17.12: kural — işlem ve ciro kapanışı yapanın hanesine; sıralama işlem sayısına, ciro yanında */
  const kim = x => x.kd || x.d, isl = a => a.reduce((t, x) => t + (x.ki || 1), 0), cir = a => a.reduce((t, x) => t + (x.hb || 0), 0);
  const D = DN_DANISMAN.map(id => { const L = T.filter(x => x.d === id), Kp = T.filter(x => dnK(x) && kim(x) === id);
    return { id, ...dnSay(L), k: Kp.length, isl: isl(Kp), hb: cir(Kp), kendi: Kp.filter(x => x.d === id).length, baska: L.filter(x => dnK(x) && kim(x) !== id).map(x => kim(x)) }; })
    .sort((a, b) => (b.isl - a.isl) || (b.hb - a.hb) || (b.y - a.y) || (b.n - a.n));
  const enCok = Math.max(1, ...D.map(x => x.n));
  const dsat = x => `<button type="button" class="dnsat${DN.kisi === x.id ? ' sec' : ''}" data-dnkisi="${x.id}">
      <div class="dnkim">${FOTO(x.id)}<div class="f"><b>${esc(KISA(x.id))}</b><small>${x.n ? `${x.mulk} mülk sahibi` : 'atama yok'}</small></div></div>
      <div class="dnhuc"><b class="num">${x.n}</b><i class="dnmini"><i style="width:${x.n * 100 / enCok}%"></i></i></div>
      <div class="dnhuc"><b class="num">${x.y}</b><small>${x.mulk ? dnYuzde(x.y, x.mulk) : '–'}</small></div>
      <div class="dnhuc"><b class="num">${x.isl}</b><small>${x.n ? dnYuzde(x.kendi, x.n) : '–'}</small>${x.baska.length ? `<small class="dnbk">+${x.baska.length} ${esc(KISA(x.baska[0]))} kapattı</small>` : ''}</div>
      <div class="dnhuc dnhb"><b>${x.hb ? dnTL(x.hb) : '–'}</b>${x.hb ? `<small>atanan başına ${x.n ? dnTL(Math.round(x.hb / x.n)) : '–'}</small>` : ''}</div></button>`;
  const dtab = `<section class="kart dntab"><div class="sb"><h2>Danışmana göre</h2><small class="dnalt">9 danışman · işlem sayısına göre sıralı · işlem ve ciro kapanışı yapanın hanesine</small></div>
    <div class="dnbas" aria-hidden="true"><span>Danışman</span><span>Atanan</span><span>Yetki</span><span>İşlem</span><span>Ciro</span></div>
    ${D.map(dsat).join('')}</section>`;

  /* Ay ay */
  const aylar = [...new Set(V.liste.map(x => x.t.slice(0, 7)))].sort().filter(a => T.some(x => x.t.slice(0, 7) === a));
  const enAy = Math.max(1, ...aylar.map(a => T.filter(x => x.t.slice(0, 7) === a).length));
  const atab = `<section class="kart dnay"><div class="sb"><h2>Ay ay</h2><small class="dnalt">atandığı ay</small></div>
    <div class="dnaylar">${aylar.map(a => { const z = dnSay(T.filter(x => x.t.slice(0, 7) === a));
      return `<div class="dnayk"><div class="dnsut"><i class="n" style="height:${z.n * 100 / enAy}%"><em>${z.n}</em></i><i class="y" style="height:${z.y ? Math.max(4, z.y * 100 / enAy) : 0}%"></i><i class="k" style="height:${z.k ? Math.max(4, z.k * 100 / enAy) : 0}%"></i></div>
        <b>${DN_AY[+a.slice(5, 7) - 1]}</b><small>${z.y} yetki · ${z.k} kapanış</small><span class="dnor">${dnYuzde(z.k, z.n)}</span></div>`; }).join('')}</div>
    <div class="dnlej"><span><i class="n"></i>Atanan</span><span><i class="y"></i>Yetki</span><span><i class="k"></i>Kapanış</span></div></section>`;

  /* Dönüşen müşteriler */
  const Dn = T.filter(x => (DN.tur ? dnK(x) : (x.y || x.k)) && (!DN.kisi || x.d === DN.kisi)).sort((a, b) => ((b.k || b.y) > (a.k || a.y) ? 1 : -1));
  const msat = x => `<div class="dnmsat">
      <div class="dnkim">${FOTO(x.d)}<div class="f"><b>${esc(x.ad || 'Müşteri')}</b><small>${esc(KISA(x.d))} · ${esc(x.tip)}</small></div></div>
      <ol class="dnyol">
        <li class="ok"><small>Atandı</small><b>${dnGun(x.t)}</b></li>
        <li class="${x.y ? 'ok' : 'bos'}"><small>Yetki</small><b>${x.y ? dnGun(x.y) : '–'}</b>${x.y ? `<em>${dnFark(x.t, x.y)} gün</em>` : ''}</li>
        <li class="${x.k ? 'ok k' : 'bos'}"><small>${x.kt ? esc(x.kt) : 'Kapanış'}</small><b>${x.k ? dnGun(x.k) : 'bekliyor'}</b>${x.k ? `<em>${dnFark(x.t, x.k)} gün</em>` : ''}</li>
      </ol>
      <div class="dnmhb">${x.hb ? `<b>${dnTL(x.hb)}</b>${x.ki > 1 ? `<small class="dnisl">${x.ki} işlem</small>` : ''}` : ''}${x.kd && x.kd !== x.d ? `<small>kapanışı ${esc(KISA(x.kd))} yaptı</small>` : ''}</div></div>`;
  const mlist = `<section class="kart dnmus"><div class="sb"><h2>${DN.kisi ? esc(KISA(DN.kisi)) + ' · dönüşen müşteriler' : 'Dönüşen müşteriler'}</h2><b class="num">${Dn.length}</b></div>
    ${DN.kisi ? '<button type="button" class="dntemiz" data-dnkisi="">Tüm danışmanlar</button>' : ''}
    ${Dn.length ? Dn.map(msat).join('') : '<p class="not">Bu dönemde yetkiye ya da kapanışa dönen atanan müşteri yok.</p>'}</section>`;

  const nasil = `<section class="kart dnnasil"><h2>Nasıl ölçülüyor</h2>
    <div class="dnnm"><b>Atanan</b><span>1 Ocak 2027'den itibaren yalnız Cep'teki "Müşteri ver" ekranından verilen müşteri. Aynı numara bir kez sayılır.</span></div>
    <div class="dnnm"><b>Kapanış</b><span>Kapanış formundaki mal sahibi ya da alıcı telefonu, atanan müşterinin telefonuyla aynıysa kendiliğinden eşleşir. Süre sınırı yoktur.</span></div>
    <div class="dnnm"><b>Hak</b><span>İşlem ve ciro kapanışı yapan danışmanın hanesine yazılır; müşteriyi alan danışmanın satırında da "kapattı" notu görünür. Sıralama işlem sayısına göredir, ciro yanında gösterilir.</span></div>
    <div class="dnnm"><b>Yetki</b><span>Yetki belgesindeki mal sahibi adı ya da telefonu tutarsa kendiliğinden eşleşir; tutmazsa danışmana Cep'te tek soru gelir: "Bu yetki ofisin verdiği müşterilerinizden biri mi?"</span></div>
    <div class="dnnm"><b>Şeffaflık</b><span>Her danışman kendi listesini satır satır görür, ay sonuna kadar itiraz eder; ay raporu sonra kilitlenir.</span></div>
    <small class="dnalt">Son güncelleme ${V.guncel ? esc(new Date(V.guncel).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) : ''}</small></section>`;

  return hero + seg + turf + `<div class="dnizgara"><div class="dnsol">${huni}${bekle}${atab}</div><div class="dnsag">${dtab}${mlist}${nasil}</div></div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-dndonem],[data-dnkisi],[data-dnyenile],[data-dntur]'); if (!t || S.sekme !== 'atdon') return;
  if (t.dataset.dndonem) DN.donem = t.dataset.dndonem;
  else if (t.dataset.dntur !== undefined) DN.tur = t.dataset.dntur;
  else if (t.dataset.dnkisi !== undefined) DN.kisi = DN.kisi === t.dataset.dnkisi ? '' : t.dataset.dnkisi;
  else if (t.dataset.dnyenile) { dnYukle(true); return; }
  ciz();
});
