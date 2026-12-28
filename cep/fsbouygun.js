/* Doğuş Cep · Piyasadaki uygun ilan uyarısı (Umut 13.12 "hepsi"): sahibinden'e sahibinden düşen yeni FSBO ilanları
   (son 7 gün, ya da son 7 günde fiyat düşüren) Kişiler'deki alıcı/kiracıların bölge ve bütçesiyle eşleşir.
   "Alıcım var" demek mal sahibinden yetki almanın en güçlü cümlesidir. Kaynak: cepVeri fsboListe + fsboDusen.
   Eşleşme için bölge tutmalı (bölgesi yazılı değilse bütçe yeter). Hiçbir mesaj otomatik gitmez. */
const FU_GOR = 'cep_fu_gor_v1';
const fuGor = () => { try { return JSON.parse(localStorage.getItem(FU_GOR) || '{}'); } catch (e) { return {}; } };
function fuIlanlar() {
  const m = new Map();
  [...(S.fsboListe || []), ...(S.fsboDusen || [])].forEach(f => { if (f && f.id && !m.has(f.id)) m.set(f.id, f); });
  return [...m.values()].filter(f => (f.tarih && gunFark(f.tarih) <= 7) || (f.dusus && gunFark(f.dusus) <= 7));
}
const fuP = f => ({ tur: f.tur, bedel: f.fiyat, adres: [f.baslik, f.site].filter(Boolean).join(' ') });
function fuUyar(m, f) {
  if (typeof pfUyumlu !== 'function') return null;
  const u = pfUyumlu(m, fuP(f)); if (!u) return null;
  if (String(m.bolge || '').trim() ? !u.bolge : !u.butce) return null;
  return u;
}
/* → [{f, alicilar:[{m,u}]}] */
function fuEslesme() {
  if (!K.liste) return [];
  const g = fuGor(), A = K.liste.filter(m => /Alıcı|Kiracı/.test(String(m.tip || '')) && m.durum !== 'Tamamlandı');
  return fuIlanlar().map(f => ({ f, alicilar: A.map(m => ({ m, u: fuUyar(m, f) })).filter(x => x.u && !g[f.id + '|' + x.m.id]) }))
    .filter(x => x.alicilar.length)
    .sort((a, b) => b.alicilar.length - a.alicilar.length || ((b.f.dusus || b.f.tarih) > (a.f.dusus || a.f.tarih) ? 1 : -1));
}
function fuSatir(f, alt, gor) {
  return `<div class="fdsatir">
    <div class="f"><b>${esc(f.baslik || 'İlan')}</b><small>${esc([f.site, f.oda, f.m2 && f.m2 + ' m²', f.tur].filter(Boolean).join(' · '))}</small>
      <span class="fdfiyat"><b>${esc(TLF(f.fiyat))}</b>${f.dusus ? ' <em>fiyat düştü</em>' : ''}</span>${alt}</div>
    <div class="fdbtn">${f.tel ? `<a class="ana" href="${telAra(f.tel)}">Ara</a>` : ''}${f.link ? `<a class="ana ikincil" href="${esc(f.link)}" target="_blank" rel="noopener">İlan</a>` : ''}${gor || ''}</div></div>`;
}
function bugunFsboUygun() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  if (!K.liste) { if (typeof kisiYukle === 'function') kisiYukle(); return ''; }
  const L = fuEslesme(); if (!L.length) return '';
  return `<section class="kart fdkart"><div class="sb"><h2>🎯 Müşterinize uygun yeni ilan</h2><b class="num">${L.length}</b></div>
    <p class="not">Sahibinden'de mal sahibinin kendi koyduğu ilan. "Alıcım var" diyerek arayıp yetkiyi konuşabilirsiniz.</p>
    ${L.slice(0, 4).map(({ f, alicilar }) => fuSatir(f, `<span class="fualt">Uygun: ${alicilar.slice(0, 3).map(({ m }) => `<button class="pill yesil fubtn" type="button" data-kisi="${esc(m.id)}">${esc(String(m.ad || 'Müşteri').split(' ')[0])}</button>`).join('')}${alicilar.length > 3 ? `<span class="pill">+${alicilar.length - 3}</span>` : ''}</span>`,
      `<button class="link" type="button" data-fugor="${esc(f.id)}">Gördüm</button>`)).join('')}
    <button class="link" type="button" data-fdkaydet="1">Aradıktan sonra Kaydet › FSBO'dan işaretlenir</button></section>`;
}
/* Kişi detayı: bu müşteriye uyan piyasadaki ilanlar */
function fuKisiKart(m) {
  if (!CO() || CO().isAdmin || S.goz || !/Alıcı|Kiracı/.test(String(m.tip || ''))) return '';
  const L = fuIlanlar().filter(f => fuUyar(m, f)).slice(0, 4); if (!L.length) return '';
  return `<section class="kart fdkart"><h2>🎯 Piyasada uygun ilan <span class="pfsay">${L.length}</span></h2><p class="not">Son 7 günün sahibinden ilanları. Yetki alınınca müşterinize gösterebilirsiniz.</p>${L.map(f => fuSatir(f, '')).join('')}</section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.fugor) {
    const g = fuGor(), x = fuEslesme().find(y => y.f.id === d.fugor);
    (x ? x.alicilar : []).forEach(({ m }) => { g[d.fugor + '|' + m.id] = 1; });
    try { localStorage.setItem(FU_GOR, JSON.stringify(g)); } catch (z) {} ciz();
  }
});
