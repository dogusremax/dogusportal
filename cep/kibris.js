/* Doğuş Cep · Kayıtlı Kıbrıs sunumu (Umut 15.12: "kafasına göre giremez"). Kaydet › Kıbrıs sunumu:
   müşteri ad, soyad, cep telefonu, anlatılan proje(ler), sunum yeri, imzalı form fotoğrafı → kayıt açılır, puan yazılmaz.
   Danışman onay linkini WhatsApp'tan müşteriye kendisi yollar; müşteri "Evet, sunum yapıldı" deyince 8 puan yazılır.
   Sunucu: danisman-takip CepKibris.js (cepKibris, doGet ko/koYaz). Müşteri sayfası: /ko/?k= */
const KB = { sec: new Set() };
const KB_PROJE = ['D-Point', 'Four Vision Life III', 'La Casalia', 'Natulux', 'Courtyard Platinum', 'Querencia Long Beach', 'Grand Sapphire Blu', 'Bahamas Homes', 'Bahamas Homes 3', 'Aloha Beach Resort', 'Phuket Health & Wellness Resort', 'Hawaii Homes', 'Mykonos Homes', 'Pearl Island Homes', 'Ocean Life Residence', 'La Palazzo', 'Solmaris', 'Bellagio', 'Riverside Life Residence'];
const KB_YER = ['Ofiste', 'Online (görüntülü)', 'Müşterinin yerinde', "Kıbrıs'ta proje gezisinde"];
const kbVeri = () => (S.kibris || { projeler: KB_PROJE, yerler: KB_YER, kayitlar: [] });
const kbLink = k => 'https://www.dogusportal.com/ko/?k=' + k;
const kbMetin = x => `Merhaba ${String(x.ad || '').split(' ')[0]}, bugün sizinle Kıbrıs'taki ${x.projeler} projesini konuştuk, ilginiz için teşekkür ederim. Sunumun kaydı için tek dokunuşla onaylar mısınız? ${kbLink(x.k)}\n${CO() && CO().name ? CO().name + ' · ' : ''}RE/MAX Doğuş`;
const kbWa = x => { let d = String(x.tel || '').replace(/\D/g, ''); if (d.length === 10) d = '90' + d; return 'https://wa.me/' + d + '?text=' + encodeURIComponent(kbMetin(x)); };
const KB_DURUM = { 'bekliyor': ['Müşteri onayı bekliyor', 'turuncu'], 'onaylandı': ['Onaylandı · +8 puan', 'yesil'], 'reddedildi': ['Müşteri onaylamadı', 'kirmizi'], 'süresi doldu': ['7 günde onay gelmedi', ''] };
const kbSimdi = () => { const d = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
function kbForm() {
  const V = kbVeri();
  const kayit = V.kayitlar.length ? `<section class="kart"><h2>Kıbrıs sunumların <span class="pfsay">${V.kayitlar.length}</span></h2>${V.kayitlar.map(x => { const [d, r] = KB_DURUM[x.durum] || [x.durum, '']; return `<div class="kbsatir"><div class="f"><b>${esc(x.ad)}</b><small>${esc(x.projeler)} · ${esc(TRT(x.zaman.slice(0, 10)))}</small><span class="pill ${r}">${esc(d)}</span></div>${x.durum === 'bekliyor' ? `<a class="ana kbwa" href="${esc(kbWa(x))}" target="_blank" rel="noopener">Onay linkini WhatsApp'tan gönder</a>` : ''}</div>`; }).join('')}</section>` : '';
  return `<form id="kibrisForm" class="kart form kbform">
    <p class="not kbust"><b>Puan müşteri onayıyla yazılır.</b> Formu doldur, onay linkini müşterine WhatsApp'tan gönder. Müşterin "Evet, sunum yapıldı" deyince 8 puan hesabına geçer.</p>
    <div class="kbiki"><label>Müşterinin adı<input id="kbAd" autocomplete="off" required minlength="2"></label><label>Soyadı<input id="kbSoyad" autocomplete="off" required minlength="2"></label></div>
    <label>Cep telefonu<input id="kbTel" type="tel" inputmode="tel" placeholder="05xx xxx xx xx" required></label>
    <div class="kblab">Anlattığın proje <small>birden çok seçebilirsin</small></div>
    <div class="kbproje">${V.projeler.map(p => `<button type="button" class="kbp" data-kbp="${esc(p)}" aria-pressed="${KB.sec.has(p)}">${esc(p)}</button>`).join('')}</div>
    <div class="kbiki"><label>Sunum nerede yapıldı<select id="kbYer" required><option value="">Seç</option>${V.yerler.map(y => `<option>${esc(y)}</option>`).join('')}</select></label><label>Ne zaman<input id="kbZaman" type="datetime-local" value="${kbSimdi()}" max="${kbSimdi()}" required></label></div>
    <label>Müşterinin imzaladığı Kıbrıs sunum formu<span class="dosya"><input id="kbDosya" type="file" accept="image/*,application/pdf" capture="environment" required><b>📷 Fotoğrafını çek ya da seç</b><small>Henüz seçilmedi</small></span></label>
    <button class="ana" type="submit">Kaydet ve onay linkini hazırla</button>
    <p class="not">Aynı müşteriye 30 gün içinde ikinci kayıt açılmaz. Ofis numarası yazılamaz. Aynı fotoğraf ikinci kez kabul edilmez. Sunum son 48 saat içinde olmalı.</p>
    <p id="kbMesaj" class="mesaj" role="status"></p><div id="kbSonuc"></div></form>${kayit}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-kbp]'); if (!b) return;
  const p = b.dataset.kbp; KB.sec.has(p) ? KB.sec.delete(p) : KB.sec.add(p); b.setAttribute('aria-pressed', KB.sec.has(p));
});
document.addEventListener('submit', async e => {
  const f = e.target; if (f.id !== 'kibrisForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const m = $('#kbMesaj'), yaz = (t, iyi) => { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); };
  if (S.goz) return yaz('Önizleme: danışman gözüyle bakarken kayıt yapılmaz.');
  if (!KB.sec.size) return yaz('Anlattığın projeyi seç.');
  const dosya = $('#kbDosya').files[0]; if (!dosya) return yaz('İmzalı formun fotoğrafı gerekli.');
  if (dosya.size > 8e6) return yaz('Dosya çok büyük (en çok 8 MB).');
  const btn = f.querySelector('button[type=submit]'); btn.disabled = true; yaz('Kaydediliyor…', 1);
  try {
    const r = await pfApi('cepKibris', { ad: $('#kbAd').value.trim(), soyad: $('#kbSoyad').value.trim(), tel: $('#kbTel').value, projeler: [...KB.sec],
      yer: $('#kbYer').value, zaman: new Date($('#kbZaman').value).toISOString(), mime: dosya.type, dosya: await dosyaOkuKb(dosya) });
    if (!r.success) { yaz(r.error || 'Kaydedilemedi'); btn.disabled = false; return; }
    const x = { k: r.k, ad: r.ad, tel: r.tel, projeler: r.projeler.join(', ') };
    yaz('✓ Kayıt açıldı. Şimdi onay linkini müşterine gönder; onaylayınca 8 puan yazılır.', 1);
    $('#kbSonuc').innerHTML = `<a class="ana kbwa" href="${esc(kbWa(x))}" target="_blank" rel="noopener">Onay linkini ${esc(r.ad)}'e WhatsApp'tan gönder</a>`;
    KB.sec.clear(); f.querySelectorAll('input:not([type=datetime-local]),select').forEach(i => { if (i.type !== 'file') i.value = ''; });
    const V = kbVeri(); V.kayitlar.unshift({ ...x, zaman: new Date().toISOString(), durum: 'bekliyor' }); S.kibris = V;
  } catch (x) { yaz('Bağlantı hatası, tekrar dene.'); btn.disabled = false; }
}, true);
const dosyaOkuKb = f => new Promise((ok, red) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = red; r.readAsDataURL(f); });
