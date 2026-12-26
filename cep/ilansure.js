/* Doğuş Cep · İlan süresi (Umut 26.12 "yayında olan bir ilanı ilan numarası ile girip ne zamandır ilanda olduğunu görmek istiyorum").
   Veri: Danışman Takip CepIlanSure.js (ilan havuzu + FSBO listesi + sahibinden numara tahmini). Yalnız okur.
   Yalnız Umut ve Makbule (Uygulamalar › Yönetim, sekme 'isr'); Cep'te ara'ya ilan numarası yazınca da açılır. */
const ISR = { no: '', veri: null, yuk: false, hata: '', son: [] };
const isrYetkili = () => !!(CO() && CO().isAdmin && ['umut', 'makbule'].includes(CO().id));
const isrTL = n => n ? Math.round(n).toLocaleString('tr-TR') + ' TL' : '';
/* 0 → "bugün", 45 → "45 gün", 146 → "4 ay 26 gün" (30 günlük ay) */
function isrSure(g) { if (g < 1) return 'Bugün'; if (g < 60) return g + ' gün'; const y = Math.floor(g / 365), a = Math.floor((g % 365) / 30), k = (g % 365) % 30; return [y && y + ' yıl', a && a + ' ay', !y && k && k + ' gün'].filter(Boolean).join(' '); }
async function isrSor(no) {
  no = String(no || '').trim(); ISR.no = no; ISR.hata = '';
  if (!/\d{7}/.test(no.replace(/[\s.#]/g, ''))) { ISR.veri = null; ISR.hata = 'İlan numarası en az 7 haneli olmalı.'; ciz(); return; }
  const bu = ISR.istek = {}; ISR.yuk = true; ISR.veri = null; ciz();
  let v = null, h = '';
  try { const r = await pfApi('cepIlanSure', { no }); if (r && r.success) v = r; else h = (r && r.error) === 'oturum' ? 'Oturum süresi dolmuş, yeniden giriş gerekiyor.' : (r && r.error) || 'İlan bilgisi alınamadı.'; }
  catch (e) { h = 'İlan bilgisi alınamadı. İnternet bağlantısı kontrol edilebilir.'; }
  if (ISR.istek !== bu) return;   // arkadan yeni numara soruldu
  ISR.veri = v; ISR.hata = h; ISR.yuk = false;
  if (v) { ISR.no = v.no; ISR.son = [{ no: v.no, gun: v.gun, ad: v.site || v.baslik || '' }, ...ISR.son.filter(x => x.no !== v.no)].slice(0, 5); }
  if (S.sekme === 'isr') ciz();
}
function isrSonuc(v) {
  const link = /^https:\/\//.test(v.url || '') ? v.url : (String(v.no).length === 10 ? 'https://www.sahibinden.com/' + v.no : '');
  const ac = link ? `<a class="ana ikincil israc" href="${esc(link)}" target="_blank" rel="noopener">İlanı aç</a>` : '';
  if (!v.bas) return `<section class="kart"><h2>Bu ilan havuzda yok</h2><p class="not">${esc(v.no)} numarası taranan ilanlar arasında bulunamadı, yayın tarihi de tahmin edilemedi.</p>${ac}</section>`;
  const eskiKontrol = v.kontrol && gunFark(v.kontrol) > 7;
  const durum = !v.kontrol ? '<span class="isrd gri">Durumu kontrol edilmedi</span>' : !v.yayinda ? '<span class="isrd kir">Yayından kalktı</span>'
    : `<span class="isrd ${eskiKontrol ? 'gri' : 'yes'}">${TRT(v.kontrol)} kontrolünde yayında</span>`;
  const s = (a, b) => b ? `<div><dt>${a}</dt><dd>${b}</dd></div>` : '';
  return `<section class="kart israna">
    ${durum}
    <small>${v.kalkis ? 'İlanda kaldığı süre' : 'Ne zamandır ilanda'}</small>
    <b class="num">${v.yaklasik && v.gun ? '≈ ' : ''}${isrSure(v.gun)}</b>
    <p>${v.kalkis ? `${TRT(v.bas)} – ${TRT(v.kalkis)}` : `${TRT(v.bas)} tarihinden beri`}${v.gun >= 60 ? ` · ${v.gun} gün` : ''}</p>
    ${v.yaklasik ? `<p class="isruyari">${v.tahmin ? 'Tarih yaklaşık: bu ilanın tarihi havuzda yok, ilan numarasının sırasından hesaplandı.' : 'Tarih, ilanın FSBO listemize girdiği gün; ilan daha eski olabilir.'}</p>` : ''}
    ${v.ilkAcilis ? `<p class="isruyari">Bu numara yaklaşık ${TRT(v.ilkAcilis)} tarihinde verilmiş. İlan ${isrSure(v.ilkGun).toLocaleLowerCase('tr')} önce açılıp tarihi sonradan yenilenmiş olabilir.</p>` : ''}
  </section>
  <section class="kart"><h2>${esc(v.baslik || 'İlan ' + v.no)}</h2>
    <dl class="hssonuc">${s('İlan no', esc(v.no))}${s('Fiyat', isrTL(v.fiyat))}${s('Site', esc(v.site))}${s('Oda · m²', esc([v.oda, v.m2 && v.m2 + ' m²'].filter(Boolean).join(' · ')))}${s('Kat', esc(v.kat))}${s('İlanı veren', esc(v.ofis))}${s('Sitede görünen son tarih', v.sonTarih ? TRT(v.sonTarih) : '')}${s('FSBO listemize girişi', v.fsbo && v.fsbo.tarih ? TRT(v.fsbo.tarih) : '')}</dl>${ac}</section>
  ${(v.fiyatlar || []).length ? `<section class="kart"><h2>Fiyat değişimi</h2><dl class="hssonuc">${v.fiyatlar.map(f => s(TRT(f.t), `${isrTL(f.eski)} → ${isrTL(f.yeni)}`)).join('')}</dl></section>` : ''}`;
}
function vIlanSure() {
  if (!isrYetkili() || S.goz) return `<header class="ust"><div><h1>İlan süresi</h1></div></header><section class="kart"><p class="not">Bu ekran yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  return `<header class="ust"><div><div class="alt">Yönetim · ilan havuzu</div><h1>İlan süresi</h1></div></header>
  <form class="kart hsform" id="isrForm"><label>İlan numarası<input id="isrNo" inputmode="text" autocomplete="off" value="${esc(ISR.no)}" placeholder="ör. 1356296702 ya da ilan linki"></label>
    <button class="ana" ${ISR.yuk ? 'disabled' : ''}>${ISR.yuk ? 'Bakılıyor…' : 'Ne zamandır ilanda?'}</button>
    ${ISR.hata ? `<p class="hata">${esc(ISR.hata)}</p>` : ''}
    ${ISR.son.length > 1 ? `<div class="isrson">${ISR.son.filter(x => !ISR.veri || x.no !== ISR.veri.no).map(x => `<button type="button" data-isr="${esc(x.no)}"><b>${esc(x.no)}</b><small>${x.gun == null ? '–' : isrSure(x.gun)}</small></button>`).join('')}</div>` : ''}</form>
  ${ISR.yuk ? '<section class="kart iskelet"><i></i><i class="h"></i></section>' : ISR.veri ? isrSonuc(ISR.veri) : ''}`;
}
document.addEventListener('submit', e => { if (e.target.id !== 'isrForm') return; e.preventDefault(); isrSor(document.getElementById('isrNo').value); });
document.addEventListener('click', e => { const b = e.target.closest('[data-isr]'); if (b) isrSor(b.dataset.isr); });
