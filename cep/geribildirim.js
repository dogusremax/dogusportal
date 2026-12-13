/* Doğuş Cep · Müşteri geri bildirim linki (Umut 13.12). Gösterimden sonra müşteriye www.dogusportal.com/gb/?k=… gider,
   müşteri tek dokunuşla cevap verir; cevap gösterimin altına ve mal sahibi raporuna düşer. Sunucu: DT cepGbYap / doGet gb. */
const gbLink = k => 'https://www.dogusportal.com/gb/?k=' + k;
const GB_RENK = { 'Çok beğendim, ilerlemek istiyorum': 'yesil', 'Beğendim, tekrar görmek isterim': 'yesil', 'Beğendim ama fiyat yüksek': 'turuncu', 'Bana uygun değil': '' };
function gbSatir(g, i) {
  const m = g.mgb;
  if (m && m.cevap) return `<div class="gbcevap"><span class="pill ${GB_RENK[m.cevap] || ''}">Müşteri: ${esc(m.cevap)}</span>${m.not ? `<p>“${esc(m.not)}”</p>` : ''}</div>`;
  if (S.goz) return '';
  return `<button class="kucukbtn gbbtn" type="button" data-pfgb="${i}">📝 ${m ? 'Linki tekrar gönder' : 'Müşteriden geri bildirim iste'}</button>${m ? '<small class="gbbek">Link gönderildi, cevap bekleniyor</small>' : ''}`;
}
/* Bugün: son 3 günde gelen cevaplar */
function bugunGbKart() {
  if (!CO() || CO().isAdmin || S.goz || !PF.liste) return '';
  const L = [];
  PF.liste.forEach(p => (p.gosterim || []).forEach(g => { if (g.mgb && g.mgb.cevap && g.mgb.zaman && Date.now() - Date.parse(g.mgb.zaman) < 3 * 864e5) L.push({ p, g }); }));
  if (!L.length) return '';
  L.sort((a, b) => a.g.mgb.zaman < b.g.mgb.zaman ? 1 : -1);
  return `<section class="kart gbkart"><h2>📝 Müşteri geri bildirimi geldi</h2>
    ${L.slice(0, 4).map(({ p, g }) => `<div class="vtgor"><b>${esc(g.musteri || 'Müşteri')}</b><small><span class="pill ${GB_RENK[g.mgb.cevap] || ''}">${esc(g.mgb.cevap)}</span> · ${esc(pfKisaAdres(p.adres))}</small><button class="link" data-pf="${esc(p.anahtar)}">Aç ›</button></div>`).join('')}
  </section>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || b.dataset.pfgb === undefined || S.goz) return;
  const x = (PF.liste || []).find(q => q.anahtar === PF.acik); if (!x) return;
  const g = x.gosterim[+b.dataset.pfgb]; if (!g) return;
  const pencere = window.open('about:blank', '_blank');   // iOS: pencere tıklamayla açılmalı
  b.disabled = true; b.textContent = 'Hazırlanıyor…';
  try {
    const r = await pfApi('cepGbYap', { kid: g.kid, anahtar: x.anahtar, musteri: g.musteri, adres: x.adres, tur: x.tur });
    if (!r.success) throw new Error(r.error || '');
    const ad = String(g.musteri || '').split(' ')[0];
    const metin = `Merhaba${ad ? ' ' + ad : ''}, ${pfGun(g.tarih)} tarihinde birlikte gördüğümüz ev hakkında fikrinizi merak ediyorum. 10 saniyenizi alır, tek dokunuşla cevaplayabilirsiniz:\n${gbLink(r.k)}\n\n${(CO() || {}).name || ''} · RE/MAX Doğuş`;
    const url = (g.tel ? telWa(g.tel) : 'https://wa.me/') + '?text=' + encodeURIComponent(metin);
    if (pencere) pencere.location.href = url; else window.open(url, '_blank', 'noopener');
    g.mgb = g.mgb || { k: r.k, cevap: '', not: '', zaman: '' }; pfSakla(); ciz();
  } catch (z) { if (pencere) pencere.close(); b.disabled = false; b.textContent = 'Tekrar dene'; }
});
