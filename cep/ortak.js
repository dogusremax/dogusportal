/* Doğuş Cep · Ortaklık iste (Umut 13.12 "hepsi"): ofis portföyüne müşterisi uyan danışman, sorumlu danışmandan
   Cep içinden ortaklık ister. Sorumlu danışman Bugün ekranında Kabul/Ret der; kabul edilince iki taraf birbirinin
   telefonunu görür. Müşterinin yalnız ilk adı gider. WhatsApp otomatik gitmez. Veri: DT CepOrtak. */
const OR = { gelen: null, giden: [], t: 0, yuk: false, acik: null };
const OR_GOR = 'cep_ortak_gor_v1';
const orGor = () => { try { return JSON.parse(localStorage.getItem(OR_GOR) || '{}'); } catch (e) { return {}; } };
async function orYukle(zorla) {
  if (!CO() || CO().isAdmin || S.goz || OR.yuk) return;
  if (!zorla && OR.gelen && Date.now() - OR.t < 120000) return;
  OR.yuk = true;
  try { const r = await pfApi('cepOrtak'); if (r && r.success) { OR.gelen = r.gelen || []; OR.giden = r.giden || []; } else if (!OR.gelen) OR.gelen = []; }
  catch (e) { if (!OR.gelen) OR.gelen = []; }
  finally { OR.t = Date.now(); OR.yuk = false; }
  if (S.sekme === 'bugun' || S.sekme === 'portfoy') ciz();
}
const orIlk = s => String(s || '').trim().split(' ')[0];
function orTelBtn(tel, ad) {
  if (!tel) return '';
  return `<a class="ogkutla" href="${esc(telAra(tel))}">Ara</a><a class="ogkutla" href="${esc(telWa(tel) + '?text=' + encodeURIComponent(`Merhaba ${orIlk(ad)}, Cep'teki ortaklık için yazıyorum.`))}" target="_blank" rel="noopener">WhatsApp</a>`;
}
/* Ofis portföyü detayında: ortaklık iste formu */
function orOfisAlan(p) {
  if (!CO() || CO().isAdmin || S.goz || !p.dId || p.dId === CO().id) return '';
  if (!OR.gelen) orYukle();
  const v = (OR.giden || []).filter(x => x.anahtar === p.anahtar);
  const durum = v.map(x => `<div class="ogsatir"><span class="uyana"><b>${esc(x.musteri || 'Müşteriniz')} için istediniz</b><small>${esc(pfGun(x.tarih.slice(0, 10)))} · ${x.durum === 'kabul' ? '✅ kabul etti' : x.durum === 'ret' ? 'uygun görmedi' : 'cevap bekleniyor'}</small></span><span class="rfbtn">${x.durum === 'kabul' ? orTelBtn(x.tel, x.kim) : ''}</span></div>`).join('');
  const L = (K.liste || []).filter(m => !/Mülk sahibi/.test(String(m.tip || ''))).map(m => ({ m, u: typeof pfUyumlu === 'function' ? pfUyumlu(m, p) : null }))
    .sort((a, b) => (b.u ? b.u.puan + 10 : 0) - (a.u ? a.u.puan + 10 : 0) || String(a.m.ad).localeCompare(String(b.m.ad), 'tr'));
  const form = OR.acik === p.dId + '|' + p.anahtar ? `<label class="orl">Müşterin<select id="orMusteri"><option value="">Seç…</option>${L.map(({ m, u }) => `<option value="${esc(m.id)}">${esc(m.ad || 'İsimsiz')}${u ? ' · uygun' : ''}</option>`).join('')}</select></label>
      <label class="orl">Not (isteğe bağlı)<textarea id="orNot" rows="2" maxlength="300" placeholder="Ör. Cumartesi göstermek istiyorum"></textarea></label>
      <div class="ikili-b"><button class="ana" type="button" data-orgonder="${esc(p.dId + '|' + p.anahtar)}">İsteği gönder</button><button class="ana ikincil" type="button" data-orvazgec="1">Vazgeç</button></div>
      <p class="not">${esc(orIlk(p.danisman))} isteği Cep'te görür. Müşterinin yalnız ilk adı gider.</p><p id="orMesaj" class="mesaj" role="status"></p>`
    : `<div class="ikili-b"><button class="ana" type="button" data-oracik="${esc(p.dId + '|' + p.anahtar)}" style="grid-column:1/-1">🤝 Ortaklık iste</button></div>`;
  return `<section class="kart"><h2>Ortaklık</h2>${durum}${form}</section>`;
}
/* Bugün: gelen bekleyen istekler + giden cevaplananlar */
function bugunOrtakKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  if (!OR.gelen) { orYukle(); return ''; }
  const g = orGor();
  const gelen = OR.gelen.filter(x => x.durum === 'bekliyor');
  const cevap = OR.giden.filter(x => x.durum !== 'bekliyor' && !g[x.id]);
  const kabul = OR.gelen.filter(x => x.durum === 'kabul' && !g[x.id]);
  if (!gelen.length && !cevap.length && !kabul.length) return '';
  return `<section class="kart ogkart"><h2>🤝 Ortaklık istekleri</h2>
    ${gelen.map(x => `<div class="ogsatir orsatir"><span class="uyana"><b>${esc(x.kim)}</b><small>${esc(pfKisaAdres(x.adres))} · müşterisi ${esc(x.musteri || '-')}</small>${x.not ? `<small class="ornot">“${esc(x.not)}”</small>` : ''}</span><span class="rfbtn"><button class="ogkutla" data-orcevap="${esc(x.id)}" data-kabul="1">Kabul</button><button class="link" data-orcevap="${esc(x.id)}" data-kabul="0">Uygun değil</button></span></div>`).join('')}
    ${kabul.map(x => `<div class="ogsatir"><span class="uyana"><b>${esc(x.kim)} ile ortaksınız ✅</b><small>${esc(pfKisaAdres(x.adres))} · müşterisi ${esc(x.musteri || '-')}</small></span><span class="rfbtn">${orTelBtn(x.tel, x.kim)}<button class="link" data-orgor="${esc(x.id)}">Tamam</button></span></div>`).join('')}
    ${cevap.map(x => `<div class="ogsatir"><span class="uyana"><b>${esc(x.kim)} ${x.durum === 'kabul' ? 'kabul etti ✅' : 'uygun görmedi'}</b><small>${esc(pfKisaAdres(x.adres))} · ${esc(x.musteri || '')}</small></span><span class="rfbtn">${x.durum === 'kabul' ? orTelBtn(x.tel, x.kim) : ''}<button class="link" data-orgor="${esc(x.id)}">Tamam</button></span></div>`).join('')}
    <p id="orCevapMesaj" class="mesaj" role="status"></p></section>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.oracik) { OR.acik = d.oracik; if (!K.liste && typeof kisiYukle === 'function') kisiYukle(); ciz(); return; }
  if (d.orvazgec) { OR.acik = null; ciz(); return; }
  if (d.orgor) { const g = orGor(); g[d.orgor] = 1; try { localStorage.setItem(OR_GOR, JSON.stringify(g)); } catch (x) {} ciz(); return; }
  if (d.orgonder) {
    const p = (PF.ofis || []).find(x => x.dId + '|' + x.anahtar === d.orgonder), msg = $('#orMesaj');
    const m = (K.liste || []).find(x => x.id === ($('#orMusteri') || {}).value);
    if (!p) return;
    if (!m) { if (msg) { msg.textContent = 'Müşteri seçimi gerekli.'; msg.className = 'mesaj hata'; } return; }
    b.disabled = true; if (msg) { msg.textContent = 'Gönderiliyor…'; msg.className = 'mesaj'; }
    try {
      const r = await pfApi('cepOrtakYaz', { islem: 'iste', sahip: p.dId, anahtar: p.anahtar, adres: p.adres, musteri: orIlk(m.ad), not: (($('#orNot') || {}).value || '').trim() });
      if (!r || !r.success) throw new Error((r && r.error) || 'Gönderilemedi');
      OR.acik = null; await orYukle(true); ciz();
    } catch (x) { b.disabled = false; if (msg) { msg.textContent = x.message || 'Bağlantı hatası, tekrar deneyebilirsiniz.'; msg.className = 'mesaj hata'; } }
    return;
  }
  if (d.orcevap) {
    const kabul = d.kabul === '1', msg = $('#orCevapMesaj'); b.disabled = true;
    try {
      const r = await pfApi('cepOrtakYaz', { islem: 'cevap', id: d.orcevap, kabul });
      if (!r || !r.success) throw new Error((r && r.error) || 'Kaydedilemedi');
      const x = (OR.gelen || []).find(y => y.id === d.orcevap); if (x) { x.durum = kabul ? 'kabul' : 'ret'; x.tel = r.tel || ''; }
      ciz();
    } catch (x) { b.disabled = false; if (msg) { msg.textContent = x.message || 'Bağlantı hatası, tekrar deneyebilirsiniz.'; msg.className = 'mesaj hata'; } }
  }
});
