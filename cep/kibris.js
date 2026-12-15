/* Doğuş Cep · Kayıtlı Kıbrıs sunumu (Umut 15.12). Kaydet › Kıbrıs sunumu: müşteri ad, soyad, cep telefonu,
   anlatılan proje(ler), sunumun yeri, zaman → 8 puan kayıtla birlikte yazılır (imzalı form ve müşteri onayı yok).
   Sunucu: danisman-takip CepKibris.js (cepKibris). */
const KB = { sec: new Set() };
const KB_PROJE = ['D-Point', 'Four Vision Life III', 'La Casalia', 'Natulux', 'Courtyard Platinum', 'Querencia Long Beach', 'Grand Sapphire Blu', 'Bahamas Homes', 'Bahamas Homes 3', 'Aloha Beach Resort', 'Phuket Health & Wellness Resort', 'Hawaii Homes', 'Mykonos Homes', 'Pearl Island Homes', 'Ocean Life Residence', 'La Palazzo', 'Solmaris', 'Bellagio', 'Riverside Life Residence'];
const KB_YER = ['Ofiste', 'Yüz yüze (başka bir yer)', 'Zoom'];
const kbVeri = () => (S.kibris || { projeler: KB_PROJE, yerler: KB_YER, kayitlar: [] });
const KB_DURUM = { 'bekliyor': ['Müşteri onayı bekliyor', 'turuncu'], 'onaylandı': ['Kaydedildi · +8 puan', 'yesil'], 'reddedildi': ['Müşteri onaylamadı', 'kirmizi'], 'süresi doldu': ['7 günde onay gelmedi', ''] };
const kbSimdi = () => { const d = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
function kbForm() {
  const V = kbVeri();
  const kayit = V.kayitlar.length ? `<section class="kart"><h2>Kıbrıs sunumların <span class="pfsay">${V.kayitlar.length}</span></h2>${V.kayitlar.map(x => { const [d, r] = KB_DURUM[x.durum] || [x.durum, '']; return `<div class="kbsatir"><div class="f"><b>${esc(x.ad)}</b><small>${esc(x.projeler)} · ${esc(TRT(x.zaman.slice(0, 10)))}</small><span class="pill ${r}">${esc(d)}</span></div></div>`; }).join('')}</section>` : '';
  return `<form id="kibrisForm" class="kart form kbform">
    <p class="not kbust"><b>Kime, hangi projeyi anlattın?</b> Müşterinin bilgilerini doğru yaz; kaydedince 8 puan hesabına geçer.</p>
    <div class="kbiki"><label>Müşterinin adı<input id="kbAd" autocomplete="off" required minlength="2"></label><label>Soyadı<input id="kbSoyad" autocomplete="off" required minlength="2"></label></div>
    <label>Cep telefonu<input id="kbTel" type="tel" inputmode="tel" placeholder="05xx xxx xx xx" required></label>
    <label>Anlattığın proje<select id="kbProje">${kbSecenek(V)}</select></label>
    <div class="kbproje" id="kbSecili">${kbSecili()}</div>
    <div class="kbiki"><label>Sunum nerede yapıldı<select id="kbYer" required><option value="">Seç</option>${V.yerler.map(y => `<option>${esc(y)}</option>`).join('')}</select></label><label>Ne zaman<input id="kbZaman" type="datetime-local" value="${kbSimdi()}" max="${kbSimdi()}" required></label></div>
    <button class="ana" type="submit">Kaydet</button>
    <p class="not">Aynı müşteriye 30 gün içinde ikinci kayıt açılmaz. Ofis numarası yazılamaz. Sunum son 24 saat içinde olmalı.</p>
    <p id="kbMesaj" class="mesaj" role="status"></p><div id="kbSonuc"></div></form>${kayit}`;
}
const kbSecenek = V => `<option value="">${KB.sec.size ? '+ Başka proje ekle' : 'Proje seç'}</option>` + V.projeler.filter(p => !KB.sec.has(p)).map(p => `<option>${esc(p)}</option>`).join('');
const kbSecili = () => [...KB.sec].map(p => `<button type="button" class="kbp" data-kbp="${esc(p)}" aria-pressed="true">${esc(p)} ✕</button>`).join('');
const kbYenile = () => { $('#kbProje').innerHTML = kbSecenek(kbVeri()); $('#kbSecili').innerHTML = kbSecili(); };
document.addEventListener('change', e => {
  if (e.target.id !== 'kbProje' || !e.target.value) return;
  KB.sec.add(e.target.value); kbYenile();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-kbp]'); if (!b) return;
  KB.sec.delete(b.dataset.kbp); kbYenile();
});
document.addEventListener('submit', async e => {
  const f = e.target; if (f.id !== 'kibrisForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const m = $('#kbMesaj'), yaz = (t, iyi) => { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); };
  if (S.goz) return yaz('Önizleme: danışman gözüyle bakarken kayıt yapılmaz.');
  if (!KB.sec.size) return yaz('Anlattığın projeyi seç.');
  const btn = f.querySelector('button[type=submit]'); btn.disabled = true; yaz('Kaydediliyor…', 1);
  try {
    const r = await pfApi('cepKibris', { ad: $('#kbAd').value.trim(), soyad: $('#kbSoyad').value.trim(), tel: $('#kbTel').value, projeler: [...KB.sec],
      yer: $('#kbYer').value, zaman: new Date($('#kbZaman').value).toISOString() });
    if (!r.success) { yaz(r.error || 'Kaydedilemedi'); btn.disabled = false; return; }
    const x = { k: r.k, ad: r.ad, tel: r.tel, projeler: r.projeler.join(', ') };
    yaz('✓ Kaydedildi, 8 puan hesabına yazıldı.', 1); btn.disabled = false;
    KB.sec.clear(); f.querySelectorAll('input:not([type=datetime-local]),select').forEach(i => { i.value = ''; }); kbYenile();
    const V = kbVeri(); V.kayitlar.unshift({ ...x, zaman: new Date().toISOString(), durum: 'onaylandı' }); S.kibris = V;
    try { await veriAl(); const m2 = $('#kbMesaj'); if (m2) { m2.textContent = '✓ Kaydedildi, 8 puan hesabına yazıldı.'; m2.className = 'mesaj iyi'; } } catch (_) {}
  } catch (x) { yaz('Bağlantı hatası, tekrar dene.'); btn.disabled = false; }
}, true);
