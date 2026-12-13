/* Doğuş Cep · Aramadan sonra "Nasıl geçti?" (Umut 13.12): danışman Cep'ten Kişiler'deki birini arayıp uygulamaya
   dönünce alttan kısa bir panel açılır; tek dokunuşla Müşteri Takip'e not düşer (internet yoksa sıraya girer).
   Yalnız Kişiler'deki numaralar için açılır; FSBO ve diğer aramalar kendi kayıt yerinde. Kapatılabilir, zorunlu değil. */
const AN = { bekleyen: null, sonuc: null, gun: '' };
const AN_SONUC = [
  ['ulasamadim', 'Ulaşamadım', 'Aradım', 'Arandı, ulaşılamadı'],
  ['ilgili', 'Görüştük, ilgili', 'Aradım', 'Görüşüldü, ilgileniyor'],
  ['randevu', 'Randevu aldık', 'Randevu', 'Görüşüldü, randevu alındı'],
  ['ilgisiz', 'Şimdilik ilgisiz', 'Aradım', 'Görüşüldü, şu an ilgilenmiyor']
];
const AN_GUN = [['1', 'Yarın'], ['3', '3 gün'], ['7', '1 hafta']];
const anSon10 = t => String(t || '').replace(/\D/g, '').slice(-10);
function anKisiBul(tel) { const s = anSon10(tel); return s.length === 10 ? (K.liste || []).find(m => anSon10(m.tel) === s) : null; }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="tel:"]'); if (!a || !CO() || CO().isAdmin || S.goz) return;
  const m = anKisiBul(a.getAttribute('href').slice(4)); if (!m) return;
  AN.bekleyen = { id: m.id, t: Date.now() };
  try { sessionStorage.setItem('cep_arama', JSON.stringify(AN.bekleyen)); } catch (x) {}
}, true);
function anKontrol() {
  if (document.visibilityState !== 'visible') return;
  let b = AN.bekleyen; if (!b) { try { b = JSON.parse(sessionStorage.getItem('cep_arama')); } catch (x) {} }
  if (!b) return;
  const gecen = Date.now() - b.t; if (gecen < 6000) return;   // arama ekranına hiç gitmediyse açma
  AN.bekleyen = null; try { sessionStorage.removeItem('cep_arama'); } catch (x) {}
  if (gecen > 2 * 3600e3) return;
  const m = (K.liste || []).find(x => x.id === b.id); if (m) anAc(m);
}
document.addEventListener('visibilitychange', anKontrol);
window.addEventListener('focus', anKontrol);
function anAc(m) {
  AN.m = m; AN.sonuc = null; AN.gun = '';
  let p = document.getElementById('anPanel');
  if (!p) { p = document.createElement('div'); p.id = 'anPanel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); document.body.appendChild(p); }
  p.innerHTML = `<div class="anarka" data-ankapat="1"></div><div class="ankutu">
    <div class="anbas"><div><small>Az önce aradın</small><h2>${esc(m.ad || 'Müşteri')}</h2></div><button class="ankapat" type="button" data-ankapat="1" aria-label="Kapat">✕</button></div>
    <p class="ansoru">Nasıl geçti?</p>
    <div class="anson">${AN_SONUC.map(s => `<button type="button" data-anson="${s[0]}" aria-pressed="false">${s[1]}</button>`).join('')}</div>
    <input id="anNot" placeholder="Kısa not (isteğe bağlı)" maxlength="300">
    <p class="ansoru kucuk">Tekrar hatırlat</p>
    <div class="anson gun">${AN_GUN.map(g => `<button type="button" data-angun="${g[0]}" aria-pressed="false">${g[1]}</button>`).join('')}</div>
    <button class="ana" type="button" data-ankaydet="1" disabled>Not düş</button>
    <p id="anMesaj" class="mesaj" role="status"></p></div>`;
  p.className = 'acik';
}
function anKapat() { const p = document.getElementById('anPanel'); if (p) p.className = ''; }
async function anKaydet(btn) {
  const m = AN.m, s = AN_SONUC.find(x => x[0] === AN.sonuc); if (!m || !s) return;
  const ek = ((document.getElementById('anNot') || {}).value || '').trim(), detay = s[3] + (ek ? ': ' + ek : '');
  let hatirlat = '';
  if (AN.gun) { const t = new Date(Date.parse(bugunYmd() + 'T10:00:00Z') + (+AN.gun) * 864e5); hatirlat = t.toISOString().slice(0, 10) + ' 10:00'; }
  btn.disabled = true;
  try {
    const r = await kyDene('mt', 'not', { id: m.id, kategori: s[2], detay, sonraki: AN.gun ? 'Arayacağım' : '', hatirlat }, 'Not: ' + (m.ad || 'Müşteri'));
    if (!r.ok) throw new Error(r.hata || 'Kaydedilemedi');
    const simdiYaz = yerel(simdi()).toISOString().slice(0, 16).replace('T', ' ');
    m.takipler = [{ kategori: s[2], detay, sonrakiAdim: AN.gun ? 'Arayacağım' : '', tarih: simdiYaz, hatirlat }, ...(m.takipler || [])];
    m.sonTemas = simdiYaz; m.takipSayisi = (m.takipSayisi || 0) + 1; if (hatirlat) m.takip = hatirlat.slice(0, 10); if (m.durum === 'Yeni') m.durum = 'Takipte';
    try { localStorage.setItem(KV, JSON.stringify({ id: CO().id, t: Date.now(), v: K.liste })); } catch (x) {}
    S.kayitlar.push({ id: r.id, k: CO().id, t: 'musteri', ts: simdi() });
    anKapat(); ciz();
    if (!r.kuyruk && typeof kyToast === 'function') kyToast('Not düşüldü ✓' + (r.puan ? ' +' + r.puan + ' puan' : ''));
  } catch (x) { btn.disabled = false; const p = document.getElementById('anMesaj'); if (p) { p.textContent = x.message || 'Bağlantı hatası, tekrar dene.'; p.className = 'mesaj hata'; } }
}
document.addEventListener('click', e => {
  const b = e.target.closest('#anPanel [data-ankapat], #anPanel button'); if (!b) return; const d = b.dataset;
  if (d.ankapat) { anKapat(); return; }
  if (d.anson) { AN.sonuc = d.anson; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); const k = document.querySelector('[data-ankaydet]'); if (k) k.disabled = false; return; }
  if (d.angun) { AN.gun = AN.gun === d.angun ? '' : d.angun; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.angun === AN.gun ? 'true' : 'false')); return; }
  if (d.ankaydet) anKaydet(b);
});
