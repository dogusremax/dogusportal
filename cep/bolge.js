/* Doğuş Cep · Bölge fiyatı (Umut 13.12): sahibinden ilanlarından (FSBO sayfası, son 180 gün) m² fiyatları.
   Kaynak İLAN (istenen) fiyatıdır; kapanış formunda m² olmadığı için satış fiyatı kullanılamıyor. Yalnız toplu sayılar gelir.
   Veri: Danışman Takip cepBolgeFiyat (6 saat önbellek). */
const BF = { veri: null, yukleniyor: false, hata: '', tur: 'Satılık', m2: '', oda: '', site: '' };
const bfTL = n => Math.round(n || 0).toLocaleString('tr-TR') + ' TL';
async function bfYukle() {
  if (BF.yukleniyor || BF.veri) return; BF.yukleniyor = true;
  try { const r = await pfApi('cepBolgeFiyat'); if (r && r.success) BF.veri = r; else BF.hata = (r && r.error) || 'Fiyat verisi alınamadı.'; }
  catch (e) { BF.hata = 'Fiyat verisi alınamadı. İnternet bağlantınızı kontrol edebilirsiniz.'; }
  BF.yukleniyor = false; if (S.sekme === 'bolge') ciz();
}
function bfTahmin(t) {
  const m2 = hsSayi(BF.m2); if (!m2 || !t) return '';
  const g = (BF.site && t.site.find(x => x.ad === BF.site)) || (BF.oda && t.oda.find(x => x.ad === BF.oda)) || t.genel;
  const kaynak = g === t.genel ? 'tüm ilanlar' : g.ad + ' ilanları';
  return `<dl class="hssonuc"><div class="vur"><dt>Tahmini ilan fiyatı</dt><dd>${bfTL(g.m2f * m2)}</dd></div>
    <div><dt>Aralık (ilanların ortası %50)</dt><dd>${bfTL(g.m2fAlt * m2)} – ${bfTL(g.m2fUst * m2)}</dd></div></dl>
    <p class="not">${m2} m² × ${kaynak} medyanı ${bfTL(g.m2f)}/m² (${g.adet} ilan).</p>`;
}
function vBolge() {
  bfYukle();
  const ust = `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>
  <header class="ust"><div><div class="alt">Sahibinden ilanları · son 6 ay</div><h1>Bölge fiyatı</h1></div></header>`;
  if (!BF.veri) return ust + `<section class="kart"><p class="not">${BF.hata ? esc(BF.hata) : 'Yükleniyor…'}</p></section>`;
  const t = BF.veri.veri[BF.tur];
  const seg = `<div class="kseg">${['Satılık', 'Kiralık'].map(x => `<button data-bftur="${x}" aria-selected="${BF.tur === x}">${x}</button>`).join('')}</div>`;
  if (!t) return ust + seg + '<section class="kart"><p class="not">Bu tür için yeterli ilan yok.</p></section>';
  const g = t.genel, satir = (x) => `<div class="bfsatir"><b>${esc(x.ad)}</b><small>${x.adet} ilan · ort. ${x.m2} m² · ${bfTL(x.fiyat)}</small><span>${bfTL(x.m2f)}<small>/m²</small></span></div>`;
  return ust + seg + `
  <section class="kart bfana"><small>Medyan ilan fiyatı</small><b class="num">${bfTL(g.m2f)}<small> /m²</small></b>
    <p class="not">Ortadaki %50: ${bfTL(g.m2fAlt)} – ${bfTL(g.m2fUst)} /m² · ${g.adet} ilan, son 30 günde ${g.yeni} yeni</p></section>
  <section class="kart hsform"><h2>Ev ne eder?</h2>
    <label>Metrekare<input data-bf="m2" inputmode="numeric" value="${esc(BF.m2)}" placeholder="ör. 120"></label>
    ${t.oda.length ? `<label>Oda <span class="ipucu">isteğe bağlı</span><select data-bf="oda"><option value="">Hepsi</option>${t.oda.map(x => `<option ${BF.oda === x.ad ? 'selected' : ''}>${esc(x.ad)}</option>`).join('')}</select></label>` : ''}
    ${t.site.length ? `<label>Site <span class="ipucu">isteğe bağlı, seçilirse önce o sitenin ilanları</span><select data-bf="site"><option value="">Hepsi</option>${t.site.map(x => `<option ${BF.site === x.ad ? 'selected' : ''}>${esc(x.ad)}</option>`).join('')}</select></label>` : ''}
    <div id="bfTahmin">${bfTahmin(t) || '<p class="not">Metrekare girince tahmini fiyat burada çıkar.</p>'}</div></section>
  <div id="drYer">${typeof drKart === 'function' ? drKart(t) : ''}</div>
  ${t.oda.length ? `<section class="kart"><h2>Oda sayısına göre</h2>${t.oda.map(satir).join('')}</section>` : ''}
  ${t.site.length ? `<section class="kart"><h2>Sitelere göre</h2>${t.site.map(satir).join('')}</section>` : ''}
  <p class="not hsnot">Bunlar ilan (istenen) fiyatlarıdır, satış fiyatı değildir; pazarlıkla gerçekleşen fiyat genelde daha düşüktür. Kaynak: ofisin takip ettiği sahibinden ilanları.</p>`;
}
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.bf; if (!k) return; BF[k] = e.target.value;
  const t = BF.veri && BF.veri.veri[BF.tur], d = $('#bfTahmin'); if (d && t) d.innerHTML = bfTahmin(t) || '<p class="not">Metrekare girince tahmini fiyat burada çıkar.</p>';
  const r = $('#drYer'); if (r && t && typeof drKart === 'function') { DR.url = ''; DR.blob = null; r.innerHTML = drKart(t); }
});
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.bf; if (k && e.target.tagName === 'SELECT') { BF[k] = e.target.value; const t = BF.veri && BF.veri.veri[BF.tur], d = $('#bfTahmin'); if (d && t) d.innerHTML = bfTahmin(t) || ''; } });
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.bftur) { BF.tur = b.dataset.bftur; BF.oda = ''; BF.site = ''; ciz(); } });
