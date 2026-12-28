/* Doğuş Cep · Müşteriye portföy linki (Umut 13.12 "kendi yüklesin"): portföye fotoğraf + açıklama, müşteriye kişiye özel
   link (dogusportal.com/ev/?k=…). Müşteri açınca Cep'te "baktı" görünür (Bugün + portföy detayı); WhatsApp gitmez.
   Fotoğraflar telefonda 1600 px JPEG'e küçültülür, Drive "Doğuş Cep Vitrin" klasörüne gider (link ile görünür). */
const VT = { gonder: null, yukleniyor: 0, mesaj: '' };
const vtResim = id => `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w600`;
const vtLink = k => `https://www.dogusportal.com/ev/?k=${k}`;
const vtSaat = iso => { if (!iso) return ''; const d = new Date(iso), g = gunFark(yerel(d).toISOString().slice(0, 10)); return (g <= 0 ? 'bugün' : g === 1 ? 'dün' : g + ' gün önce') + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }); };

function vtKucult(f) {
  return new Promise((ok, red) => {
    const img = new Image(), u = URL.createObjectURL(f);
    img.onload = () => {
      const m = 1600, o = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * o); c.height = Math.round(img.height * o); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.82).split(',')[1]);
    };
    img.onerror = () => { URL.revokeObjectURL(u); red(new Error('okunamadı')); }; img.src = u;
  });
}

/* Portföy detayındaki kart */
function pfVitrinKart(p) {
  const F = p.foto || [], V = (PF.vitrin || []).filter(v => v.anahtar === p.anahtar);
  const kisiler = (K.liste || []).filter(m => m.tel).sort((a, b) => String(a.ad).localeCompare(String(b.ad), 'tr'));
  return `<section class="kart form vtkart"><h2>Müşteriye gönder <span class="pfsay">${F.length} foto</span></h2>
    <p class="not">Fotoğraf ve açıklama eklenince müşteriye özel link gönderebilirsiniz. Müşteri linki açınca burada ve Bugün ekranında görürsünüz. Kapı numarası ve mal sahibi bilgisi sayfada görünmez.</p>
    <div class="vtfoto">${F.map((id, i) => `<div class="vtf"><img src="${vtResim(id)}" alt="" loading="lazy">${i === 0 ? '<i>Kapak</i>' : `<button type="button" class="vtkapak" data-vtkapak="${esc(id)}" title="Kapak yap">★</button>`}<button type="button" class="vtsil" data-vtsil="${esc(id)}" aria-label="Fotoğrafı sil">×</button></div>`).join('')}
      <label class="vtekle">${VT.yukleniyor ? `<span>Yükleniyor… ${VT.yukleniyor}</span>` : '<span>+ Fotoğraf</span>'}<input type="file" accept="image/*" multiple data-vtyukle="1" ${VT.yukleniyor ? 'disabled' : ''}></label></div>
    <label>Açıklama <span class="ipucu">isteğe bağlı: oda, m², kat, öne çıkan özellik</span><textarea id="vtAciklama" data-ses rows="3" placeholder="3+1, 125 m², 4. kat, metroya 5 dk, yeni bina">${esc(p.aciklama || '')}</textarea></label>
    <label>Kime?<select id="vtKisi"><option value="">Kişi seç…</option>${kisiler.map(m => `<option value="${esc(m.id)}" ${VT.gonder === m.id ? 'selected' : ''}>${esc(m.ad)}</option>`).join('')}<option value="_">Listede yok (WhatsApp'ta seçerim)</option></select></label>
    <button class="ana" type="button" data-vtgonder="1" ${F.length ? '' : 'disabled'}>${F.length ? 'Linki oluştur ve WhatsApp\'ta aç' : 'Önce en az 1 fotoğraf ekle'}</button>
    <p id="vtMesaj" class="mesaj" role="status">${esc(VT.mesaj)}</p>
    ${V.length ? `<h3>Gönderilenler</h3>${V.slice(0, 8).map(v => `<div class="vtgor"><b>${esc(v.kisi || 'Müşteri')}</b><small>${v.goruntu ? `<span class="vtbakti">${v.goruntu} kez baktı</span> · son ${vtSaat(v.son)}` : 'Henüz açmadı'} · gönderim ${pfGun(String(v.gonderim).slice(0, 10))}</small><a class="link" href="${vtLink(v.k)}&onizle=1" target="_blank" rel="noopener">Sayfa ›</a></div>`).join('')}` : ''}
  </section>`;
}

/* Bugün: son 2 günde bakan müşteriler (en sıcak an: hemen ara) */
function bugunVitrinKart() {
  if (!CO() || CO().isAdmin || S.goz || !PF.vitrin) return '';
  const L = PF.vitrin.filter(v => v.goruntu && v.son && Date.now() - Date.parse(v.son) < 2 * 864e5).slice(0, 4);
  if (!L.length) return '';
  const pf = a => (PF.liste || []).find(p => p.anahtar === a) || {};
  return `<section class="kart vtbugun"><h2>👀 Portföyünüze baktılar</h2><p class="not">Müşteri sayfayı az önce açtı, aramak için uygun zaman.</p>
    ${L.map(v => { const m = (K.liste || []).find(x => x.id === v.kisiId); return `<div class="vtgor"><b>${esc(v.kisi || 'Müşteri')}</b><small>${esc(pfKisaAdres(pf(v.anahtar).adres || ''))} · ${vtSaat(v.son)}</small>${m && m.tel ? `<a class="kucukbtn" href="${telAra(m.tel)}">Ara</a>` : `<button class="link" data-pf="${esc(v.anahtar)}">Aç ›</button>`}</div>`; }).join('')}
  </section>`;
}

document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'vtKisi') { VT.gonder = t.value || null; return; }
  if (!t.dataset || !t.dataset.vtyukle || !t.files || !t.files.length) return;
  const x = (PF.liste || []).find(p => p.anahtar === PF.acik); if (!x || S.goz) return;
  const dosyalar = [...t.files].slice(0, 15 - (x.foto || []).length); VT.mesaj = '';
  for (let i = 0; i < dosyalar.length; i++) {
    VT.yukleniyor = `${i + 1}/${dosyalar.length}`; ciz();
    try { const r = await pfApi('cepFoto', { anahtar: x.anahtar, dosya: await vtKucult(dosyalar[i]) }); if (!r.success) throw new Error(r.error || ''); x.foto = r.foto; }
    catch (z) { VT.mesaj = 'Bir fotoğraf yüklenemedi' + (z.message ? ': ' + z.message : '') + '.'; break; }
  }
  VT.yukleniyor = 0; pfSakla(); ciz();
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  const x = (PF.liste || []).find(p => p.anahtar === PF.acik);
  if ((d.vtsil || d.vtkapak) && x && !S.goz) {
    b.disabled = true;
    try {
      const r = d.vtsil ? await pfApi('cepFoto', { anahtar: x.anahtar, sil: d.vtsil }) : await pfApi('cepFoto', { anahtar: x.anahtar, sira: [d.vtkapak].concat((x.foto || []).filter(f => f !== d.vtkapak)).join(',') });
      if (r.success) { x.foto = r.foto; pfSakla(); ciz(); }
    } catch (z) { b.disabled = false; }
    return;
  }
  if (d.vtgonder && x && !S.goz) {
    const ack = ($('#vtAciklama') || {}).value || '', sec = ($('#vtKisi') || {}).value || '';
    if (!sec) { const m = $('#vtMesaj'); if (m) { m.textContent = 'Gönderilecek kişinin seçimi gerekli.'; m.className = 'mesaj hata'; } return; }
    const kisi = sec === '_' ? null : (K.liste || []).find(m => m.id === sec);
    const pencere = window.open('about:blank', '_blank');   // iOS: açılır pencere tıklamayla açılmalı
    b.disabled = true; b.textContent = 'Hazırlanıyor…';
    try {
      if (ack.trim() !== (x.aciklama || '')) { x.aciklama = ack.trim(); pfApi('cepPortfoyYaz', { anahtar: x.anahtar, tur: 'aciklama', deger: x.aciklama }).catch(() => {}); }
      const r = await pfApi('cepVitrinYap', { anahtar: x.anahtar, kisiId: kisi ? kisi.id : '', kisiAd: kisi ? kisi.ad : '', portfoy: { adres: x.adres, tur: x.tur, bedel: x.bedel, aciklama: x.aciklama, ilan: x.ilan } });
      if (!r.success) throw new Error(r.error || '');
      const ad = kisi ? String(kisi.ad).split(' ')[0] : '';
      const metin = `Merhaba${ad ? ' ' + ad : ''}, size uygun olduğunu düşündüğüm evin fotoğraflarını ve bilgilerini bu sayfada hazırladım:\n${vtLink(r.k)}\n\nBeğenirseniz hemen gösterim ayarlayalım.\n${(CO() || {}).name || ''} · RE/MAX Doğuş`;
      const url = (kisi ? telWa(kisi.tel) : 'https://wa.me/') + '?text=' + encodeURIComponent(metin);
      if (pencere) pencere.location.href = url; else window.open(url, '_blank', 'noopener');
      PF.vitrin = [{ k: r.k, anahtar: x.anahtar, kisiId: kisi ? kisi.id : '', kisi: kisi ? kisi.ad : 'Müşteri', gonderim: new Date().toISOString(), goruntu: 0, son: '' }].concat(PF.vitrin || []);
      VT.mesaj = ''; pfSakla(); ciz();
    } catch (z) { if (pencere) pencere.close(); b.disabled = false; b.textContent = 'Tekrar dene'; const m = $('#vtMesaj'); if (m) { m.textContent = 'Link oluşturulamadı' + (z.message ? ': ' + z.message : '') + '.'; m.className = 'mesaj hata'; } }
  }
});
