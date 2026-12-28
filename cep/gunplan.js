/* Doğuş Cep · Günün planı (Umut 13.12): Bugün ekranının başında, mevcut verilerden seçilen en önemli 3 iş.
   Kaynaklar: Takvimim, Kişiler (geciken takip), müşteri geri bildirimi, portföy linkine bakanlar, yetki bitişi,
   fiyat düşüren FSBO, özel günler, haftalık kota. "Yaptım" işareti o gün için telefonda saklanır; sunucuya bir şey yazılmaz. */
const GP_V = 'cep_gunplan_v1';
const gpOku = () => { try { const c = JSON.parse(localStorage.getItem(GP_V) || '{}'); return c.g === bugunYmd() ? c : { g: bugunYmd(), ok: {} }; } catch (e) { return { g: bugunYmd(), ok: {} }; } };
function gpAdaylar() {
  const A = [], ekle = (puan, id, ikon, metin, alt, git) => A.push({ puan, id, ikon, metin, alt, git });
  const bugun = bugunYmd();
  /* Etki çevresi hatırlatması (Umut 15.12): günü gelen ya da son 7 günde kaçan; dokununca Kaydet › Etki çevresi o kişiyle açılır */
  const etk = r => typeof ET_ONEK !== 'undefined' && String(r.baslik || '').startsWith(ET_ONEK);
  if (typeof TK !== 'undefined' && TK.liste) TK.liste.filter(r => etk(r) && !r.bitti && r.tarih <= bugun).forEach(r =>
    ekle(r.tarih < bugun ? 87 : 86, 'et' + r.id, '📇', `${r.saat && r.tarih === bugun ? r.saat + ' · ' : ''}${String(r.baslik).slice(ET_ONEK.length)} ile konuş`, `Etki çevresi hatırlatması${r.tarih < bugun ? ' · ' + tarihYaz(r.tarih) + ' idi' : ''}${String(r.not || '').split(' · ')[1] ? ' · ' + String(r.not).split(' · ').slice(1).join(' · ') : ''}`, `data-etkitk="${esc(r.id)}"`));
  if (typeof TK !== 'undefined' && TK.liste) TK.liste.filter(r => r.tarih === bugun && !r.bitti && !etk(r)).sort((a, b) => String(a.saat || '99').localeCompare(String(b.saat || '99')))
    .forEach((r, i) => ekle(100 - i, 'tk' + r.id, '📅', `${r.saat ? r.saat + ' · ' : ''}${r.baslik || 'Randevu'}`, 'Bugünkü randevun', 'data-git="takvimim"'));
  if (typeof PF !== 'undefined' && PF.liste) {
    PF.liste.forEach(p => (p.gosterim || []).forEach(g => {
      const m = g.mgb; if (m && /ilerlemek|tekrar görmek/.test(m.cevap || '') && m.zaman && Date.now() - Date.parse(m.zaman) < 3 * 864e5)
        ekle(95, 'gb' + g.kid, '🔥', `${g.musteri || 'Müşteri'}: "${m.cevap}"`, 'Hemen ara, ikinci gösterimi ayarla', `data-pf="${esc(p.anahtar)}"`);
    }));
    (PF.vitrin || []).filter(v => v.goruntu && v.son && Date.now() - Date.parse(v.son) < 864e5).forEach(v =>
      ekle(90, 'vt' + v.k, '👀', `${v.kisi || 'Müşteri'} portföyüne baktı`, 'Sıcakken ara', `data-pf="${esc(v.anahtar)}"`));
    PF.liste.filter(p => p.durum === 'Yayında' && pfKalan(p) !== null && pfKalan(p) >= 0 && pfKalan(p) <= 7).forEach(p =>
      ekle(75, 'yt' + p.anahtar, '⏳', `Yetki ${pfKalan(p) === 0 ? 'bugün' : pfKalan(p) + ' gün sonra'} bitiyor`, `${pfKisaAdres(p.adres)} · mal sahibiyle yenilemeyi konuş`, `data-pf="${esc(p.anahtar)}"`));
  }
  if (typeof K !== 'undefined' && K.liste && typeof kisiGruplar === 'function') {
    kisiGruplar().bugun.slice(0, 3).forEach(m => ekle(80 + Math.min(4, m._gecikme || 0), 'ks' + m.id, '📞', `${m.ad || 'Kişi'} ile konuş`, m._gecikme ? `${m._gecikme} gün gecikti` : 'Bugün konuşulacak', `data-kisi="${esc(m.id)}"`));
    if (typeof ogYaklasan === 'function') ogYaklasan(0).forEach(o => ekle(78, 'og' + o.m.id + o.tur, o.tur === 'dogum' ? '🎂' : '🏠', `${o.m.ad || 'Kişi'}: ${o.tur === 'dogum' ? 'doğum günü' : 'ev yıl dönümü'}`, 'Bir mesajla kutla', `data-ogkutla="${esc(o.m.id)}|${o.tur}|${o.y || ''}"`));
  }
  if (typeof isGecikenler === 'function') isGecikenler().slice(0, 2).forEach(({ x, a }) =>
    ekle(a.tarih < bugun ? 88 : 83, 'is' + x.id + a.id, '📋', isAdimAd(x, a.id), `${x.baslik} · ${a.tarih < bugun ? 'tarihi geçti' : 'bugün'}`, `data-isac="${esc(x.id)}"`));
  if (typeof fdListe === 'function') fdListe().filter(f => f.aradin).slice(0, 2).forEach(f =>
    ekle(70, 'fd' + f.id, '📉', `${f.sahip || 'İlan sahibi'} fiyatı düşürdü`, `${f.baslik || ''} · tekrar ara`, 'data-fdkaydet="1"'));
  const k = (CO() || {}).id; if (k && typeof ozet === 'function') {
    const q = ozet(k, BU()).kota, f = q.find(x => x.id === 'fsbo'), m = q.find(x => x.id === 'musteri');
    if (f && !f.ok) ekle(50, 'kfsbo', '☎️', `Bu hafta ${f.h - f.v} FSBO araması kaldı`, 'Kota için bugün 2 ilan ara', 'data-fdkaydet="1"');
    if (m && !m.ok) ekle(45, 'kmus', '🗒️', `Bu hafta ${m.h - m.v} müşteri takip notu kaldı`, 'Sessiz kalan birini ara, not düş', 'data-kseg="sessiz"');
  }
  return A.sort((a, b) => b.puan - a.puan);
}
function bugunPlanKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  const c = gpOku(), A = gpAdaylar();
  const yapilan = A.filter(a => c.ok[a.id]), kalan = A.filter(a => !c.ok[a.id]);
  const L = [...yapilan, ...kalan].slice(0, Math.max(3, Math.min(yapilan.length + 1, 5)));
  if (!L.length) return '';
  const say = L.filter(a => c.ok[a.id]).length, hepsi = say === L.length;
  return `<section class="kart gpkart"><div class="sb"><h2>${hepsi ? '🎉 Günün planı tamam' : '🎯 Günün planı'}</h2><b class="num">${say}/${L.length}</b></div>
    ${L.map(a => `<div class="gpsatir ${c.ok[a.id] ? 'tamam' : ''}"><button class="gpok" type="button" data-gpok="${esc(a.id)}" aria-pressed="${!!c.ok[a.id]}" aria-label="Yaptım">${c.ok[a.id] ? '✓' : ''}</button><button class="gpana" type="button" ${a.git}><span class="gpik">${a.ikon}</span><span class="f"><b>${esc(a.metin)}</b><small>${esc(a.alt)}</small></span></button></div>`).join('')}
  </section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-gpok]'); if (!b) return;
  const c = gpOku(); if (c.ok[b.dataset.gpok]) delete c.ok[b.dataset.gpok]; else c.ok[b.dataset.gpok] = 1;
  try { localStorage.setItem(GP_V, JSON.stringify(c)); } catch (x) {} ciz();
});
