/* Doğuş Cep · Günün planı (Umut 13.12): Bugün ekranının başında, mevcut verilerden seçilen en önemli 3 iş.
   Kaynaklar: Takvimim, Kişiler (geciken takip), müşteri geri bildirimi, portföy linkine bakanlar, yetki bitişi,
   fiyat düşüren FSBO, özel günler, haftalık kota. "Yaptım" işareti o gün için telefonda saklanır; sunucuya bir şey yazılmaz. */
const GP_V = 'cep_gunplan_v1';
const gpOku = () => { try { const c = JSON.parse(localStorage.getItem(GP_V) || '{}'); return c.g === bugunYmd() ? c : { g: bugunYmd(), ok: {} }; } catch (e) { return { g: bugunYmd(), ok: {} }; } };
function gpAdaylar() {
  const A = [], ekle = (puan, id, ikon, metin, alt, git) => A.push({ puan, id, ikon, metin, alt, git });
  const bugun = bugunYmd();
  const etk = r => typeof ET_ONEK !== 'undefined' && String(r.baslik || '').startsWith(ET_ONEK);
  const notu = r => { const n = String(r.not || '').split(' · ').slice(1).join(' · '); return n ? ' · ' + n : ''; };
  /* Bugünün hatırlatma ve randevuları saat sırasıyla hep en üstte (Umut 29.12). Etki hatırlatması (Umut 15.12) dokununca Kaydet › Etki
     çevresi'ni o kişiyle açar; son 7 günde kaçanı da çıkar */
  if (typeof TK !== 'undefined' && TK.liste) {
    TK.liste.filter(r => r.tarih === bugun && !r.bitti).sort((a, b) => String(a.saat || '99').localeCompare(String(b.saat || '99'))).forEach((r, i) => {
      const e = etk(r), saat = r.saat ? r.saat + ' · ' : '';
      ekle(200 - i, (e ? 'et' : 'tk') + r.id, r.tur === 'arama' ? '⏰' : '📅', saat + (e ? `${String(r.baslik).slice(ET_ONEK.length)} ile görüşme` : r.baslik || 'Randevu'),
        e ? 'Etki çevresi hatırlatması' + notu(r) : r.tur === 'arama' ? 'Bugünkü hatırlatma' + notu(r) : 'Bugünkü randevu', e ? `data-etkitk="${esc(r.id)}"` : 'data-git="takvimim"');
    });
    TK.liste.filter(r => etk(r) && !r.bitti && r.tarih < bugun).forEach(r =>
      ekle(87, 'et' + r.id, '📇', `${String(r.baslik).slice(ET_ONEK.length)} ile görüşme`, `Etki çevresi hatırlatması · ${tarihYaz(r.tarih)} idi${notu(r)}`, `data-etkitk="${esc(r.id)}"`));
  }
  if (typeof PF !== 'undefined' && PF.liste) {
    PF.liste.forEach(p => (p.gosterim || []).forEach(g => {
      const m = g.mgb; if (m && /ilerlemek|tekrar görmek/.test(m.cevap || '') && m.zaman && Date.now() - Date.parse(m.zaman) < 3 * 864e5)
        ekle(95, 'gb' + g.kid, '🔥', `${g.musteri || 'Müşteri'}: "${m.cevap}"`, 'Sıcak müşteri, ikinci gösterim için uygun zaman', `data-pf="${esc(p.anahtar)}"`);
    }));
    (PF.vitrin || []).filter(v => v.goruntu && v.son && Date.now() - Date.parse(v.son) < 864e5).forEach(v =>
      ekle(90, 'vt' + v.k, '👀', `${v.kisi || 'Müşteri'} portföyünüze baktı`, 'Yeni baktı, aramak için uygun zaman', `data-pf="${esc(v.anahtar)}"`));
    PF.liste.filter(p => p.durum === 'Yayında' && pfKalan(p) !== null && pfKalan(p) >= 0 && pfKalan(p) <= 7).forEach(p =>
      ekle(75, 'yt' + p.anahtar, '⏳', `Yetki ${pfKalan(p) === 0 ? 'bugün' : pfKalan(p) + ' gün sonra'} bitiyor`, `${pfKisaAdres(p.adres)} · mal sahibiyle yenileme görüşmesi`, `data-pf="${esc(p.anahtar)}"`));
  }
  if (typeof K !== 'undefined' && K.liste && typeof kisiGruplar === 'function') {
    kisiGruplar().bugun.slice(0, 3).forEach(m => ekle(80 + Math.min(4, m._gecikme || 0), 'ks' + m.id, '📞', `${m.ad || 'Kişi'} ile görüşme`, m._gecikme ? `${m._gecikme} gün gecikti` : 'Bugün aranacak', `data-kisi="${esc(m.id)}"`));
    if (typeof ogYaklasan === 'function') ogYaklasan(0).forEach(o => ekle(78, 'og' + o.m.id + o.tur, o.tur === 'dogum' ? '🎂' : '🏠', `${o.m.ad || 'Kişi'}: ${o.tur === 'dogum' ? 'doğum günü' : 'ev yıl dönümü'}`, 'Kutlama mesajı hazır', `data-ogkutla="${esc(o.m.id)}|${o.tur}|${o.y || ''}"`));
  }
  if (typeof isGecikenler === 'function') isGecikenler().slice(0, 2).forEach(({ x, a }) =>
    ekle(a.tarih < bugun ? 88 : 83, 'is' + x.id + a.id, '📋', isAdimAd(x, a.id), `${x.baslik} · ${a.tarih < bugun ? 'tarihi geçti' : 'bugün'}`, `data-isac="${esc(x.id)}"`));
  if (typeof fdListe === 'function') fdListe().filter(f => f.aradin).slice(0, 2).forEach(f =>
    ekle(70, 'fd' + f.id, '📉', `${f.sahip || 'İlan sahibi'} fiyatı düşürdü`, `${f.baslik || ''} · yeniden aramak için uygun zaman`, 'data-fdkaydet="1"'));
  const k = (CO() || {}).id; if (k && typeof ozet === 'function') {
    /* Haftanın kalanı kalan günlere bölünür; bugünün payı yapıldıysa satır çıkmaz. Haftalık sayılar Haftalık hedefim kartında durur */
    const q = ozet(k, BU()).kota, gun = 7 - ((new Date().getDay() + 6) % 7), bg = gecerli(k, BU()).filter(x => gunKey(x.ts) === gunKey(simdi()));
    const pay = (id, bugunku) => { const x = q.find(y => y.id === id); return !x || x.ok ? 0 : Math.ceil((x.h - x.v + bugunku) / gun) - bugunku; };
    const f = pay('fsbo', new Set(bg.filter(x => x.t === 'fsbo').map(x => x.ilan || x.id)).size), m = pay('musteri', bg.filter(x => x.t === 'musteri').length);
    if (f > 0) ekle(50, 'kfsbo', '☎️', `${f} FSBO araması`, 'Haftalık hedef için bugün bu kadarı yeterli', 'data-fdkaydet="1"');
    if (m > 0) ekle(45, 'kmus', '🗒️', `${m} müşteri takip notu`, 'Bir süredir aranmayan müşteriler listede', 'data-kseg="sessiz"');
  }
  return A.sort((a, b) => b.puan - a.puan);
}
function bugunPlanKart() {
  if (S.goz) return '<section class="kart gpkart"><h2>🎯 Günün planı</h2><p class="not">Bugünün hatırlatmaları, randevuları ve aranacak kişiler burada çıkar. Danışmana özel olduğu için önizlemede gösterilmez.</p></section>';
  if (!CO() || CO().isAdmin) return '';
  const c = gpOku(), A = gpAdaylar();
  const yapilan = A.filter(a => c.ok[a.id]), kalan = A.filter(a => !c.ok[a.id]);
  const L = [...kalan.slice(0, 3), ...yapilan.slice(0, Math.max(1, 3 - kalan.length))];
  if (!L.length) return '<section class="kart gpkart"><h2>🎯 Günün planı</h2><p class="not">Bugün için bekleyen iş yok.</p></section>';
  const gizli = kalan.slice(3).filter(a => a.puan > 100).length;   // sığmayan bugünkü hatırlatma/randevu gözden kaçmasın
  return `<section class="kart gpkart"><div class="sb"><h2>${kalan.length ? '🎯 Günün planı' : '🎉 Günün planı tamam'}</h2></div>
    ${L.map(a => `<div class="gpsatir ${c.ok[a.id] ? 'tamam' : ''}"><button class="gpok" type="button" data-gpok="${esc(a.id)}" aria-pressed="${!!c.ok[a.id]}" aria-label="Yapıldı">${c.ok[a.id] ? '✓' : ''}</button><button class="gpana" type="button" ${a.git}><span class="gpik">${a.ikon}</span><span class="f"><b>${esc(a.metin)}</b><small>${esc(a.alt)}</small></span></button></div>`).join('')}
    ${gizli ? `<button type="button" class="link" data-git="takvimim">Bugün ${gizli} hatırlatma ya da randevu daha ›</button>` : ''}
  </section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-gpok]'); if (!b) return;
  const c = gpOku(); if (c.ok[b.dataset.gpok]) delete c.ok[b.dataset.gpok]; else c.ok[b.dataset.gpok] = 1;
  try { localStorage.setItem(GP_V, JSON.stringify(c)); } catch (x) {} ciz();
});
