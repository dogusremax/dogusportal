/* Haftanın uçuşu (Umut 15.12 "uçak mı yapsak"): tren yerine uçak önizlemesi. Pazartesi kalkış, Cumartesi iniş;
   gün ilerledikçe uçak sağa, ortak kota doldukça yukarı çıkar, arkasındaki iz uzar. Kurumsal lacivert dil, emoji yok. */
function ucakSvg() {
  return `<svg class="ucsil" viewBox="0 0 64 28" aria-hidden="true"><g fill="#0F3A92" stroke="#fff" stroke-width="1.6" stroke-linejoin="round">
    <path d="M4 15 Q4 11 9 11 H50 Q60 11 62 15 Q60 19 50 19 H9 Q4 19 4 15 Z"/>
    <path d="M27 12 L36 1 H41 L37 12 Z"/><path d="M27 18 L36 27 H41 L37 18 Z" fill="#0A1F55"/>
    <path d="M6 12 L3 4 H8 L14 11 Z"/></g>
    <line x1="14" y1="15" x2="48" y2="15" stroke="#DC1C2E" stroke-width="2"/>
    <g fill="rgba(186,230,253,.8)"><circle cx="52" cy="13.6" r="1.4"/><circle cx="20" cy="13.4" r="1"/><circle cx="24" cy="13.4" r="1"/><circle cx="28" cy="13.4" r="1"/><circle cx="42" cy="13.4" r="1"/><circle cx="46" cy="13.4" r="1"/></g></svg>`;
}
function bugunUcakKart(k) {
  const wk = BU(), o = ozet(k, wk);
  const gun = (yerel(simdi()).getUTCDay() + 6) % 7;
  const topH = o.kota.reduce((a, q) => a + q.h, 0), topV = o.kota.reduce((a, q) => a + Math.min(q.v, q.h), 0);
  const yuzde = topH ? Math.round(topV / topH * 100) : 0, dolu = o.kota.filter(q => q.ok).length;
  const vardi = o.ortakOk, bitti = !vardi && gun === 6;
  const X0 = 4, X1 = 96, YZ = 82, YT = 18;   // yüzde koordinat: pist yüksekliği ve tavan
  const konum = vardi || gun >= 5 ? 1 : gun / 5;
  const x = X0 + (X1 - X0) * (vardi || bitti ? 1 : Math.max(0.08, konum)), y = vardi || bitti ? YZ : YZ - (YZ - YT) * (yuzde / 100);
  /* iz: kalkıştan uçağa yumuşak eğri; inince tam yay */
  const iz = vardi || bitti ? `M${X0} ${YZ} C ${X0 + 22} ${YT}, ${X1 - 22} ${YT}, ${X1} ${YZ}` : `M${X0} ${YZ} C ${X0 + (x - X0) * 0.45} ${YZ}, ${X0 + (x - X0) * 0.55} ${y}, ${x} ${y}`;
  const kalanYol = vardi || bitti ? '' : `M${x} ${y} C ${x + (X1 - x) * 0.5} ${y}, ${X1 - (X1 - x) * 0.25} ${YZ}, ${X1} ${YZ}`;
  const egim = vardi || bitti ? 0 : Math.max(-24, Math.min(0, -(YZ - y) / Math.max(1, x - X0) * 14));
  const kalan = o.kota.filter(q => !q.ok).sort((a, b) => (a.h - a.v) - (b.h - b.v));
  let metin;
  if (vardi) metin = `<b>Hedef tamam.</b> Uçak Cumartesi pistine indi. Tebrikler ${esc(KISA(k))}.`;
  else if (bitti) metin = `Bu uçuş <b>%${yuzde} irtifayla</b> tamamlandı. Pazartesi yeni uçuş başlıyor.`;
  else metin = `<b>İrtifa %${yuzde}.</b> ${dolu}/5 hedef tamam.${kalan[0] ? ` En yakın hedef: ${TRN_KISA[kalan[0].id]} (${kalan[0].h - kalan[0].v} kaldı).` : ''}`;
  const imza = 'u' + k + wk + o.kota.map(q => q.v).join(',');
  const sabit = TREN_SON === imza; TREN_SON = imza;
  let konfeti = false;
  if (vardi && !sabit) { try { konfeti = /[?&]trenkutla=1/.test(location.search) || !localStorage.getItem('cep_tren_kutla_' + wk); localStorage.setItem('cep_tren_kutla_' + wk, '1'); } catch (e) { konfeti = true; } }
  const durak = TRN_GUN.map((g, i) => `<li class="${i < gun || vardi ? 'gecti' : i === gun ? 'simdi' : ''}${i === 5 ? ' son' : ''}"><i></i><span>${g}</span></li>`).join('');
  const lejant = o.kota.map(q => { const r = q.ok ? '#4ADE80' : (KOTA_RENK[q.id] || '#5B9BFF'); return `<button type="button" data-git="kaydet" class="${q.ok ? 'ok' : ''}"><span class="ucl">${TRN_KISA[q.id]} <b>${Math.min(q.v, q.h)}/${q.h}</b></span><span class="ucbar"><i style="width:${Math.round(Math.min(1, q.h ? q.v / q.h : 1) * 100)}%;background:${r}"></i></span></button>`; }).join('');
  return `<section class="kart tren ucak${vardi ? ' vardi' : ''}${bitti ? ' bitti' : ''}${sabit ? ' sabit' : ''}" aria-label="Haftanın uçuşu">
    <div class="trbas"><span class="trust">HAFTANIN UÇUŞU</span><b>Pazartesi kalkış · Cumartesi iniş</b><span class="tryuz">${vardi ? '✓ Hedef tamam' : '%' + yuzde}</span></div>
    <div class="ucsahne">
      <svg class="uciz" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${[30, 50, 70].map(h => `<line x1="0" y1="${h}" x2="100" y2="${h}" stroke="rgba(255,255,255,.05)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}
        ${kalanYol ? `<path d="${kalanYol}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.5" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>` : ''}
        <path class="ucizc" d="${iz}" fill="none" stroke="url(#ucgr)" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
        <defs><linearGradient id="ucgr" x1="0" x2="1"><stop offset="0" stop-color="rgba(255,255,255,.1)"/><stop offset="1" stop-color="${vardi ? '#4ADE80' : '#fff'}"/></linearGradient></defs>
        <line x1="0" y1="${YZ + 1}" x2="100" y2="${YZ + 1}" stroke="rgba(255,255,255,.22)" stroke-width="1" vector-effect="non-scaling-stroke"/>
      </svg>
      <span class="ucpist bas"></span><span class="ucpist son"></span>
      <div class="ucuc" style="left:${x}%;top:${y}%;--egim:${egim.toFixed(1)}deg">${ucakSvg()}</div>
      ${konfeti ? trenKonfeti(36) : ''}
    </div>
    <ol class="trdurak ucdurak">${durak}</ol>
    <div class="trlej uclej">${lejant}</div>
    <p class="trmetin">${metin}</p>
  </section>`;
}
