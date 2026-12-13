/* Doğuş Cep · Ofis duyuru panosu (Umut 13.12). Yönetici Yönetim ekranından yazar; danışmanın Bugün ekranının
   en üstünde çıkar, "Okudum" der. Yönetici kimin okuduğunu görür. Sunucu: DT cepDuyuru / cepDuyuruYaz. WhatsApp'a gitmez. */
const DY = { liste: null, t: 0, yukleniyor: false, gun: 7, onemli: false, mesaj: '' };
async function dyYukle(zorla) {
  if (!CO() || DY.yukleniyor) return;
  if (!zorla && DY.t && Date.now() - DY.t < 120000) return;
  DY.yukleniyor = true;
  try { const r = await pfApi('cepDuyuru'); if (r && r.success) { DY.liste = r.duyurular || []; DY.t = Date.now(); ciz(); } } catch (e) {} finally { DY.yukleniyor = false; if (!DY.t) DY.t = Date.now(); }
}
const dySaat = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${pfGun(yerel(d).toISOString().slice(0, 10))} ${yerel(d).toISOString().slice(11, 16)}`; };
/* Danışman: Bugün ekranının en üstü */
function bugunDuyuruKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  dyYukle();
  const L = (DY.liste || []).filter(d => d.aktif); if (!L.length) return '';
  const yeni = L.filter(d => !d.okudum), eski = L.filter(d => d.okudum);
  return `<section class="kart dykart ${yeni.some(d => d.onemli) ? 'onemli' : ''}"><div class="sb"><h2>📣 Ofis duyurusu</h2>${yeni.length ? `<b class="num">${yeni.length} yeni</b>` : ''}</div>
    ${yeni.map(d => `<div class="dysatir dyyeni">${d.onemli ? '<span class="pill kirmizi">Önemli</span>' : ''}<p>${esc(d.metin)}</p><small>${esc(d.yazan)} · ${dySaat(d.tarih)}</small><button class="ana" type="button" data-dyoku="${esc(d.id)}">Okudum</button></div>`).join('')}
    ${eski.length ? `<details class="dyeski"><summary>Okunanlar (${eski.length})</summary>${eski.map(d => `<div class="dysatir"><p>${esc(d.metin)}</p><small>${esc(d.yazan)} · ${dySaat(d.tarih)}</small></div>`).join('')}</details>` : ''}
  </section>`;
}
/* Yönetici: yaz + okuma durumu */
function yonetimDuyuruKart() {
  if (!CO() || !CO().isAdmin || S.goz) return '';
  dyYukle();
  return `<section class="kart form dyyon"><h2>📣 Ofis duyurusu</h2>
    <textarea id="dyMetin" rows="3" maxlength="600" data-ses placeholder="Örn: Yarın 10:00'da ofis toplantısı var, herkes gelsin."></textarea>
    <div class="kcip">${[1, 3, 7, 14].map(g => `<button type="button" data-dygun="${g}" aria-pressed="${DY.gun === g}">${g === 1 ? '1 gün' : g + ' gün'}</button>`).join('')}<button type="button" data-dyonemli="1" aria-pressed="${DY.onemli}">❗ Önemli</button></div>
    <button class="ana" type="button" data-dyyaz="1">Duyuruyu yayınla</button><p id="dyMesaj" class="mesaj" role="status">${esc(DY.mesaj)}</p>
    ${!DY.liste ? '<div class="iskelet"><i></i></div>' : DY.liste.map(d => { const ok = d.okuyanlar || {}, n = IDS.filter(k => ok[k]).length, eksik = IDS.filter(k => !ok[k]); return `<div class="dysatir ${d.aktif ? '' : 'soluk'}">${d.onemli ? '<span class="pill kirmizi">Önemli</span>' : ''}<p>${esc(d.metin)}</p><small>${dySaat(d.tarih)} · ${d.aktif ? 'bitiş ' + dySaat(d.bitis) : 'süresi doldu'}</small>
      <div class="sb kucuk"><b>${n}/${IDS.length} okudu</b>${d.aktif ? `<button class="link kirmizi" type="button" data-dysil="${esc(d.id)}">Kaldır</button>` : ''}</div>${eksik.length && d.aktif ? `<small class="dyeksik">Okumayan: ${esc(eksik.map(k => KISA(k)).join(', '))}</small>` : ''}</div>`; }).join('')}
  </section>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.dyoku) { const x = (DY.liste || []).find(y => y.id === d.dyoku); if (x) x.okudum = true; ciz(); pfApi('cepDuyuruYaz', { islem: 'oku', id: d.dyoku }).catch(() => {}); return; }
  if (d.dygun) { DY.gun = +d.dygun; DY.metin = ($('#dyMetin') || {}).value; ciz(); const t = $('#dyMetin'); if (t && DY.metin) t.value = DY.metin; return; }
  if (d.dyonemli) { DY.onemli = !DY.onemli; DY.metin = ($('#dyMetin') || {}).value; ciz(); const t = $('#dyMetin'); if (t && DY.metin) t.value = DY.metin; return; }
  if (d.dysil) { DY.liste = (DY.liste || []).filter(y => y.id !== d.dysil); ciz(); pfApi('cepDuyuruYaz', { islem: 'sil', id: d.dysil }).catch(() => {}); return; }
  if (d.dyyaz) {
    const metin = (($('#dyMetin') || {}).value || '').trim(), p = $('#dyMesaj');
    if (!metin) { if (p) { p.textContent = 'Duyuru metnini yaz.'; p.className = 'mesaj hata'; } return; }
    b.disabled = true; b.textContent = 'Yayınlanıyor…';
    try {
      const r = await pfApi('cepDuyuruYaz', { islem: 'ekle', metin, gun: DY.gun, onemli: DY.onemli });
      if (!r.success) throw new Error(r.error || '');
      DY.onemli = false; DY.metin = ''; DY.mesaj = '✓ Yayınlandı. Danışmanlar Cep\'i açınca görecek.'; await dyYukle(true); ciz();
    } catch (z) { b.disabled = false; b.textContent = 'Duyuruyu yayınla'; if (p) { p.textContent = 'Yayınlanamadı' + (z.message ? ': ' + z.message : '') + '.'; p.className = 'mesaj hata'; } }
  }
});
