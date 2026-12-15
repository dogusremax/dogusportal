/* Haftanın rotası (Umut 15.12 "pazartesi tren kalkıyor, hedefler yapıldıkça vagonlar doluyor, dumanı artıyor,
   hedefi tutturunca istasyonda karşılama"). Kurumsal sürüm (Umut: "ofis kurumsalımızı bozdu, atari gibi"):
   lacivert zemin, tek renk çizgi tren, emoji yok, sade kutlama. Vagonlar gerçek haftalık kayıtlardan dolar (ortak kota). */
const TRN_GUN = ['Pzt', 'Sal', 'Çrş', 'Prş', 'Cum', 'Cmt'];
const TRN_KISA = { musteri: 'Müşteri', story: 'Story', icerik: 'İçerik', fsbo: 'FSBO', gun: 'Aktif gün' };
let TREN_SON = '';

function trenSvg(kota) {
  /* lokomotif sağda (yön: Cumartesi), 5 vagon solda; her vagon kendi renginde alttan dolar */
  const W = 30, G = 4;
  const vag = kota.map((q, i) => {
    const x = i * (W + G), oran = q.h ? Math.min(1, q.v / q.h) : 1, h = 15 * oran, renk = q.ok ? '#4ADE80' : (KOTA_RENK[q.id] || '#5B9BFF');
    return `<g><rect x="${x}" y="8" width="${W}" height="18" rx="2.5" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.85)" stroke-width="1.4"/>
      <rect class="trdol" x="${x + 1.8}" y="${24.2 - h}" width="${W - 3.6}" height="${h}" rx="1.2" fill="${renk}"/>
      <circle class="trtk" cx="${x + 7}" cy="29.5" r="2.6" fill="#0A1F55" stroke="rgba(255,255,255,.85)" stroke-width="1.2"/><circle class="trtk" cx="${x + W - 7}" cy="29.5" r="2.6" fill="#0A1F55" stroke="rgba(255,255,255,.85)" stroke-width="1.2"/>
      ${i < 4 ? `<line x1="${x + W}" y1="20" x2="${x + W + G}" y2="20" stroke="rgba(255,255,255,.6)" stroke-width="1.2"/>` : ''}</g>`;
  }).join('');
  const lx = 5 * (W + G);
  const loko = `<g fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round">
      <line x1="${lx - G}" y1="20" x2="${lx}" y2="20" stroke-opacity=".6" stroke-width="1.2"/>
      <path d="M${lx} 26 V6 H${lx + 15} V13 H${lx + 33} Q${lx + 40} 13 ${lx + 40} 20 V26 Z" fill="#0F3A92"/>
      <rect x="${lx + 3}" y="9" width="9" height="6" rx="1" fill="rgba(186,230,253,.55)" stroke-width="1.1"/>
      <path d="M${lx + 26} 13 V5 H${lx + 32} V13" fill="#0F3A92"/>
      <path d="M${lx + 40} 26 L${lx + 45} 30 H${lx + 36}" stroke-width="1.2"/>
      <line x1="${lx + 15}" y1="18.5" x2="${lx + 39}" y2="18.5" stroke="#DC1C2E" stroke-width="2"/>
    </g>
    <circle cx="${lx + 41.5}" cy="16.5" r="1.6" fill="#FDE68A"/>
    <circle class="trtk" cx="${lx + 8}" cy="29.5" r="3" fill="#0A1F55" stroke="#fff" stroke-width="1.3"/><circle class="trtk" cx="${lx + 20}" cy="29.5" r="3" fill="#0A1F55" stroke="#fff" stroke-width="1.3"/><circle class="trtk" cx="${lx + 32}" cy="29.5" r="3" fill="#0A1F55" stroke="#fff" stroke-width="1.3"/>`;
  return `<svg class="trsvg" viewBox="-1 0 ${lx + 48} 34" aria-hidden="true">${vag}${loko}</svg>`;
}

function trenKonfeti(n) {
  const R = ['#DC1C2E', '#FFFFFF', '#3B82F6', '#DC1C2E', '#FFFFFF', '#93C5FD'];
  let h = '';
  for (let i = 0; i < n; i++) h += `<i style="left:${(i * 37 % 100)}%;background:${R[i % R.length]};animation-delay:${((i * 0.11) % 1.4).toFixed(2)}s;animation-duration:${(2.2 + (i % 5) * 0.3).toFixed(2)}s;--d:${(i % 2 ? 1 : -1) * (20 + i % 50)}px"></i>`;
  return `<div class="trkonf" aria-hidden="true">${h}</div>`;
}

function bugunTrenKart(k) {
  if (typeof S === 'undefined' || !k) return '';
  if (/[?&]ucak=1/.test(location.search) && typeof bugunUcakKart === 'function') return bugunUcakKart(k);   // önizleme: uçak görünümü
  const wk = BU(), o = ozet(k, wk);
  const gun = (yerel(simdi()).getUTCDay() + 6) % 7;   // 0 Pzt … 5 Cmt, 6 Paz
  const topH = o.kota.reduce((a, q) => a + q.h, 0), topV = o.kota.reduce((a, q) => a + Math.min(q.v, q.h), 0);
  const yuzde = topH ? Math.round(topV / topH * 100) : 0;
  const dolu = o.kota.filter(q => q.ok).length;
  const vardi = o.ortakOk, bitti = !vardi && gun === 6;
  const konum = vardi || gun >= 5 ? 1 : gun / 5;
  const duman = vardi || bitti ? 0 : Math.max(1, Math.min(5, 1 + Math.round(yuzde / 25)));
  const kalan = o.kota.filter(q => !q.ok).sort((a, b) => (a.h - a.v) - (b.h - b.v));
  let metin;
  if (vardi) metin = `<b>Hedef tamam.</b> Beş vagon dolu, tren Cumartesi istasyonunda. Tebrikler ${esc(KISA(k))}.`;
  else if (bitti) metin = `Bu sefer <b>${dolu}/5 vagonla</b> tamamlandı. Pazartesi yeni sefer başlıyor.`;
  else if (gun === 5) metin = `<b>Son durak bugün.</b> ${5 - dolu} vagon daha dolarsa tren istasyona tam girer.`;
  else metin = `<b>${dolu}/5 vagon dolu.</b>${kalan[0] ? ` En yakın vagon: ${TRN_KISA[kalan[0].id]} (${kalan[0].h - kalan[0].v} kaldı).` : ''}`;
  /* ekran yeniden çizilince (veri yenilemesi) giriş hareketleri tekrar oynamaz; değer değişirse oynar */
  const imza = k + wk + o.kota.map(q => q.v).join(',');
  const sabit = TREN_SON === imza; TREN_SON = imza;
  let konfeti = false;
  if (vardi && !sabit) { try { konfeti = /[?&]trenkutla=1/.test(location.search) || !localStorage.getItem('cep_tren_kutla_' + wk); localStorage.setItem('cep_tren_kutla_' + wk, '1'); } catch (e) { konfeti = true; } }
  const durak = TRN_GUN.map((g, i) => `<li class="${i < gun || vardi ? 'gecti' : i === gun ? 'simdi' : ''}${i === 5 ? ' son' : ''}"><i></i><span>${g}</span></li>`).join('');
  const dumanH = Array.from({ length: duman }, (_, i) => `<i style="animation-delay:${(i * 0.6).toFixed(1)}s"></i>`).join('');
  const lejant = o.kota.map(q => `<button type="button" data-git="kaydet" class="${q.ok ? 'ok' : ''}"><i style="background:${q.ok ? '#4ADE80' : (KOTA_RENK[q.id] || '#5B9BFF')}"></i>${TRN_KISA[q.id]} <b>${Math.min(q.v, q.h)}/${q.h}</b></button>`).join('');
  return `<section class="kart tren${vardi ? ' vardi' : ''}${bitti ? ' bitti' : ''}${sabit ? ' sabit' : ''}" aria-label="Haftanın rotası">
    <div class="trbas"><span class="trust">HAFTANIN ROTASI</span><b>Pazartesi kalkış · Cumartesi varış</b><span class="tryuz">${vardi ? '✓ Hedef tamam' : '%' + yuzde}</span></div>
    <div class="trhat" style="--k:${konum}">
      <div class="trtren"><div class="trduman">${dumanH}</div>${trenSvg(o.kota)}</div>
      <div class="trray"><i class="trdolu"></i></div>
      <ol class="trdurak">${durak}</ol>
      ${konfeti ? trenKonfeti(36) : ''}
    </div>
    <div class="trlej">${lejant}</div>
    <p class="trmetin">${metin}</p>
  </section>`;
}
