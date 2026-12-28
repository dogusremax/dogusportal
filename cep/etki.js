/* Doğuş Cep · Etki çevresi araması, kayıtlı (Umut 15.12: "etki aramasını da artık resmiyete kavuşturalım. isim soy isim
   telefon numarası. hatırlatma yaz." · "manuel girilmeyecek artık").
   Kaydet › Etki çevresi: ad + soyad + telefon zorunlu; not ve hatırlatma isteğe bağlı.
   Sunucu (Danışman Takip Etki.js, cepEtki) "CepEtki" sayfasına yazar; Aktiviteler'e 'etki' yalnız bu kayıtla düşer.
   Aynı numara aynı hafta bir kez sayılır. Hatırlatma Takvimim'e "Etki çevresi: Ad Soyad" olarak düşer; o gün Bugün › Günün planı'nda
   görünür, dokununca bu form o kişiyle dolu açılır, kaydedince hatırlatma "yapıldı" olur. */
const ET = { liste: null, t: 0, yuk: false, on: null, gonder: false };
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
  const on = ET.on || {}, bugun = etGunSonra(0), adi = [on.ad, on.soyad].filter(Boolean).join(' ');
  const rehber = 'contacts' in navigator && 'select' in (navigator.contacts || {});
  /* Umut 28.12: Sunum'daki kısa form (sunum.js); başlık, açıklama, yakınlık ve görüşme sonucu kalktı */
  const form = `<form id="etkiForm" class="kart form kyform snsade" novalidate>
    ${on.tkId ? `<div class="ethatbant"><span>⏰</span><div class="f"><b>Hatırlatma: ${esc(adi)}</b><small>${on.tel ? 'Arayıp sonucu kaydedin; hatırlatma yapıldı olarak işaretlenir.' : ''}</small></div>${on.tel ? `<a class="kyek" href="tel:0${esc(on.tel)}">📞 Ara</a>` : ''}</div>` : ''}
    ${snKisiAlan('Aranan kişi', 'et', { ad: adi, tel: on.tel ? etBicim(on.tel) : '', ek: rehber ? '<button type="button" class="kybtn etrehber" data-etrehber="1">📒 Rehberden seç</button>' : '' })}
    ${snNotAlan('et', on.not || '')}
    <button class="ana kykaydet" type="submit"><span>Kaydet</span><em>Etki +1</em></button>
    <p id="etMesaj" class="mesaj" role="status"></p>
    <p class="snozel"><span aria-hidden="true">🔒</span> Kişi ve telefonu yalnız siz görebilirsiniz.</p></form>`;
  const L = (ET.liste || []).slice(0, 6), yak = (ET.liste || []).filter(x => x.hatirlat && x.hatirlat >= bugun).sort((a, b) => a.hatirlat.localeCompare(b.hatirlat)).slice(0, 4);
  const satir = x => `<div class="etsatir"><span class="etbas" aria-hidden="true">${esc((x.ad || '?').charAt(0))}</span><div class="f"><b>${esc(x.ad + ' ' + x.soyad)}</b><small>${esc(TELF(x.tel))}${x.sonuc ? ' · ' + esc(x.sonuc) : ''}</small></div><small class="etzaman">${esc(TRT(x.ts.slice(0, 10)).slice(0, 5))}${x.sayildi ? '' : '<br><i>sayılmadı</i>'}</small></div>`;
  const kapali = (id, ad, alt, ic) => `<details class="bgrup snson" data-bgrup="${id}"${BG_ACIK[id] ? ' open' : ''}><summary><span class="f"><b>${ad}</b><small>${esc(alt)}</small></span><i class="bgok" aria-hidden="true"></i></summary><div class="snsonl">${ic}</div></details>`;
  const yan = (yak.length ? kapali('ethat', 'Yaklaşan hatırlatmalar', `İlki ${etTarihYaz(yak[0].hatirlat)}`, yak.map(x => `<div class="etsatir"><span class="etbas hat" aria-hidden="true">⏰</span><div class="f"><b>${esc(x.ad + ' ' + x.soyad)}</b><small>${esc(x.not || x.tel)}</small></div><small class="etzaman">${esc(etTarihYaz(x.hatirlat))}</small></div>`).join('')) : '')
    + (L.length ? kapali('etson', 'Son aramalar', `Bu hafta ${etHafta(k)}`, L.map(satir).join('')) : '');
  return form + yan;
}
/* Hatırlatma tarihi ve saati (Umut 28.12): üç kısa formda ortak. Saat silinirse bildirim sabah 09:00'dan sonra gider */
const ET_GECTI = 'Hatırlatma saati geçmiş. İleri bir saat ya da gün seçebilirsiniz.';
const etHatOku = () => { const h = $('#etHat').value; return { hatirlat: h, hatSaat: h ? $('#etSaat').value : '' }; };
const etHatGecti = v => !!v.hatirlat && new Date(`${v.hatirlat}T${v.hatSaat || '23:59'}:00+03:00`) < Date.now();
function etHatYazCiz() {
  const { hatirlat: h, hatSaat: s } = etHatOku(), y = $('#etHatYaz');
  y.hidden = !h; y.textContent = h ? `⏰ ${etTarihYaz(h)}${s ? ', saat ' + s : ' sabahı'} hatırlatılacak` : '';
}
function etHatAyarla(v) {
  const h = $('#etHat'); if (!h) return;
  $('#etHatSat').hidden = v !== 'tarih'; h.value = v === 'tarih' ? h.value || etGunSonra(1) : '';
  if (v === 'tarih') try { h.showPicker && h.showPicker(); } catch (e) {}
  etHatYazCiz();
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
      if (ad[0]) $('#etAdSoyad').value = ad.join(' ');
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
document.addEventListener('change', e => { if (e.target.id === 'etHat' || e.target.id === 'etSaat') etHatYazCiz(); });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'etkiForm') return; e.preventDefault();
  const yaz = (t, iyi) => { const m = $('#etMesaj'); if (m) { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  if (S.goz) { yaz('Önizleme: danışman gözüyle bakarken kayıt yapılmaz.'); return; }
  if (ET.gonder) return;
  const v = { ...snAyir('et'), not: $('#etNot').value.trim(), ...etHatOku() }; v.tel = etNet(v.tel);
  if (etHatGecti(v)) { yaz(ET_GECTI); return; }
  if (v.ad.length < 2 || v.soyad.length < 2) { yaz('Aranan kişinin adı ve soyadı birlikte gerekli.'); return; }
  if (!v.tel) { yaz('Telefon numarası 10 haneli olmalı (0 ( 5xx ) xxx xx xx).'); return; }
  { const h = typeof kfTelHata === 'function' ? kfTelHata(v.tel, v.ad + ' ' + v.soyad, { sabit: 1 }) : ''; if (h) { yaz('Telefon: ' + h + '.'); return; } }   // ortak kimlik filtresi (16.12)
  if (ET.on && ET.on.tkId) v.tkId = ET.on.tkId;
  ET.gonder = true; yaz('Kaydediliyor…', 1);
  try {
    const r = await tkApi('cepEtki', { islem: 'ekle', ...v });
    if (!r || !r.success) { yaz((r && r.error) || 'Kaydedilemedi.'); return; }
    if (r.aktivite) S.kayitlar.push({ id: r.aktivite, k: CO().id, t: 'etki', o: 'etki', ts: r.timestamp || new Date().toISOString(), mulk: v.ad + ' ' + v.soyad.charAt(0) + '.' });
    (ET.liste = ET.liste || []).unshift({ id: r.id, ts: r.timestamp || new Date().toISOString(), ad: v.ad, soyad: v.soyad, tel: etBicim(v.tel), not: v.not, hatirlat: v.hatirlat, sayildi: !!r.aktivite });
    if (r.takvim || v.tkId) tkYukle(true);
    ET.on = null; ciz();
    yaz(r.tekrar ? 'Kaydedildi. Bu numara bu hafta zaten sayılmıştı, sayı artmadı.' : `✓ Kaydedildi, etki +1.${r.takvim ? ' Hatırlatma Takvimim\'e yazıldı.' : ''}`, 1);
  } catch (x) { yaz('Bağlantı hatası, tekrar deneyin.'); }
  finally { ET.gonder = false; }
});
