/* Doğuş Cep · Finans Paneli (Umut 15.12 "her şey Cep'in kendi ekranı olsun"; ilk sıra yavaş açılanlar).
   Eskiden Apps Script sayfası çerçevede açılıyordu (Google hesabı ile, sayfa + kum havuzu + veri, art arda sunucu turu).
   Artık Cep'in kendi ekranı: son veri telefonda saklı, ekran anında çizilir, tazesi tek istekle arkadan gelir.
   Eski panelin bütün işleri burada: Özet, Faturalar (Paraşüt; arama, süzgeç, sıralama, Excel), Aylık (grafik, kategori
   ayrıntısı), Gelir (kapanışlardan), Sabit giderler, Borçlar (Yangın/Pahalı/Ucuz, ödeme kaydı, yeni borç), Kurlar.
   Yalnız yönetici (Umut, Makbule). Veri aynı tablo (ofis-finans-paneli doPost, Cep oturumuyla). */
const FN_API = 'https://script.google.com/macros/s/AKfycby5Di9UF9u2EQtIxliP7k0e0MI1tNB8zEwhzMx39lZzcKNElHUVO__6OAFaw00Wr8Lc/exec';
const FNV = 'cep_finans_v1';
const FN = { seg: 'ozet', d: null, t: 0, yuk: false, hata: '', bf: 'all', odeme: null, borcForm: false, kay: false,
  f: { q: '', k: '', kat: '', o: '', t1: '', t2: '', m1: '', m2: '', s: 't-', limit: 150, acik: false }, a: { yil: '', tur: 'brut', ay: null }, r: { yil: '', ay: null, form: false } };
const FN_AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const FN_KAT = { YANGIN: ['Yangın', '#DC2626', 'İcra, ödeme emri, gecikme ya da aylık faiz %4 ve üstü'], PAHALI: ['Pahalı', '#D97706', 'Aylık faiz %2,5–4'], UCUZ: ['Ucuz', '#059669', 'Aylık faiz %2,5 altı'] };
const FN_OD = { paid: ['Ödendi', '#059669'], unpaid: ['Ödenmedi', '#DC2626'], partially_paid: ['Kısmi ödendi', '#B45309'], overdue: ['Gecikmiş', '#DC2626'] };
const FN_SEG = [['ozet', 'Özet'], ['fatura', 'Faturalar'], ['aylik', 'Aylık'], ['gelir', 'Gelir'], ['gider', 'Giderler'], ['reklam', 'Reklam'], ['borc', 'Borçlar'], ['kur', 'Kurlar']];
const FN_TUR = ['BANKA', 'ELDEN NAKİT', 'MUHASEBE', 'AİDAT', 'İŞLEMDEN', 'DİĞER'];
const FN_PB = ['TL', 'USD', 'EUR', 'GBP', 'GR', 'CYR', 'YRM', 'TAM', 'CMH'];
const FN_DURUM = ['Yok', 'Gecikme Var', 'İcra/Haciz', 'Ödeme Emri'];

/* Umut 15.12: "finans ekranına ben ve Makbule'den başka kimse ulaşamasın" (sunucu da aynı listeyi denetler) */
const FN_YETKILI = ['umut', 'makbule'];
const fnYetkili = () => !!(CO() && CO().isAdmin && FN_YETKILI.includes(CO().id));
const fnTL = v => { const n = Math.round(Number(v) || 0); return (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('tr-TR') + ' TL'; };
const fnSay = (v, d) => (Number(v) || 0).toLocaleString('tr-TR', { maximumFractionDigits: d || 0 });
const fnPara = (v, pb) => pb === 'TL' ? fnTL(v) : fnSay(v, 2) + ' ' + esc(pb);
const fnAyAd = ym => { const m = String(ym || '').match(/^(\d{4})-(\d{2})/); return m ? FN_AY[+m[2] - 1] + ' ' + m[1] : esc(ym); };
const fnOku = v => { const n = parseFloat(String(v ?? '').replace(/\./g, '').replace(',', '.')); return isNaN(n) ? NaN : n; };
const fnTR = s => String(s || '').toLocaleLowerCase('tr');

async function fnApi(fn, a) {
  const r = await fetch(FN_API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ fn, t: CO().token, a: a || {} }) });
  return r.json();
}
function fnOnbellek() {
  if (FN.d || !CO()) return;
  try { const c = JSON.parse(localStorage.getItem(FNV)); if (c && c.id === CO().id && Date.now() - c.t < 7 * 864e5) { FN.d = c.v; FN.t = 0; } } catch (e) {}
}
async function fnYukle(zorla) {
  if (!fnYetkili() || FN.yuk) return;
  if (!zorla && FN.d && Date.now() - FN.t < 60000) return;
  FN.yuk = true; if (S.sekme === 'fin') fnCiz();
  try {
    const r = await fnApi('hepsi');
    if (r && r.ok) { FN.d = r; FN.t = Date.now(); FN.hata = ''; try { localStorage.setItem(FNV, JSON.stringify({ id: CO().id, t: FN.t, v: r })); } catch (e) {} }
    else FN.hata = (r && r.hata) || 'Veri alınamadı.';
  } catch (e) { FN.hata = 'Bağlantı yok. Telefondaki son veri gösteriliyor.'; }
  FN.yuk = false;
  if (S.sekme === 'fin') fnCiz();
}
/* Yazarken ekran baştan çizilmesin: arama/süzgeç kutusundayken yalnız sonuç bölümü tazelenir */
function fnCiz() {
  const odak = document.activeElement;
  if (odak && /^(INPUT|TEXTAREA|SELECT)$/.test(odak.tagName) && odak.closest('#uyg')) { const l = $('#fnSonuc'); if (l && FN.seg === 'fatura') { l.innerHTML = fnFatSonuc(); return; } if (FN.seg !== 'fatura') return; }
  ciz();
}
/* Girişten sonra boşta veri ısıtılır: Finans açılınca beklenmez */
setTimeout(() => { const f = () => { if (fnYetkili() && !S.goz) { fnOnbellek(); fnYukle(); } }; (window.requestIdleCallback || (g => setTimeout(g, 1500)))(f, { timeout: 6000 }); }, 4000);

/* ---------- ana ekran ---------- */
function vFinans() {
  if (!fnYetkili() || S.goz) return `<header class="ust"><div><h1>Finans</h1></div></header><section class="kart"><p class="not">Finans paneli yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (FN.uid !== CO().id) { Object.assign(FN, { uid: CO().id, d: null, t: 0, hata: '', odeme: null, borcForm: false }); }
  fnOnbellek(); fnYukle();
  const ic = !FN.d ? '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section><section class="kart"><div class="iskelet"><i></i><i class="h"></i></div></section>'
    : FN.seg === 'fatura' ? fnFatura() : FN.seg === 'aylik' ? fnAylik() : FN.seg === 'gelir' ? fnGelir() : FN.seg === 'gider' ? fnGider() : FN.seg === 'reklam' ? fnReklam() : FN.seg === 'borc' ? fnBorc() : FN.seg === 'kur' ? fnKur() : fnOzet();
  return `${fnHero()}
  <nav class="mtseg fnseg" role="tablist">${FN_SEG.map(([id, ad]) => `<button role="tab" data-fnseg="${id}" aria-selected="${FN.seg === id}"><span>${ad}</span></button>`).join('')}</nav>
  ${ic}
  <div class="mtklasik"><button class="link" data-fneski="1">Klasik görünümü aç</button><small>Eski Finans Paneli sayfası, aynı veri (Google hesabıyla)</small></div>`;
}
function fnHero() {
  const d = FN.d && FN.d.dashboard;
  const say = d ? [[fnTL(d.toplamBorc), 'Toplam borç', d.borcSayisi + ' aktif borç', 'k'], [fnTL(d.buAyNet), 'Bu ay net', d.buAyKapanis + ' kapanış', d.buAyNet >= 0 ? 'y' : 'k'],
    [fnTL(d.odemeGucu), 'Aylık ödeme gücü', 'ortalama netin %70\'i', ''], [d.tahminiAy + ' ay', 'Borç bitiş tahmini', '≈ ' + fnSay(d.tahminiAy / 12, 1) + ' yıl', '']] : [];
  const top = d ? (d.yanginTutar + d.pahaliTutar + d.ucuzTutar) || 1 : 1;
  return `<section class="kart mthero bvip fnhero">
    <div class="mthbas"><div><small>Finans · RE/MAX Doğuş</small><h1>Ofisin parası</h1>${FN.t ? `<p class="mtnob fnzam">Son güncelleme ${new Date(FN.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</p>` : FN.d ? '<p class="mtnob fnzam">Telefondaki son veri</p>' : ''}</div>
    <button class="mtyen${FN.yuk ? ' don' : ''}" data-fnyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${!d ? '<div class="mthsay iskelet"><i></i><i></i></div>' : `<div class="mthsay fnsay">${say.map(([n, a, alt, r]) => `<div class="${r}"><b>${n}</b><span>${a}</span><em>${alt}</em></div>`).join('')}</div>
    <div class="mthdag" role="img" aria-label="Borç dağılımı">${Object.keys(FN_KAT).map(k => { const v = d[k.toLowerCase() + 'Tutar']; return v ? `<span style="flex:${v};background:${FN_KAT[k][1]}" title="${FN_KAT[k][0]} ${fnTL(v)}"></span>` : ''; }).join('')}</div>
    <div class="mthlej">${Object.keys(FN_KAT).map(k => `<span><i style="background:${FN_KAT[k][1]}"></i>${FN_KAT[k][0]} <b>${d[k.toLowerCase() + 'Sayisi']}</b></span>`).join('')}<small>borç · %${Math.round(d.yanginTutar / top * 100)} yangın</small></div>`}
    ${FN.hata ? `<p class="mthata">${esc(FN.hata)}</p>` : ''}
  </section>`;
}
const fnSatir = (ad, deger, alt, renk) => `<div class="fnsat"><span>${ad}${alt ? `<small>${alt}</small>` : ''}</span><b${renk ? ` style="color:${renk}"` : ''}>${deger}</b></div>`;
const fnCubuk = (oran, renk) => `<div class="fncub"><i style="width:${Math.max(2, Math.min(100, Math.round(oran * 100)))}%;background:${renk}"></i></div>`;

/* ---------- Özet ---------- */
function fnOzet() {
  const d = FN.d.dashboard, top = d.toplamBorc || 1, ay = d.aylar || [];
  const tKap = ay.reduce((s, a) => s + a.kapanisSayisi, 0), tGel = ay.reduce((s, a) => s + a.toplamGelir, 0), tGid = ay.reduce((s, a) => s + a.sabitGider, 0), tNet = ay.reduce((s, a) => s + a.netKar, 0);
  const mx = Math.max(1, ...ay.map(a => Math.max(a.toplamGelir, a.sabitGider)));
  return `<div class="fnizgara">
  <section class="kart"><div class="sb"><h2>Borç kategorileri</h2><button class="link" data-fnseg="borc">Borçlar</button></div>
    ${Object.keys(FN_KAT).map(k => { const v = d[k.toLowerCase() + 'Tutar']; return `<div class="fnkat"><div class="fnsat"><span><i class="fnnok" style="background:${FN_KAT[k][1]}"></i>${FN_KAT[k][0]}<small>${d[k.toLowerCase() + 'Sayisi']} borç · ${FN_KAT[k][2]}</small></span><b>${fnTL(v)}</b></div>${fnCubuk(v / top, FN_KAT[k][1])}</div>`; }).join('')}
  </section>
  <section class="kart"><div class="sb"><h2>Para birimi</h2></div>
    ${[['TL borç', d.tlBorc, '#1652D9'], ['Döviz borç', d.dovizBorc, '#7C3AED'], ['Altın borç', d.altinBorc, '#B7791F']].map(([a, v, r]) => `<div class="fnkat">${fnSatir(a, fnTL(v), '%' + fnSay(v / top * 100, 1))}${fnCubuk(v / top, r)}</div>`).join('')}
    <div class="fnvurgu">${fnSatir('Döviz + altın payı', '%' + fnSay(d.dovizAltinPay, 1), fnTL(d.dovizBorc + d.altinBorc), '#B45309')}</div>
  </section>
  <section class="kart fngenis"><div class="sb"><h2>Son 6 ay gelir – gider</h2><button class="link" data-fnseg="gelir">Ayrıntı</button></div>
    <div class="fnay6">${ay.map(a => `<div class="fnay"><div class="fnayb"><i class="g" style="height:${Math.round(a.toplamGelir / mx * 100)}%" title="Gelir ${fnTL(a.toplamGelir)}"></i><i class="r" style="height:${Math.round(a.sabitGider / mx * 100)}%" title="Gider ${fnTL(a.sabitGider)}"></i></div><small>${fnAyAd(a.ay).slice(0, 3)}</small><b style="color:${a.netKar >= 0 ? '#059669' : '#DC2626'}">${fnKisa(a.netKar)}</b></div>`).join('') || '<p class="not">Bu yıl kapanış yok.</p>'}</div>
    <div class="fnlej"><span><i class="g"></i>Gelir (ofis payı)</span><span><i class="r"></i>Sabit gider</span></div>
    <div class="fntop">${fnSatir('Toplam', (tNet >= 0 ? '+' : '') + fnTL(tNet), tKap + ' kapanış · gelir ' + fnTL(tGel) + ' · gider ' + fnTL(tGid), tNet >= 0 ? '#059669' : '#DC2626')}</div>
  </section>
  <section class="kart"><div class="sb"><h2>Aylık ortalama</h2></div>
    ${fnSatir('Ortalama aylık gelir', fnTL(d.ortalamaGelir))}${fnSatir('Ortalama aylık net', fnTL(d.ortalamaNet), '', d.ortalamaNet >= 0 ? '#059669' : '#DC2626')}${fnSatir('Sabit aylık gider', fnTL(d.sabitGider), '', '#DC2626')}
    ${FN.d.kapanisHata ? `<p class="not" style="color:#B45309">Kapanış formu okunamadı: ${esc(FN.d.kapanisHata)}</p>` : ''}
  </section></div>`;
}
const fnKisa = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1e6 ? s + fnSay(a / 1e6, 1) + ' Mn' : a >= 1e3 ? s + fnSay(a / 1e3, 0) + ' B' : s + fnSay(a); };

/* ---------- Faturalar (Paraşüt özeti) ---------- */
function fnFatGor() {
  const F = FN.d.fatura || [], f = FN.f, q = fnTR(f.q).split(/\s+/).filter(Boolean), m1 = fnOku(f.m1), m2 = fnOku(f.m2);
  const bugun = bugunYmd();
  const L = F.filter(r => {
    if (f.k && r[0] !== f.k) return false;
    if (f.kat && r[11] !== f.kat) return false;
    if (f.o === 'overdue') { if (r[12] === 'paid' || !r[3] || r[3] >= bugun) return false; } else if (f.o && r[12] !== f.o) return false;
    if (f.t1 && r[2] < f.t1) return false; if (f.t2 && r[2] > f.t2) return false;
    if (!isNaN(m1) && r[9] < m1) return false; if (!isNaN(m2) && r[9] > m2) return false;
    if (q.length) { const h = fnTR([r[4], r[5], r[6], r[11]].join(' ')); for (const x of q) if (!h.includes(x)) return false; }
    return true;
  });
  const s = f.s;
  L.sort((a, b) => s[0] === 't' ? (s[1] === '-' ? b[2].localeCompare(a[2]) : a[2].localeCompare(b[2])) : (s[1] === '-' ? b[9] - a[9] : a[9] - b[9]));
  return L;
}
function fnFatura() {
  const F = FN.d.fatura || [], f = FN.f;
  if (!F.length) return '<section class="kart"><p class="not">Fatura özeti henüz yüklenmedi (Paraşüt senkronu bekleniyor).</p></section>';
  const kats = [...new Set(F.map(r => r[11]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'));
  const sec = (id, ops, v) => `<select data-fnf="${id}">${ops.map(([k, a]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select>`;
  const filtreSay = ['k', 'kat', 'o', 't1', 't2', 'm1', 'm2'].filter(k => f[k]).length;
  return `<section class="kart fnfat">
    <label class="mtara">${MT_IK.ara}<input type="search" data-fnf="q" value="${esc(f.q)}" placeholder="Kişi, açıklama, fatura no, kategori" data-tl="0" autocomplete="off"></label>
    <details class="fnsuz"${f.acik || filtreSay ? ' open' : ''}><summary data-fnsuz="1">Süzgeçler${filtreSay ? ` <span>${filtreSay}</span>` : ''}</summary>
      <div class="fnsuzic">
        ${sec('k', [['', 'Satış + gider'], ['S', 'Yalnız satış (gelir)'], ['G', 'Yalnız gider']], f.k)}
        ${sec('kat', [['', 'Tüm kategoriler']].concat(kats.map(k => [k, k])), f.kat)}
        ${sec('o', [['', 'Ödeme: hepsi'], ['paid', 'Ödenmiş'], ['unpaid', 'Ödenmemiş'], ['partially_paid', 'Kısmi'], ['overdue', 'Gecikmiş']], f.o)}
        ${sec('s', [['t-', 'Yeni → eski'], ['t+', 'Eski → yeni'], ['m-', 'Tutar ↓'], ['m+', 'Tutar ↑']], f.s)}
        <label><span>Başlangıç</span><input type="date" data-fnf="t1" value="${esc(f.t1)}"></label>
        <label><span>Bitiş</span><input type="date" data-fnf="t2" value="${esc(f.t2)}"></label>
        <label><span>En az tutar (TL)</span><input type="text" inputmode="decimal" data-fnf="m1" value="${esc(f.m1)}" data-tl></label>
        <label><span>En çok tutar (TL)</span><input type="text" inputmode="decimal" data-fnf="m2" value="${esc(f.m2)}" data-tl></label>
        <div class="fnsuzbt"><button class="ikincil" data-fntemiz="1">Temizle</button><button class="ikincil" data-fncsv="1">Excel'e indir (CSV)</button></div>
      </div></details>
  </section>
  <div id="fnSonuc">${fnFatSonuc()}</div>`;
}
function fnFatSonuc() {
  const L = fnFatGor(); let gel = 0, gid = 0, acik = 0;
  L.forEach(r => { if (r[0] === 'S') { gel += r[9]; if (r[12] !== 'paid') acik += r[13] || r[9]; } else gid += r[9]; });
  const lim = FN.f.limit;
  return `<div class="fnkpi"><div><small>Fatura</small><b>${fnSay(L.length)}</b></div><div class="g"><small>Satış (gelir)</small><b>${fnTL(gel)}</b></div><div class="r"><small>Gider</small><b>${fnTL(gid)}</b></div><div><small>Fark</small><b>${fnTL(gel - gid)}</b></div><div class="r"><small>Tahsil edilmemiş</small><b>${fnTL(acik)}</b></div></div>
  <section class="kart fnliste">${L.slice(0, lim).map(r => {
    const s = r[0] === 'S', od = FN_OD[r[12]] || [r[12], '#6B7689'];
    return `<a class="fnfa" href="${esc(r[14])}" target="_blank" rel="noopener"><span class="fnfik ${s ? 's' : 'g'}">${s ? '↘' : '↗'}</span><span class="fnfo"><b>${esc(r[5] || r[6] || 'Fatura')}</b><small>${TRT(r[2])}${r[4] ? ' · ' + esc(r[4]) : ''}${r[6] && r[5] ? ' · ' + esc(r[6]) : ''}</small>${r[11] ? `<em>${esc(r[11])}</em>` : '<em class="yok">kategorisiz</em>'}</span><span class="fnfs"><b class="${s ? 's' : 'g'}">${s ? '+' : '−'}${r[10] === 'TRL' || !r[10] ? fnTL(r[9]) : fnSay(r[9], 2) + ' ' + esc(r[10])}</b><small style="color:${od[1]}">${esc(od[0])}</small></span></a>`;
  }).join('') || '<p class="not">Sonuç yok.</p>'}
  ${L.length > lim ? `<button class="ikincil fndaha" data-fndaha="1">Kalan ${fnSay(L.length - lim)} faturayı göster</button>` : ''}</section>`;
}
function fnCsv() {
  const s = [['Tarih', 'Tür', 'Taraf', 'Açıklama', 'Fatura No', 'Kategori', 'Net', 'KDV', 'Brüt', 'Para', 'Durum']];
  fnFatGor().forEach(r => s.push([TRT(r[2]), r[0] === 'S' ? 'Satış' : 'Gider', r[5], r[6], r[4], r[11], r[7], r[8], r[9], r[10], (FN_OD[r[12]] || [r[12]])[0]]));
  const csv = '﻿' + s.map(x => x.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(';')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'faturalar.csv'; a.click();
}

/* ---------- Aylık (faturalardan) ---------- */
function fnAylik() {
  const F = FN.d.fatura || [];
  const yillar = [...new Set(F.map(r => String(r[2]).slice(0, 4)).filter(Boolean))].sort().reverse();
  if (!yillar.length) return '<section class="kart"><p class="not">Fatura özeti henüz yüklenmedi.</p></section>';
  if (!FN.a.yil || !yillar.includes(FN.a.yil)) FN.a.yil = yillar[0];
  const yil = FN.a.yil, ix = FN.a.tur === 'net' ? 7 : 9;
  const m = FN_AY.map(() => ({ s: 0, g: 0, acik: 0, n: 0 }));
  F.forEach(r => { if (String(r[2]).slice(0, 4) !== yil) return; const a = parseInt(String(r[2]).slice(5, 7), 10) - 1; if (a < 0 || a > 11) return; m[a].n++; if (r[0] === 'S') { m[a].s += r[ix]; if (r[12] !== 'paid') m[a].acik += (r[13] || r[9]); } else m[a].g += r[ix]; });
  const ts = m.reduce((s, x) => s + x.s, 0), tg = m.reduce((s, x) => s + x.g, 0), ta = m.reduce((s, x) => s + x.acik, 0), mx = Math.max(1, ...m.map(x => Math.max(x.s, x.g)));
  return `<section class="kart fnaylik"><div class="sb"><h2>Aylık gelir – gider</h2><div class="fnsec">
      <select data-fnay="yil">${yillar.map(y => `<option${y === yil ? ' selected' : ''}>${y}</option>`).join('')}</select>
      <select data-fnay="tur"><option value="brut"${FN.a.tur === 'brut' ? ' selected' : ''}>Brüt (KDV dahil)</option><option value="net"${FN.a.tur === 'net' ? ' selected' : ''}>Net (KDV hariç)</option></select></div></div>
    <div class="fnkpi"><div class="g"><small>Gelir</small><b>${fnTL(ts)}</b></div><div class="r"><small>Gider</small><b>${fnTL(tg)}</b></div><div><small>Fark</small><b style="color:${ts - tg < 0 ? '#DC2626' : 'inherit'}">${fnTL(ts - tg)}</b></div><div class="r"><small>Tahsil edilmemiş</small><b>${fnTL(ta)}</b></div></div>
    <div class="fngraf">${m.map((x, i) => `<button class="fngs${FN.a.ay === i ? ' sec' : ''}" data-fnayac="${i}" ${x.n ? '' : 'disabled'} aria-label="${FN_AY[i]}: gelir ${fnTL(x.s)}, gider ${fnTL(x.g)}"><span class="fngb"><i class="g" style="height:${Math.round(x.s / mx * 100)}%"></i><i class="r" style="height:${Math.round(x.g / mx * 100)}%"></i></span><small>${FN_AY[i].slice(0, 3)}</small></button>`).join('')}</div>
    <div class="fnlej"><span><i class="g"></i>Gelir</span><span><i class="r"></i>Gider</span><span class="not">Aya dokununca kategoriler açılır</span></div>
  </section>
  ${FN.a.ay != null ? fnAyDetay(FN.a.ay, yil, ix) : ''}
  <section class="kart fntab"><div class="fntabic"><table><thead><tr><th>Ay</th><th>Gelir</th><th>Gider</th><th>Fark</th><th>Tahsil edilmemiş</th><th>Fatura</th></tr></thead><tbody>
    ${m.map((x, i) => x.n ? `<tr data-fnayac="${i}"><th scope="row">${FN_AY[i]}</th><td class="g">${fnTL(x.s)}</td><td class="r">${fnTL(x.g)}</td><td style="color:${x.s - x.g < 0 ? '#DC2626' : 'inherit'}"><b>${fnTL(x.s - x.g)}</b></td><td>${fnTL(x.acik)}</td><td>${x.n}</td></tr>` : '').join('')}
    <tr class="fntoprow"><th scope="row">Toplam</th><td>${fnTL(ts)}</td><td>${fnTL(tg)}</td><td>${fnTL(ts - tg)}</td><td>${fnTL(ta)}</td><td>${m.reduce((a, x) => a + x.n, 0)}</td></tr></tbody></table></div></section>`;
}
function fnAyDetay(i, yil, ix) {
  const ay = yil + '-' + String(i + 1).padStart(2, '0'), ks = {}, kg = {};
  (FN.d.fatura || []).forEach(r => { if (String(r[2]).slice(0, 7) !== ay) return; const k = r[11] || 'Kategorisiz'; if (r[0] === 'S') ks[k] = (ks[k] || 0) + r[ix]; else kg[k] = (kg[k] || 0) + r[ix]; });
  const RS = ['#059669', '#10B981', '#6EE7B7', '#A7F3D0'], RG = ['#DC2626', '#1652D9', '#F59E0B', '#7A8599', '#E879A0', '#22A2C4'];
  const halka = (o, R) => { const a = Object.keys(o).sort((x, y) => o[y] - o[x]), top = a.reduce((s, k) => s + o[k], 0) || 1; let off = 0; return `<svg viewBox="0 0 42 42" class="fnhal"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#EEF1F6" stroke-width="5"/>${a.map((k, j) => { const pc = o[k] / top * 100, c = `<circle cx="21" cy="21" r="15.9" fill="none" stroke="${R[j % R.length]}" stroke-width="5" stroke-dasharray="${pc.toFixed(2)} ${(100 - pc).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"><title>${esc(k)}: ${fnTL(o[k])}</title></circle>`; off += pc; return c; }).join('')}</svg>`; };
  const blok = (b, o, R) => { const a = Object.keys(o).sort((x, y) => o[y] - o[x]), top = a.reduce((s, k) => s + o[k], 0) || 1; return `<div class="fnblok"><h3>${b}</h3>${a.length ? `<div class="fnhalk">${halka(o, R)}<b>${fnTL(top)}</b></div>${a.map((k, j) => `<div class="fnkat">${fnSatir(`<i class="fnnok" style="background:${R[j % R.length]}"></i>${esc(k)}`, fnTL(o[k]))}${fnCubuk(o[k] / top, R[j % R.length])}</div>`).join('')}` : '<p class="not">Kayıt yok.</p>'}</div>`; };
  return `<section class="kart fnaydet"><div class="sb"><h2>${FN_AY[i]} ${yil}</h2><button class="link" data-fnayfat="${ay}">Bu ayın faturaları</button></div>
    <div class="fnikili">${blok('Gelir kategorileri', ks, RS)}${blok('Gider kategorileri', kg, RG)}</div></section>`;
}

/* ---------- Gelir (kapanış formundan) ---------- */
function fnGelir() {
  if (FN.d.kapanisHata) return `<section class="kart"><p class="not">Kapanış formuna erişilemedi: ${esc(FN.d.kapanisHata)}</p></section>`;
  const A = FN.d.aylar || [];
  if (!A.length) return '<section class="kart"><p class="not">Bu yıl henüz kapanış yok.</p></section>';
  const t = k => A.reduce((s, a) => s + a[k], 0), tNet = t('netKar');
  return `<section class="kart"><div class="sb"><h2>${new Date().getFullYear()} gelirleri</h2></div><p class="not">Kapanış formundan kendiliğinden: hizmet bedelinden RE/MAX payı (%10) ve danışman payı (%48, Kıbrıs %45) düşülür; Umut Bey'in kapanışları ofise kalır.</p>
    <div class="fnkpi"><div><small>Kapanış</small><b>${t('kapanisSayisi')}</b></div><div><small>Toplam hizmet bedeli</small><b>${fnTL(t('toplamHB'))}</b></div><div class="g"><small>Ofis geliri</small><b>${fnTL(t('toplamGelir'))}</b></div><div class="${tNet >= 0 ? 'g' : 'r'}"><small>Net kâr</small><b>${(tNet >= 0 ? '+' : '') + fnTL(tNet)}</b></div></div></section>
  <div class="fnizgara">${A.slice().reverse().map(a => `<section class="kart fnayk"><div class="sb"><h2>${fnAyAd(a.ay)}</h2><span class="fnrozet">${a.kapanisSayisi} kapanış</span></div>
    ${fnSatir('Toplam hizmet bedeli', fnTL(a.toplamHB))}${fnSatir('Umut Bey', fnTL(a.umutGeliri))}${fnSatir('Ofis payı', fnTL(a.ofisGeliri))}${fnSatir('Toplam gelir', fnTL(a.toplamGelir))}${fnSatir('Sabit gider', '−' + fnTL(a.sabitGider), '', '#DC2626')}
    <div class="fntop">${fnSatir('Net kâr', fnTL(a.netKar), '', a.netKar >= 0 ? '#059669' : '#DC2626')}</div></section>`).join('')}</div>`;
}

/* ---------- Sabit giderler ---------- */
function fnGider() {
  const G = FN.d.giderler || [], top = FN.d.sabitToplam || 0, kat = {};
  G.forEach(g => { kat[g.kategori] = (kat[g.kategori] || 0) + (Number(g.aylikTutar) || 0); });
  const ks = Object.keys(kat).sort((a, b) => kat[b] - kat[a]), R = ['#DC2626', '#1652D9', '#F59E0B', '#7C3AED', '#059669', '#E879A0', '#22A2C4', '#7A8599'];
  return `<div class="fnkpi fnkpi2"><div class="r"><small>Aylık sabit gider</small><b>${fnTL(top)}</b></div><div><small>Yıllık</small><b>${fnTL(top * 12)}</b></div></div>
  <div class="fnizgara"><section class="kart"><div class="sb"><h2>Kategoriler</h2></div>${ks.map((k, j) => `<div class="fnkat">${fnSatir(`<i class="fnnok" style="background:${R[j % R.length]}"></i>${esc(k)}`, fnTL(kat[k]), '%' + fnSay(kat[k] / (top || 1) * 100, 1))}${fnCubuk(kat[k] / (top || 1), R[j % R.length])}</div>`).join('') || '<p class="not">Sabit gider yok.</p>'}</section>
  <section class="kart"><div class="sb"><h2>Tüm sabit giderler</h2><span class="fnrozet">${G.length} kalem</span></div>${G.slice().sort((a, b) => b.aylikTutar - a.aylikTutar).map(g => fnSatir(esc(g.kalem), fnTL(g.aylikTutar), esc(g.kategori) + (g.notlar ? ' · ' + esc(g.notlar) : ''))).join('')}</section></div>`;
}

/* ---------- Borçlar ---------- */
function fnBorc() {
  const T = FN.d.borclar || [], L = FN.bf === 'all' ? T : T.filter(b => b.kategori === FN.bf), top = L.reduce((s, b) => s + (Number(b.tlKarsiligi) || 0), 0);
  const cip = [['all', 'Hepsi', T.length]].concat(Object.keys(FN_KAT).map(k => [k, FN_KAT[k][0], T.filter(b => b.kategori === k).length]));
  return `<div class="fnbust"><div class="fncip">${cip.map(([id, ad, n]) => `<button data-fnbf="${id}" aria-pressed="${FN.bf === id}">${id !== 'all' ? `<i class="fnnok" style="background:${FN_KAT[id][1]}"></i>` : ''}${ad} <span>${n}</span></button>`).join('')}</div>
    <button class="ana fnyeni" data-fnborcyeni="1">${MT_IK.arti}Yeni borç</button></div>
  ${FN.borcForm ? fnBorcForm() : ''}
  <section class="kart fnbtop"><div><small>Görüntülenen toplam</small><b>${fnTL(top)}</b></div><div><small>Borç sayısı</small><b>${L.length}</b></div></section>
  ${L.length ? `<div class="fnizgara">${L.slice().sort((a, b) => b.tlKarsiligi - a.tlKarsiligi).map(fnBorcKart).join('')}</div>` : '<section class="kart"><p class="not">Bu kategoride borç yok.</p></section>'}`;
}
function fnBorcKart(b) {
  const k = FN_KAT[b.kategori] || FN_KAT.UCUZ, ac = FN.odeme === b.id, oran = b.orijinalTutar > 0 ? 1 - b.kalanTutar / b.orijinalTutar : 0;
  return `<section class="kart fnbk" style="--c:${k[1]}"><div class="fnbkbas"><div><b>${esc(b.alacakli)}</b><small>${esc(b.tur)}${b.aylikFaiz ? ' · aylık faiz %' + fnSay(b.aylikFaiz, 2) : ''}${b.gecikme && b.gecikme !== 'Yok' ? ' · ' + esc(b.gecikme) : ''}</small></div><span class="mtpill" style="--c:${k[1]}"><i></i>${k[0]}</span></div>
    <div class="fnbkrak"><div><small>Kalan</small><b>${fnPara(b.kalanTutar, b.paraBirimi)}</b></div>${b.paraBirimi !== 'TL' ? `<div><small>TL karşılığı</small><b>${fnTL(b.tlKarsiligi)}</b></div>` : ''}${b.aylikTaksit ? `<div><small>Aylık taksit</small><b>${fnPara(b.aylikTaksit, b.paraBirimi)}</b></div>` : ''}</div>
    ${b.orijinalTutar > 0 ? `<div class="fnbkil">${fnCubuk(oran, k[1])}<small>%${Math.round(oran * 100)} ödendi · başta ${fnPara(b.orijinalTutar, b.paraBirimi)}${b.kalanVade ? ' · ' + b.kalanVade + ' taksit kaldı' : ''}</small></div>` : ''}
    ${b.notlar ? `<p class="not">${esc(b.notlar)}</p>` : ''}
    ${ac ? `<form class="fnform" data-fnodemeform="${esc(b.id)}"><label><span>Ödeme tutarı (${esc(b.paraBirimi)})</span><input name="tutar" type="text" inputmode="decimal" data-tl data-tl-birim="${esc(b.paraBirimi)}" required autocomplete="off"></label><label><span>Not (isteğe bağlı)</span><input name="not" type="text" placeholder="Örn. banka havalesi" data-tl="0"></label><div class="fnformbt"><button type="button" class="ikincil" data-fnodeme="">Vazgeç</button><button class="ana" ${FN.kay ? 'disabled' : ''}>${FN.kay ? 'Kaydediliyor…' : 'Ödemeyi kaydet'}</button></div></form>`
      : `<button class="ikincil fnode" data-fnodeme="${esc(b.id)}">Ödeme kaydet</button>`}
  </section>`;
}
function fnBorcForm() {
  const sec = (n, L) => `<select name="${n}">${L.map(x => `<option>${esc(x)}</option>`).join('')}</select>`;
  return `<section class="kart"><div class="sb"><h2>Yeni borç</h2></div><form class="fnform fnform2" data-fnborcform="1">
    <label class="tam"><span>Alacaklı</span><input name="alacakli" required data-tl="0"></label>
    <label><span>Tür</span>${sec('tur', FN_TUR)}</label><label><span>Para birimi</span>${sec('paraBirimi', FN_PB)}</label>
    <label><span>Tutar</span><input name="orijinalTutar" type="text" inputmode="decimal" data-tl data-tl-para="[name=paraBirimi]" required autocomplete="off"></label>
    <label><span>Aylık taksit</span><input name="aylikTaksit" type="text" inputmode="decimal" data-tl data-tl-para="[name=paraBirimi]" autocomplete="off"></label>
    <label><span>Aylık faiz (%)</span><input name="aylikFaiz" type="text" inputmode="decimal" data-tl="0" autocomplete="off"></label>
    <label><span>Kalan taksit sayısı</span><input name="kalanVade" type="text" inputmode="numeric" data-tl="0" autocomplete="off"></label>
    <label><span>Durum</span>${sec('gecikme', FN_DURUM)}</label>
    <label class="tam"><span>Not (isteğe bağlı)</span><input name="notlar" data-tl="0"></label>
    <div class="fnformbt tam"><button type="button" class="ikincil" data-fnborcyeni="0">Vazgeç</button><button class="ana" ${FN.kay ? 'disabled' : ''}>${FN.kay ? 'Kaydediliyor…' : 'Borcu ekle'}</button></div></form></section>`;
}

/* ---------- Kurlar ---------- */
function fnKur() {
  const K2 = FN.d.kurlar || {};
  return `<section class="kart"><div class="sb"><h2>Kurlar</h2></div><p class="not">Döviz ve altın borçlarının TL karşılığı bu kurlarla hesaplanır.</p>
    ${Object.keys(K2).map(k => `<form class="fnkur" data-fnkurform="${esc(k)}"><span><b>${esc(k)}</b><small>${esc(K2[k].aciklama || '')}${K2[k].tarih ? ' · ' + TRT(String(K2[k].tarih).slice(0, 10)) : ''}</small></span><label><input name="kur" type="text" inputmode="decimal" data-tl data-tl-birim="" value="${esc(String(K2[k].kur).replace('.', ','))}" aria-label="${esc(k)} kuru (TL)"><em>TL</em></label><button class="ikincil" ${FN.kay ? 'disabled' : ''}>Güncelle</button></form>`).join('') || '<p class="not">Kur yok.</p>'}</section>`;
}

/* ---------- olaylar ---------- */
document.addEventListener('click', e => {
  if (S.sekme !== 'fin') return;
  const b = e.target.closest('[data-fnseg],[data-fnyenile],[data-fneski],[data-fnbf],[data-fnodeme],[data-fnborcyeni],[data-fndaha],[data-fntemiz],[data-fncsv],[data-fnayac],[data-fnayfat],[data-fnryil],[data-fnray]');
  if (!b) return;
  const d = b.dataset;
  if (d.fnseg) { FN.seg = d.fnseg; ciz(); const sb = document.querySelector('.fnseg [aria-selected=true]'); if (sb) sb.parentElement.scrollLeft = sb.offsetLeft - (sb.parentElement.clientWidth - sb.offsetWidth) / 2; return; }
  if (d.fnyenile) { fnYukle(true); return; }
  if (d.fneski) { uygAc('finans', true); return; }
  if (d.fnbf) { FN.bf = d.fnbf; FN.odeme = null; ciz(); return; }
  if (d.fnodeme != null) { FN.odeme = d.fnodeme || null; ciz(); if (FN.odeme) setTimeout(() => { const i = document.querySelector(`[data-fnodemeform="${CSS.escape(FN.odeme)}"] input`); if (i) i.focus(); }, 30); return; }
  if (d.fnborcyeni != null) { FN.borcForm = d.fnborcyeni !== '0'; ciz(); return; }
  if (d.fndaha) { FN.f.limit += 300; const l = $('#fnSonuc'); if (l) l.innerHTML = fnFatSonuc(); return; }
  if (d.fntemiz) { Object.assign(FN.f, { q: '', k: '', kat: '', o: '', t1: '', t2: '', m1: '', m2: '', s: 't-', limit: 150 }); ciz(); return; }
  if (d.fnryil) { FN.r.yil = d.fnryil; FN.r.ay = null; ciz(); return; }
  if (d.fnray != null) { const i = +d.fnray; FN.r.ay = FN.r.ay === i ? null : i; ciz(); return; }
  if (d.fncsv) { fnCsv(); return; }
  if (d.fnayac != null) { const i = +d.fnayac; FN.a.ay = FN.a.ay === i ? null : i; ciz(); return; }
  if (d.fnayfat) { const ay = d.fnayfat, son = new Date(+ay.slice(0, 4), +ay.slice(5), 0).getDate(); Object.assign(FN.f, { t1: ay + '-01', t2: ay + '-' + String(son).padStart(2, '0'), limit: 150, acik: true }); FN.seg = 'fatura'; ciz(); window.scrollTo(0, 0); }
});
const fnSuzgec = e => {
  if (S.sekme !== 'fin') return;
  const el = e.target.closest('[data-fnf],[data-fnay]'); if (!el) return;
  if (el.dataset.fnay) { FN.a[el.dataset.fnay] = el.value; if (el.dataset.fnay === 'yil') FN.a.ay = null; ciz(); return; }
  FN.f[el.dataset.fnf] = el.value; FN.f.limit = 150;
  const l = $('#fnSonuc'); if (l) l.innerHTML = fnFatSonuc();
};
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('input[data-fnf]')) fnSuzgec(e); });
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('select[data-fnf],select[data-fnay],input[type=date][data-fnf]')) fnSuzgec(e); });
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('fnsuz')) FN.f.acik = e.target.open; }, true);
document.addEventListener('submit', async e => {
  if (S.sekme !== 'fin') return;
  const f = e.target; if (!f.matches('[data-fnodemeform],[data-fnborcform],[data-fnkurform]')) return;
  e.preventDefault(); if (FN.kay) return;
  const v = n => (f.elements[n] ? f.elements[n].value : '');
  let fn, a, tamam;
  if (f.dataset.fnodemeform) {
    const t = fnOku(v('tutar')); if (!(t > 0)) { kyToast('Geçerli bir tutar yazın.'); return; }
    fn = 'odeme'; a = { id: f.dataset.fnodemeform, tutar: t, not: v('not') };
    tamam = r => { FN.odeme = null; kyToast(r.bitti ? 'Borç tamamen ödendi.' : 'Ödeme kaydedildi. Kalan: ' + fnSay(r.yeniKalan, 2)); };
  } else if (f.dataset.fnborcform) {
    const t = fnOku(v('orijinalTutar')); if (!v('alacakli').trim() || !(t > 0)) { kyToast('Alacaklı ve tutar zorunlu.'); return; }
    fn = 'borc'; a = { alacakli: v('alacakli').trim(), tur: v('tur'), paraBirimi: v('paraBirimi'), orijinalTutar: t, aylikTaksit: fnOku(v('aylikTaksit')) || 0, aylikFaiz: fnOku(v('aylikFaiz')) || 0, kalanVade: parseInt(v('kalanVade'), 10) || 0, gecikme: v('gecikme'), notlar: v('notlar') };
    tamam = () => { FN.borcForm = false; kyToast('Borç eklendi.'); };
  } else {
    const k = fnOku(v('kur')); if (!(k > 0)) { kyToast('Geçerli bir kur yazın.'); return; }
    fn = 'kur'; a = { kod: f.dataset.fnkurform, kur: k }; tamam = () => kyToast(f.dataset.fnkurform + ' kuru güncellendi.');
  }
  FN.kay = true; ciz();
  try {
    const r = await fnApi(fn, a);
    FN.kay = false;
    if (r && r.ok) { tamam(r); FN.t = 0; await fnYukle(true); }
    else { kyToast((r && r.hata) || 'Kaydedilemedi.'); ciz(); }
  } catch (x) { FN.kay = false; kyToast('Bağlantı yok, kaydedilemedi. Biraz sonra tekrar deneyin.'); ciz(); }
});

/* ---------- Reklam (Umut 16.12 "2027'de ne kadar sosyal medya bütçesi harcamışım görmeliyim, insta face vs. diğerleri")
   Kaynak: Meta / Instagram / Google Ads / TikTok / LinkedIn makbuz e-postaları her gece okunur (sunucu 'reklam' alanı),
   elle eklenen harcamalar (ajans, nakit) aynı listeye düşer. Satır: [tarih yyyy-mm-dd, platform, hesap, tutar TL, kaynak] */
const FN_PLT = { instagram: ['Instagram', '#E1306C'], facebook: ['Facebook', '#1877F2'], google: ['Google Ads', '#FBBC04'], tiktok: ['TikTok', '#111827'], linkedin: ['LinkedIn', '#0A66C2'], diger: ['Diğer', '#94A3B8'] };
function fnReklam() {
  const R = (FN.d.reklam && FN.d.reklam.satirlar) || [], yillar = [...new Set(R.map(r => r[0].slice(0, 4)))].sort().reverse();
  const buYil = String(new Date().getFullYear()), yil = FN.r.yil || (yillar.includes('2027') ? '2027' : yillar[0] || buYil), once = String(+yil - 1);
  const B = ((FN.d.reklam && FN.d.reklam.butce) || []).filter(r => r[0].slice(0, 4) === yil).sort((a, b) => b[0] < a[0] ? -1 : 1);
  const Y = R.filter(r => r[0].slice(0, 4) === yil), O = R.filter(r => r[0].slice(0, 4) === once);
  const top = Y.reduce((s, r) => s + r[3], 0), sonAy = Y.length ? Math.max(...Y.map(r => +r[0].slice(5, 7))) : 0;
  const oDon = O.filter(r => +r[0].slice(5, 7) <= sonAy).reduce((s, r) => s + r[3], 0), fark = oDon ? (top - oDon) / oDon * 100 : null;
  const pl = Object.keys(FN_PLT).map(k => { const L = Y.filter(r => r[1] === k); return { k, t: L.reduce((s, r) => s + r[3], 0), n: L.length, son: L.map(r => r[0]).sort().pop() || '' }; }).filter(p => p.t > 0).sort((a, b) => b.t - a.t);
  const ay = FN_AY.map((a, i) => { const L = Y.filter(r => +r[0].slice(5, 7) === i + 1), p = {}; L.forEach(r => { p[r[1]] = (p[r[1]] || 0) + r[3]; }); return { a, i, t: L.reduce((s, r) => s + r[3], 0), p, o: O.filter(r => +r[0].slice(5, 7) === i + 1).reduce((s, r) => s + r[3], 0) }; });
  const mx = Math.max(1, ...ay.map(a => Math.max(a.t, a.o))), gun = d => { const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? +m[3] + ' ' + FN_AY[+m[2] - 1].slice(0, 3) : ''; };
  const secAy = FN.r.ay, liste = Y.filter(r => secAy == null || +r[0].slice(5, 7) === secAy + 1).sort((a, b) => b[0] < a[0] ? -1 : 1);
  return `<div class="fnizgara">
  <section class="kart fngenis fnrk"><div class="sb"><h2>Reklam ve sosyal medya harcaması</h2><div class="fnryil">${[...new Set([yil, ...yillar, buYil])].sort().reverse().slice(0, 3).map(y => `<button data-fnryil="${y}" aria-pressed="${y === yil}">${y}</button>`).join('')}</div></div>
    <div class="fnrtop"><div><b>${fnTL(top)}</b><span>${yil} toplam${sonAy ? ' · Ocak–' + FN_AY[sonAy - 1] : ''}</span></div>
      <div><b>${fnTL(sonAy ? top / sonAy : 0)}</b><span>aylık ortalama</span></div>
      <div><b style="color:${fark == null ? 'inherit' : fark > 0 ? '#DC2626' : '#059669'}">${fark == null ? '–' : (fark > 0 ? '+' : '−') + '%' + fnSay(Math.abs(fark))}</b><span>${once} aynı döneme göre${oDon ? ' (' + fnTL(oDon) + ')' : ''}</span></div></div>
    ${top ? `<div class="mthdag fnrdag">${pl.map(p => `<span style="flex:${p.t};background:${FN_PLT[p.k][1]}" title="${FN_PLT[p.k][0]} ${fnTL(p.t)}"></span>`).join('')}</div>` : '<p class="not">Bu yıl henüz reklam ödemesi yok. 1 Ocak\'tan itibaren her ödeme makbuzu buraya kendiliğinden düşer.</p>'}
  </section>
  <section class="kart fngenis"><div class="sb"><h2>Ay ay</h2><small class="fnrnot">Aya dokunun, o ayın ödemeleri açılır</small></div>
    <div class="fnay6 fnray">${ay.map(a => `<button class="fnay${secAy === a.i ? ' sec' : ''}" data-fnray="${a.i}"><div class="fnayb"><i class="fnro" style="height:${Math.round(a.o / mx * 100)}%" title="${once}: ${fnTL(a.o)}"></i><span class="fnryig" style="height:${Math.round(a.t / mx * 100)}%">${Object.keys(FN_PLT).filter(k => a.p[k]).map(k => `<i style="flex:${a.p[k]};background:${FN_PLT[k][1]}"></i>`).join('')}</span></div><small>${a.a.slice(0, 3)}</small><b>${a.t ? fnKisa(a.t) : '&nbsp;'}</b></button>`).join('')}</div>
    <div class="fnlej">${Object.keys(FN_PLT).map(k => `<span><i style="background:${FN_PLT[k][1]}"></i>${FN_PLT[k][0]}</span>`).join('')}<span><i class="fnro"></i>${once}</span></div>
  </section>
  <section class="kart"><div class="sb"><h2>Platformlar</h2><small class="fnrnot">${yil}</small></div>
    ${pl.map(p => `<div class="fnkat">${fnSatir(`<i class="fnnok" style="background:${FN_PLT[p.k][1]}"></i>${FN_PLT[p.k][0]}`, fnTL(p.t), `%${fnSay(p.t / (top || 1) * 100)} · ${p.n} ödeme · son ${gun(p.son)}`)}${fnCubuk(p.t / (pl[0].t || 1), FN_PLT[p.k][1])}</div>`).join('') || '<p class="not">Kayıt yok.</p>'}
  </section>
  <section class="kart"><div class="sb"><h2>${secAy == null ? 'Son ödemeler' : FN_AY[secAy] + ' ' + yil + ' ödemeleri'}</h2><small class="fnrnot">${fnTL(liste.reduce((s, r) => s + r[3], 0))}</small></div>
    ${liste.slice(0, secAy == null ? 8 : 200).map(r => fnSatir(`<i class="fnnok" style="background:${(FN_PLT[r[1]] || FN_PLT.diger)[1]}"></i>${(FN_PLT[r[1]] || FN_PLT.diger)[0]}`, fnTL(r[3]), `${gun(r[0])} · ${esc(r[2])} · ${r[4] === 'elle' ? 'elle eklendi' : r[4] === 'claude' ? 'ofis müdürü kaydı' : 'makbuz'}`)).join('') || '<p class="not">Ödeme yok.</p>'}
    <p class="not fnrkay">Reklam ödemelerini ofis müdürü (Claude) makbuzlardan kaydeder${FN.d.reklam && FN.d.reklam.guncelleme ? ' · son kayıt ' + esc(FN.d.reklam.guncelleme) : ''}. Ajans ya da nakit ödemeyi <button class="link" data-fnrform="1">elle ekleyin</button>.</p>
    ${FN.r.form ? fnReklamForm() : ''}
  </section>
  ${B.length ? `<section class="kart fngenis"><div class="sb"><h2>Kampanyalar ve bütçeler</h2><small class="fnrnot">kurulumda kaydedilir</small></div>
    ${B.slice(0, 12).map(r => fnSatir(`<i class="fnnok" style="background:${(FN_PLT[r[1]] || FN_PLT.diger)[1]}"></i>${esc(r[2])}`, fnTL(r[3]), `${gun(r[0])} · ${(FN_PLT[r[1]] || FN_PLT.diger)[0]}${r[4] ? ' · ' + esc(r[4]) : ''}`)).join('')}
  </section>` : ''}</div>`;
}

function fnReklamForm() {
  return `<form class="fnform" data-fnrkform="1" style="margin-top:10px;display:grid;gap:8px">
    <label>Tarih<input name="tarih" type="date" value="${bugunYmd()}" required></label>
    <label>Platform<select name="platform">${Object.keys(FN_PLT).map(k => `<option value="${k}">${FN_PLT[k][0]}</option>`).join('')}</select></label>
    <label>Hesap / açıklama<input name="hesap" maxlength="80" placeholder="ör. Video çekim ajansı"></label>
    <label>Tutar (TL)<input name="tutar" inputmode="decimal" required></label>
    <div style="display:flex;gap:8px"><button class="btn" type="submit"${FN.kay ? ' disabled' : ''}>Kaydet</button><button class="link" type="button" data-fnrform="0">Vazgeç</button></div></form>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-fnrform]'); if (!b || S.sekme !== 'fin') return; FN.r.form = b.dataset.fnrform === '1'; ciz(); });
document.addEventListener('submit', async e => {
  const f = e.target; if (S.sekme !== 'fin' || !f.matches('[data-fnrkform]')) return;
  e.preventDefault(); if (FN.kay) return;
  const v = n => f.elements[n].value, t = fnOku(v('tutar'));
  if (!(t > 0)) { kyToast('Geçerli bir tutar yazın.'); return; }
  FN.kay = true;
  try { const r = await fnApi('reklam', { tarih: v('tarih'), platform: v('platform'), hesap: v('hesap'), tutar: t }); FN.kay = false;
    if (r && r.ok) { FN.r.form = false; kyToast('Reklam harcaması kaydedildi.'); FN.t = 0; await fnYukle(true); } else { kyToast((r && r.hata) || 'Kaydedilemedi.'); ciz(); }
  } catch (x) { FN.kay = false; kyToast('Bağlantı yok, kaydedilemedi.'); ciz(); }
});
