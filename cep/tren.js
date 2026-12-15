/* Haftalık hedef treni (Umut 15.12 "pazartesi tren kalkıyor, hedefler yapıldıkça vagonlar doluyor, dumanı artıyor,
   hedefi tutturunca istasyonda kalabalık, konfeti, alkış"). Bugün ekranında kota kartının altında ince şerit.
   Vagonlar gerçek haftalık kayıtlardan dolar (ortak kota); elle doldurma yok, kişi yalnız kendi trenini görür. */
const TRN_VAGON = { musteri: ['👥', 'Müşteri'], story: ['📸', 'Story'], icerik: ['✍️', 'İçerik'], fsbo: ['📞', 'FSBO'], gun: ['📅', 'Gün'] };
const TRN_GUN = ['Pzt', 'Sal', 'Çrş', 'Prş', 'Cum', 'Cmt'];
const TRN_RENK = ['#7C3AED', '#2563EB', '#DC2626', '#F59E0B', '#16A34A', '#EC4899', '#0EA5E9', '#F97316'];

function trenLoko() {
  return `<svg class="trloko" viewBox="0 0 132 86" aria-hidden="true">
    <rect x="4" y="70" width="124" height="5" rx="2" fill="#1F2937"/>
    <rect x="62" y="12" width="46" height="46" rx="6" fill="#0A2A6B"/>
    <rect x="70" y="20" width="30" height="20" rx="4" fill="#BFE3FF"/><rect x="70" y="20" width="30" height="6" rx="3" fill="#fff" opacity=".55"/>
    <rect x="58" y="6" width="54" height="9" rx="4" fill="#D7192F"/>
    <rect x="14" y="30" width="56" height="30" rx="14" fill="#123B95"/>
    <rect x="22" y="30" width="5" height="30" fill="#D7192F"/><rect x="44" y="30" width="5" height="30" fill="#D7192F"/>
    <rect x="22" y="14" width="13" height="18" rx="2" fill="#1F2937"/><rect x="18" y="10" width="21" height="7" rx="3" fill="#374151"/>
    <circle cx="12" cy="45" r="7" fill="#FDE68A"/><circle cx="12" cy="45" r="3.5" fill="#fff"/>
    <path d="M2 70 L14 56 L22 56 L22 70 Z" fill="#D7192F"/>
    <rect x="10" y="58" width="112" height="9" rx="3" fill="#0A1F55"/>
    <g class="trtek"><circle cx="34" cy="70" r="11" fill="#111827"/><circle cx="34" cy="70" r="5" fill="#9CA3AF"/><rect x="33" y="60" width="2" height="20" fill="#9CA3AF"/></g>
    <g class="trtek"><circle cx="62" cy="70" r="11" fill="#111827"/><circle cx="62" cy="70" r="5" fill="#9CA3AF"/><rect x="61" y="60" width="2" height="20" fill="#9CA3AF"/></g>
    <g class="trtek"><circle cx="100" cy="72" r="9" fill="#111827"/><circle cx="100" cy="72" r="4" fill="#9CA3AF"/><rect x="99" y="64" width="2" height="16" fill="#9CA3AF"/></g>
    <rect x="30" y="68" width="74" height="3" rx="1.5" fill="#6B7280"/>
  </svg>`;
}

function trenKalabalik() {
  const kisiler = ['🙋‍♀️', '👏', '🙌', '🧑‍💼', '🙋‍♂️', '👩‍💼', '🎉', '👏', '🙌', '🙋‍♀️', '👨‍💼', '🥳', '👏', '🙋‍♂️', '👩‍💼', '🙌', '🧑‍💼', '👏', '🙋‍♀️', '🥳', '👨‍💼', '🙌', '👏', '🙋‍♂️'];
  return `<div class="trkalab" aria-hidden="true">${kisiler.map((e, i) => `<span style="--g:${(i * 0.13 % 0.7).toFixed(2)}s">${e}</span>`).join('')}</div>`;
}
function trenKonfeti(n) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const x = (i * 37 % 100), g = ((i * 0.17) % 2.2).toFixed(2), s = (2.4 + (i % 5) * 0.35).toFixed(2), r = TRN_RENK[i % TRN_RENK.length];
    h += `<i style="left:${x}%;background:${r};animation-delay:${g}s;animation-duration:${s}s;--d:${(i % 2 ? 1 : -1) * (40 + i % 60)}px"></i>`;
  }
  return `<div class="trkonf" aria-hidden="true">${h}</div>`;
}

let TREN_SON = '';
function bugunTrenKart(k) {
  if (typeof S === 'undefined' || !k) return '';
  const wk = BU(), o = ozet(k, wk);
  const gun = (yerel(simdi()).getUTCDay() + 6) % 7;   // 0 Pzt … 5 Cmt, 6 Paz
  const topH = o.kota.reduce((a, q) => a + q.h, 0), topV = o.kota.reduce((a, q) => a + Math.min(q.v, q.h), 0);
  const yuzde = topH ? Math.round(topV / topH * 100) : 0;
  const dolu = o.kota.filter(q => q.ok).length;
  const vardi = o.ortakOk;
  const bitti = !vardi && gun === 6;
  const ilerle = vardi || gun >= 5 ? 1 : gun / 5;
  const duman = vardi ? 0 : Math.max(1, Math.min(7, 1 + Math.round(yuzde / 16)));
  const kalan = o.kota.filter(q => !q.ok).sort((a, b) => (a.h - a.v) - (b.h - b.v));
  const yakin = kalan[0];
  const ad = esc(KISA(k));
  let metin;
  if (vardi) metin = `<b>Tebrikler ${ad}!</b> 5/5 vagon dolu, tren istasyonda karşılandı. Pazartesi yeni sefer.`;
  else if (bitti) metin = `Bu sefer <b>${dolu}/5 vagonla</b> tamamlandı. Pazartesi sabahı yeni sefer kalkıyor.`;
  else if (gun === 5) metin = `<b>Son durak bugün!</b> ${5 - dolu} vagon daha dolarsa tren istasyonda kalabalıkla karşılanır.`;
  else metin = `<b>${dolu} vagon dolu</b>, ${5 - dolu} vagon yolda. Son durak Cumartesi.${yakin ? ` En yakın vagon: ${TRN_VAGON[yakin.id][1]} (${yakin.h - yakin.v} kaldı).` : ''}`;
  const durak = TRN_GUN.map((g, i) => {
    const c = i < gun || vardi ? 'gecti' : i === gun ? 'simdi' : '';
    return `<li class="${c}${i === 5 ? ' son' : ''}"><i>${i === 5 ? (vardi ? '🎉' : '🏁') : ''}</i><span>${g}</span>${i === Math.min(gun, 5) && !vardi ? '<b class="trmini" aria-hidden="true">🚂</b>' : ''}</li>`;
  }).join('');
  const vagon = o.kota.map(q => {
    const oran = q.h ? Math.min(1, q.v / q.h) : 1, [ik, kisa] = TRN_VAGON[q.id];
    return `<button type="button" class="trvagon${q.ok ? ' ok' : ''}" data-git="kaydet" style="--c:${q.ok ? '#22C55E' : (KOTA_RENK[q.id] || '#5B9BFF')};--o:${(oran * 100).toFixed(0)}%" aria-label="${esc(q.ad)} ${q.v} / ${q.h}">
      <span class="trkasa"><span class="trdolu"></span><em>${ik}</em><b>${Math.min(q.v, q.h)}/${q.h}</b>${q.ok ? '<i class="trtik">✓</i>' : ''}</span>
      <span class="trtekv"><i class="trtek"></i><i class="trtek"></i></span><small>${kisa}</small></button>`;
  }).join('');
  const dumanH = Array.from({ length: duman }, (_, i) => `<i style="animation-delay:${(i * 0.45).toFixed(2)}s;--s:${(0.7 + yuzde / 160).toFixed(2)}"></i>`).join('');
  const kutlaAnahtar = 'cep_tren_kutla_' + wk;
  let konfeti = false;
  if (vardi) { try { konfeti = /[?&]trenkutla=1/.test(location.search) || !localStorage.getItem(kutlaAnahtar); localStorage.setItem(kutlaAnahtar, '1'); } catch (e) { konfeti = true; } }
  /* ekran yeniden çizilince (veri yenilemesi) vagon dolma ve istasyona giriş tekrar oynamaz; değer değişirse oynar */
  const imza = k + wk + o.kota.map(q => q.v).join(',');
  const sabit = TREN_SON === imza; TREN_SON = imza;
  if (sabit) konfeti = false;
  return `<section class="kart tren${vardi ? ' vardi' : ''}${bitti ? ' bitti' : ''}${sabit ? ' sabit' : ''}" aria-label="Haftanın treni">
    <div class="trbas"><b>🚂 Haftanın treni</b><small>Pzt kalkış · Cmt varış</small><span class="tryuz">%${yuzde}</span></div>
    <ol class="trrota">${durak}</ol>
    <div class="trsahne" style="--ilerle:${ilerle}">
      <div class="trgok"><i class="trbulut b1"></i><i class="trbulut b2"></i><i class="trbulut b3"></i></div>
      <div class="trtepe${vardi || bitti ? ' dur' : ''}"></div><div class="trdirek${vardi || bitti ? ' dur' : ''}"></div>
      ${vardi ? '<div class="tristas" aria-hidden="true"><div class="tricati"></div><div class="trtabela">CUMARTESİ İSTASYONU</div><div class="trbayrak">🎈🎈🎈</div></div>' : ''}
      <div class="trray${vardi || bitti ? ' dur' : ''}"></div>
      <div class="trtren${vardi || bitti ? ' dur' : ''}"><div class="trvagonlar">${vagon}</div><div class="trlokokap"><div class="trduman">${dumanH}</div>${trenLoko()}</div></div>
      ${vardi ? trenKalabalik() + `<div class="trtebrik">🎉 Tebrikler ${ad}! 👏</div>` : ''}
      ${vardi && konfeti ? trenKonfeti(46) : ''}
    </div>
    <p class="trmetin">${metin}</p>
  </section>`;
}
