/* Doğuş Cep · Etki çevresi araması, kayıtlı (Umut 15.12: "etki aramasını da artık resmiyete kavuşturalım. isim soy isim
   telefon numarası. hatırlatma yaz." · "manuel girilmeyecek artık").
   Kaydet › Etki çevresi: ad + soyad + telefon zorunlu; yakınlık, sonuç, not ve hatırlatma isteğe bağlı.
   Sunucu (Danışman Takip Etki.js, cepEtki) "CepEtki" sayfasına yazar; Aktiviteler'e 'etki' yalnız bu kayıtla düşer.
   Aynı numara aynı hafta bir kez sayılır. Hatırlatma Takvimim'e "Etki çevresi: Ad Soyad" olarak düşer; o gün Bugün › Günün planı'nda
   görünür, dokununca bu form o kişiyle dolu açılır, kaydedince hatırlatma "yapıldı" olur. */
const ET = { liste: null, t: 0, yuk: false, on: null, gonder: false };
const ET_YAKIN = ['Aile / akraba', 'Arkadaş', 'Komşu', 'İş çevresi', 'Eski müşteri', 'Diğer'];
const ET_SONUC = ['Görüştük', 'Ulaşılamadı', 'Referans verdi', 'Alım-satım düşünüyor'];
const ET_HAT = [['', 'Yok'], ['7', '1 hafta'], ['30', '1 ay'], ['90', '3 ay'], ['180', '6 ay'], ['tarih', 'Tarih seç']];
const ET_ONEK = 'Etki çevresi: ';
const etNet = v => { let d = String(v || '').replace(/\D/g, ''); if (d.length === 12 && d.startsWith('90')) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return /^[2-5]\d{9}$/.test(d) ? d : ''; };
const etBicim = v => { let d = String(v || '').replace(/\D/g, ''); if (d.startsWith('90') && d.length > 10) d = d.slice(2); if (d && d[0] !== '0') d = '0' + d; d = d.slice(0, 11); return [d.slice(0, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean).join(' '); };
const etGunSonra = n => { const d = new Date(Date.now() + 3 * 3600e3); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const etTarihYaz = ymd => ymd ? `${+ymd.slice(8)} ${AYLAR[+ymd.slice(5, 7) - 1]}${ymd.slice(0, 4) !== String(new Date().getFullYear()) ? ' ' + ymd.slice(0, 4) : ''}` : '';
async function etYukle(zorla) {
  if (!CO() || CO().isAdmin || S.goz || ET.yuk) return;
  if (!zorla && ET.liste && Date.now() - ET.t < 60000) return;
  ET.yuk = true;
  try { const r = await tkApi('cepEtki', { islem: 'liste' }); if (r && r.success) { ET.liste = r.liste || []; ET.t = Date.now(); } } catch (e) {}
  ET.yuk = false; if (S.sekme === 'kaydet' && S.tur === 'etki') ciz();
}
function etHafta(k) { return S.kayitlar.filter(x => x.k === k && x.t === 'etki' && haftaKey(x.ts) === BU()).length; }
function vEtkiForm(k) {
  if (!ET.liste && !S.goz) setTimeout(etYukle, 0);
  setTimeout(kyDurum, 0);
  const on = ET.on || {}, bugun = etGunSonra(0);
  const cip = (ad, L, sec) => `<input type="hidden" id="${ad}" value="${esc(sec || '')}"><div class="kycip" role="radiogroup" data-etcip="${ad}">${L.map(([v, a]) => `<button type="button" role="radio" aria-checked="${v === (sec || '')}" data-etsec="${esc(v)}">${a}</button>`).join('')}</div>`;
  const rehber = 'contacts' in navigator && 'select' in (navigator.contacts || {});
  const adim1 = `<div class="etkisi"><label><span>Ad</span><input id="etAd" required data-min="2" autocomplete="off" autocapitalize="words" placeholder="Ahmet" value="${esc(on.ad || '')}"></label><label><span>Soyad</span><input id="etSoyad" required data-min="2" autocomplete="off" autocapitalize="words" placeholder="Yılmaz" value="${esc(on.soyad || '')}"></label></div>
    <label class="ettel"><span>Telefon</span><input id="etTel" type="tel" inputmode="tel" required autocomplete="off" placeholder="0 ( 5xx ) xxx xx xx" value="${esc(on.tel ? etBicim(on.tel) : '')}"></label>
    ${rehber ? '<button type="button" class="kybtn etrehber" data-etrehber="1">📒 Rehberden seç</button>' : ''}`;
  const adim2 = `<small class="kyalt">Kim, nasıl geçti?</small>${cip('etYakin', ET_YAKIN.map(x => [x, x]))}${cip('etSonuc', ET_SONUC.map(x => [x, x]))}`;
  const adim3 = `<small class="kyalt">Seçilen gün Takvimim'e "${ET_ONEK}Ad Soyad" olarak düşer, o gün Bugün ekranında hatırlatılır.</small>${cip('etHatSec', ET_HAT, '')}
    <input id="etHat" type="date" min="${bugun}" hidden><p class="ethatyaz" id="etHatYaz" hidden></p>
    <textarea id="etNot" rows="2" maxlength="300" placeholder="Not: örn. kızı Fikirtepe'de ev arıyor, bahar gibi tekrar ara">${esc(on.not || '')}</textarea>`;
  const ist = (n, h) => kyAdim(n, h[0], h[1]).replace(`data-ky="${n}"`, `data-ky="${n}" data-istege="1"`);
  const form = `<form id="etkiForm" class="kart form kyform" novalidate>
    <div class="kyust"><span class="kyik">📇</span><div><h2>Etki çevresi araması</h2><small>Ad, soyad ve telefonla kaydedilen arama sayılır.</small></div></div>
    ${on.tkId ? `<div class="ethatbant"><span>⏰</span><div class="f"><b>Hatırlatma: ${esc((on.ad || '') + ' ' + (on.soyad || ''))}</b><small>${on.tel ? 'Arayıp sonucu kaydedin; hatırlatma yapıldı olarak işaretlenir.' : ''}</small></div>${on.tel ? `<a class="kyek" href="tel:0${esc(on.tel)}">📞 Ara</a>` : ''}</div>` : ''}
    ${kyAdim(1, 'Aranan kişi', adim1)}
    ${ist(2, ['Görüşme <em class="etist">isteğe bağlı</em>', adim2])}
    ${ist(3, ['Hatırlatma <em class="etist">isteğe bağlı</em>', adim3])}
    <button class="ana kykaydet" type="submit"><span>Kaydet</span><em>Etki +1</em></button>
    <p id="etMesaj" class="mesaj" role="status"></p></form>`;
  const L = (ET.liste || []).slice(0, 6), yak = (ET.liste || []).filter(x => x.hatirlat && x.hatirlat >= bugun).sort((a, b) => a.hatirlat.localeCompare(b.hatirlat)).slice(0, 4);
  const satir = x => `<div class="etsatir"><span class="etbas" aria-hidden="true">${esc((x.ad || '?').charAt(0))}</span><div class="f"><b>${esc(x.ad + ' ' + x.soyad)}</b><small>${esc(TELF(x.tel))}${x.sonuc ? ' · ' + esc(x.sonuc) : ''}</small></div><small class="etzaman">${esc(TRT(x.ts.slice(0, 10)).slice(0, 5))}${x.sayildi ? '' : '<br><i>sayılmadı</i>'}</small></div>`;
  const yan = `<aside class="kart kyyan"><div class="sb"><h2>Bu hafta</h2><b class="num">${etHafta(k)}</b></div>
    <ul class="kykural"><li><b>📇 Kim aradı, kimi aradı</b><span>Ad, soyad ve telefon olmadan arama sayılmaz; elle sayı girilmez.</span></li><li><b>🔁 Haftada bir kez</b><span>Aynı numara aynı hafta ikinci kez sayılmaz; not ve hatırlatma yine kaydedilir.</span></li><li><b>⏰ Hatırlatma</b><span>Takvimim'e düşer, günü gelince Bugün ekranında çıkar.</span></li><li><b>🔒 Gizli</b><span>Kişi bilgisi yalnız kaydeden danışmanda görünür; yönetim yalnız sayıyı ve kontrol sonucunu görür.</span></li></ul>
    ${yak.length ? `<h2 class="etalt">Yaklaşan hatırlatmalar</h2>${yak.map(x => `<div class="etsatir"><span class="etbas hat" aria-hidden="true">⏰</span><div class="f"><b>${esc(x.ad + ' ' + x.soyad)}</b><small>${esc(x.not || x.tel)}</small></div><small class="etzaman">${esc(etTarihYaz(x.hatirlat))}</small></div>`).join('')}` : ''}
    <h2 class="etalt">Son aramalar</h2>${ET.liste ? (L.length ? L.map(satir).join('') : '<p class="not">Henüz kayıt yok. İlk aramayı soldan kaydedin.</p>') : '<p class="not">Yükleniyor…</p>'}</aside>`;
  return form + yan;
}
function etHatAyarla(v) {
  const h = $('#etHat'), y = $('#etHatYaz'); if (!h) return;
  if (v === 'tarih') { h.hidden = false; h.value = h.value || etGunSonra(30); try { h.showPicker && h.showPicker(); } catch (e) {} }
  else { h.hidden = true; h.value = v ? etGunSonra(+v) : ''; }
  y.hidden = !h.value; y.textContent = h.value ? '⏰ ' + etTarihYaz(h.value) + ' tarihinde hatırlatılacak' : '';
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.etsec !== undefined) {
    const g = b.closest('[data-etcip]'), ad = g.dataset.etcip, i = document.getElementById(ad), ayni = i.value === d.etsec && ad !== 'etHatSec';
    i.value = ayni ? '' : d.etsec; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', !ayni && x === b));
    if (ad === 'etHatSec') etHatAyarla(d.etsec);
    kyDurum(); return;
  }
  if (d.etrehber) {
    try {
      const [c] = await navigator.contacts.select(['name', 'tel'], { multiple: false }); if (!c) return;
      const ad = String((c.name || [])[0] || '').trim().split(/\s+/), tel = (c.tel || []).map(etNet).find(Boolean) || '';
      if (ad.length) { $('#etSoyad').value = ad.length > 1 ? ad.pop() : ''; $('#etAd').value = ad.join(' '); }
      if (tel) $('#etTel').value = etBicim(tel);
      kyDurum();
    } catch (x) {}
    return;
  }
  if (d.etkitk) {   // Bugün › Günün planı'ndaki hatırlatma
    const r = ((typeof TK !== 'undefined' && TK.liste) || []).find(x => x.id === d.etkitk); if (!r) return;
    const ad = String(r.baslik || '').replace(ET_ONEK, '').trim().split(/\s+/), m = /Tel:\s*([\d ]+)/.exec(r.not || ''), not = String(r.not || '').split(' · ').slice(1).join(' · ');
    ET.on = { tkId: r.id, soyad: ad.length > 1 ? ad.pop() : '', ad: ad.join(' '), tel: m ? etNet(m[1]) : '', not };
    S.sekme = 'kaydet'; S.tur = 'etki'; ciz(); window.scrollTo(0, 0); return;
  }
  if (d.tur && d.tur !== 'etki') ET.on = null;
});
document.addEventListener('input', e => { if (e.target.id === 'etTel') { const p = e.target.selectionStart === e.target.value.length; e.target.value = etBicim(e.target.value); if (p) e.target.setSelectionRange(e.target.value.length, e.target.value.length); } });
document.addEventListener('change', e => { if (e.target.id === 'etHat') { const y = $('#etHatYaz'); y.hidden = !e.target.value; y.textContent = e.target.value ? '⏰ ' + etTarihYaz(e.target.value) + ' tarihinde hatırlatılacak' : ''; } });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'etkiForm') return; e.preventDefault();
  const yaz = (t, iyi) => { const m = $('#etMesaj'); if (m) { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  if (S.goz) { yaz('Önizleme: danışman gözüyle bakarken kayıt yapılmaz.'); return; }
  if (ET.gonder) return;
  const v = { ad: $('#etAd').value.trim(), soyad: $('#etSoyad').value.trim(), tel: etNet($('#etTel').value), yakinlik: $('#etYakin').value, sonuc: $('#etSonuc').value, not: $('#etNot').value.trim(), hatirlat: $('#etHat').value };
  if (v.ad.length < 2 || v.soyad.length < 2) { yaz('Ad ve soyad gerekli.'); return; }
  if (!v.tel) { yaz('Telefon numarası 10 haneli olmalı (0 ( 5xx ) xxx xx xx).'); return; }
  { const h = typeof kfTelHata === 'function' ? kfTelHata(v.tel, v.ad + ' ' + v.soyad, { sabit: 1 }) : ''; if (h) { yaz('Telefon: ' + h + '.'); return; } }   // ortak kimlik filtresi (16.12)
  if (ET.on && ET.on.tkId) v.tkId = ET.on.tkId;
  ET.gonder = true; yaz('Kaydediliyor…', 1);
  try {
    const r = await tkApi('cepEtki', { islem: 'ekle', ...v });
    if (!r || !r.success) { yaz((r && r.error) || 'Kaydedilemedi.'); return; }
    if (r.aktivite) S.kayitlar.push({ id: r.aktivite, k: CO().id, t: 'etki', o: 'etki', ts: r.timestamp || new Date().toISOString(), mulk: v.ad + ' ' + v.soyad.charAt(0) + '.' });
    (ET.liste = ET.liste || []).unshift({ id: r.id, ts: r.timestamp || new Date().toISOString(), ad: v.ad, soyad: v.soyad, tel: etBicim(v.tel), yakinlik: v.yakinlik, sonuc: v.sonuc, not: v.not, hatirlat: v.hatirlat, sayildi: !!r.aktivite });
    if (r.takvim || v.tkId) tkYukle(true);
    ET.on = null; ciz();
    yaz(r.tekrar ? 'Kaydedildi. Bu numara bu hafta zaten sayılmıştı, sayı artmadı.' : `✓ Kaydedildi, etki +1.${r.takvim ? ' Hatırlatma Takvimim\'e yazıldı.' : ''}`, 1);
  } catch (x) { yaz('Bağlantı hatası, tekrar deneyin.'); }
  finally { ET.gonder = false; }
});
