/* Doğuş Cep · Ücretsiz değer raporu (Umut 13.12). Bölge fiyatı ekranındaki "Ev ne eder?" hesabından logolu, tek sayfalık
   görsel rapor üretir (telefonda, canvas). Danışman WhatsApp'tan mal sahibine gönderir. Kaynak ilan (istenen) fiyatıdır;
   raporda açıkça yazar. Sunucuya bir şey yazılmaz, hiçbir şey otomatik gitmez. */
const DR = { ad: '', adres: '', url: '', blob: null, hazirlaniyor: false };
function drVeri(t) {
  const m2 = hsSayi(BF.m2); if (!m2 || !t) return null;
  const g = (BF.site && t.site.find(x => x.ad === BF.site)) || (BF.oda && t.oda.find(x => x.ad === BF.oda)) || t.genel;
  return { m2, g, kaynak: g === t.genel ? 'bölgedeki tüm ilanlar' : g.ad + ' ilanları', tur: BF.tur, oda: BF.oda, site: BF.site, odaL: t.oda.slice(0, 5) };
}
function drKart(t) {
  const v = drVeri(t);
  return `<section class="kart form drkart"><h2>📄 Ücretsiz değer raporu</h2>
    ${v ? `<p class="not">Yukarıdaki hesaptan mal sahibine gönderilecek logolu bir rapor hazırlanır.</p>
    <label>Mal sahibinin adı <span class="ipucu">isteğe bağlı</span><input id="drAd" value="${esc(DR.ad)}" placeholder="Örn: Selin Kaya"></label>
    <label>Mülk <span class="ipucu">sokak/site, kapı no yazma</span><input id="drAdres" value="${esc(DR.adres)}" placeholder="Örn: Fikirtepe, Dumlupınar Cad."></label>
    <button class="ana" type="button" data-drhazirla="1">Raporu hazırla</button>
    ${DR.url ? `<img class="dronizle" src="${DR.url}" alt="Değer raporu önizlemesi"><div class="ikili-b"><button class="ana" type="button" data-drpaylas="1">WhatsApp ile gönder</button><a class="ana ikincil" href="${DR.url}" download="deger-raporu.png">İndir</a></div>` : ''}`
    : '<p class="not">Önce yukarıda metrekareyi gir, rapor o hesaptan hazırlanır.</p>'}</section>`;
}
function drSatir(c, metin, x, y, font, renk, max) { c.font = font; c.fillStyle = renk; const k = String(metin).split(' '); let s = ''; for (const w of k) { const d = s ? s + ' ' + w : w; if (c.measureText(d).width > max && s) { c.fillText(s, x, y); y += parseInt(font.match(/(\d+)px/)[1]) * 1.3; s = w; } else s = d; } if (s) c.fillText(s, x, y); return y; }
async function drCiz(v) {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const F = (w, s) => `${w} ${s}px Inter, "Segoe UI", system-ui, sans-serif`;
  const gr = c.createLinearGradient(0, 0, W, 360); gr.addColorStop(0, '#1652D9'); gr.addColorStop(1, '#0A2A6B');
  c.fillStyle = '#EEF2F9'; c.fillRect(0, 0, W, H); c.fillStyle = gr; c.fillRect(0, 0, W, 380);
  try { const im = new Image(); im.src = '/assets/dogus-logo.png'; await im.decode(); c.drawImage(im, 70, 60, 240, 240 * im.height / im.width); } catch (e) {}
  c.fillStyle = '#fff'; c.font = F(800, 60); c.fillText('Ücretsiz Değer Raporu', 70, 250);
  c.font = F(500, 30); c.globalAlpha = .85; c.fillText(`${DR.ad ? 'Sayın ' + DR.ad + ' için · ' : ''}${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}`, 70, 310); c.globalAlpha = 1;
  const kart = (x, y, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, w, h, 32); c.fill(); };
  kart(50, 340, W - 100, 470);
  c.fillStyle = '#53607A'; c.font = F(600, 30); c.fillText('MÜLK', 100, 410);
  const ozel = [v.tur, v.m2 + ' m²', v.oda, v.site].filter(Boolean).join(' · ');
  let y = drSatir(c, DR.adres || 'Mülkünüz', 100, 460, F(800, 40), '#0E1B33', W - 200);
  c.fillStyle = '#53607A'; c.font = F(500, 30); c.fillText(ozel, 100, y + 50);
  c.fillStyle = '#53607A'; c.font = F(600, 30); c.fillText('TAHMİNİ PİYASA DEĞERİ', 100, y + 130);
  const yuv = n => bfTL(Math.round(n / (v.tur === 'Kiralık' ? 500 : 10000)) * (v.tur === 'Kiralık' ? 500 : 10000));
  const aral = yuv(v.g.m2fAlt * v.m2) + ' – ' + yuv(v.g.m2fUst * v.m2); let fs = 64; c.font = F(800, fs); while (c.measureText(aral).width > W - 200 && fs > 36) { fs -= 2; c.font = F(800, fs); }
  c.fillStyle = '#1652D9'; c.fillText(aral, 100, y + 210);
  c.fillStyle = '#0E1B33'; c.font = F(600, 30); c.fillText(`Orta değer: ${yuv(v.g.m2f * v.m2)} · ${bfTL(v.g.m2f)}/m²${v.tur === 'Kiralık' ? ' (aylık)' : ''}`, 100, y + 265);
  kart(50, 840, W - 100, 300);
  c.fillStyle = '#53607A'; c.font = F(600, 30); c.fillText('BÖLGEDEKİ BENZER İLANLAR', 100, 905);
  let yy = 960; (v.odaL.length ? v.odaL : [v.g]).slice(0, 4).forEach(o => { c.fillStyle = '#0E1B33'; c.font = F(700, 30); c.fillText(o.ad || 'Tümü', 100, yy); c.font = F(500, 28); c.fillStyle = '#53607A'; c.fillText(`${o.adet} ilan · ort. ${o.m2} m²`, 330, yy); c.fillStyle = '#0E1B33'; c.font = F(700, 30); const t = bfTL(o.m2f) + '/m²'; c.fillText(t, W - 100 - c.measureText(t).width, yy); yy += 46; });
  const o = CO() || {};
  c.fillStyle = '#0A2A6B'; c.font = F(800, 36); c.fillText(o.name || 'RE/MAX Doğuş', 70, 1210);
  c.fillStyle = '#53607A'; c.font = F(500, 26); c.fillText('Gayrimenkul Danışmanı · RE/MAX Doğuş', 70, 1252);
  drSatir(c, `Bu rapor ${v.kaynak} (${v.g.adet} ilan, son 6 ay) üzerinden hazırlanmış ön değerlendirmedir; ilan fiyatları pazarlık öncesi istenen fiyatlardır. Kesin değer için evinizi yerinde görmemiz gerekir.`, 70, 1295, F(500, 20), '#53607A', W - 140);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
document.addEventListener('input', e => { if (e.target.id === 'drAd') DR.ad = e.target.value; if (e.target.id === 'drAdres') DR.adres = e.target.value; });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.drhazirla) {
    const t = BF.veri && BF.veri.veri[BF.tur], v = drVeri(t); if (!v) return;
    b.disabled = true; b.textContent = 'Hazırlanıyor…';
    const blob = await drCiz(v); if (DR.url) URL.revokeObjectURL(DR.url); DR.blob = blob; DR.url = URL.createObjectURL(blob); ciz();
    return;
  }
  if (d.drpaylas && DR.blob) {
    const f = new File([DR.blob], 'deger-raporu.png', { type: 'image/png' }), metin = `Merhaba${DR.ad ? ' ' + DR.ad.split(' ')[0] : ''}, eviniz için hazırladığım ücretsiz değer raporunu gönderiyorum. Kesin değerlendirme için evinizi yerinde görmek isterim, size uygun bir zaman var mı?\n${(CO() || {}).name || ''} · RE/MAX Doğuş`;
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: metin }); } catch (x) {} }
    else { const a = document.createElement('a'); a.href = DR.url; a.download = 'deger-raporu.png'; a.click(); window.open('https://wa.me/?text=' + encodeURIComponent(metin), '_blank', 'noopener'); }
  }
});
