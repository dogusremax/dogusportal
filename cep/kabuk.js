/* Doğuş Cep kabuğu: tek PIN girişi, 2027 ekranları, portal uygulamalarını cep içinde açma. */
{
const API = 'https://script.google.com/macros/s/AKfycbylNnt48KJxD-HBqoopEfYZjv4A06hKo3RjUclILLh9g8bDIno73dDti_PUFECC4F0utg/exec';
const OT = 'cep_oturum_v1';
S = { kayitlar: [], iade: {}, sekme: 'bugun', ysekme: 'Islem', tur: 'sunum', fsboAranabilir: {}, fsboListe: [], talepler: [] };
let O = null;
try { O = JSON.parse(localStorage.getItem(OT)); if (O && (O.exp < Date.now() || O.v !== 2)) O = null; } catch (e) {}
const api = async (action, veri) => {
  const r = await fetch(API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action, token: O && O.token, ...veri }) });
  return r.json();
};
const TUR = { sunum1: 'sunum1', sunum2: 'sunum2', kibris_sunum: 'kibris', gosterim_imza: 'gosterim', gosterim_coop: 'gosterim', gosterim: 'gosterim', emlak_nobet: 'nobet', kapora: 'kapora', kapora_ortak: 'kapora_ortak', yetki: 'yetki', kapora_iste: 'kapora_iste', kira_masasi: 'kira_masasi', musteri_not: 'musteri', musteri_kayit: 'musteri', story: 'story', story_ortak: 'story', sosyal_medya: 'icerik', sosyal_medya_ortak: 'icerik', fzbo: 'fsbo', etki: 'etki', yorum: 'yorum' };
let yukleniyor = false, hata = '';
async function veriAl() {
  yukleniyor = true; hata = ''; ciz();
  try {
    const v = await api('cepVeri', {});
    if (!v.success) { if (v.error === 'oturum') { cikis(); return; } throw new Error(v.error || 'veri'); }
    KISI = v.danismanlar; IDS = Object.keys(KISI);
    S.kayitlar = v.kayitlar.filter(x => TUR[x.t] || x.t === 'kapanis').map(x => ({ ...x, t: TUR[x.t] || x.t }));
    S.iade = v.iade || {}; S.fsboAranabilir = v.fsboAranabilir || {}; S.fsboListe = v.fsboListe || []; S.talepler = v.talepler || [];
  } catch (e) { hata = 'Veri alınamadı. İnternet bağlantını kontrol edip yenile.'; }
  yukleniyor = false; ciz();
}
function cikis() { O = null; try { localStorage.removeItem(OT); } catch (e) {} ciz(); }

function vGiris() {
  return `<div class="giris"><h1>Doğuş Cep</h1><p>RE/MAX Doğuş danışman uygulaması. PIN'inle gir.</p>
  <form id="girisForm" class="kart form"><label>PIN<input id="gPin" class="pinkutu" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" required></label><button class="ana" type="submit">Gir</button><p id="gMesaj" class="mesaj" role="status"></p></form></div>`;
}
function vKaydet(k) {
  const t = S.tur;
  const tipler = [['sunum', 'İmzalı sunum', '10 puan · Kıbrıs 8'], ['yetki', 'Yetki', 'Portföy'], ['fsbo', 'FSBO araması', 'kota'], ['gosterim', 'İmzalı gösterim', '5 puan'], ['musteri', 'Müşteri takip', 'kota'], ['oto', 'Otomatik gelenler', 'story, kapora, kapanış…']];
  let g = '';
  if (t === 'sunum') g = `<form id="sunumForm" class="kart form"><label>Sunum türü<select id="sTur"><option value="sunum1">1. sunum (10 puan)</option><option value="sunum2">2. sunum, aynı mülk (10 puan)</option><option value="kibris_sunum">Kıbrıs sunumu (8 puan)</option></select></label><label>Mülk adresi ya da ilan linki<input id="sMulk" required></label><label>Mülk sahibinin (Kıbrıs'ta müşterinin) imzaladığı sunum formu<input id="sDosya" type="file" accept="image/*,application/pdf" capture="environment" required></label><button class="ana" type="submit">Kaydet</button><p class="not">Aynı fotoğraf ikinci kez kabul edilmez. Kayıt 48 saat içinde girilmeli.</p><p id="sMesaj" class="mesaj" role="status"></p></form>`;
  else if (t === 'yetki') g = `<form id="yetkiForm" class="kart form"><label>Mülk adresi<input id="yAd" required></label><label>İmzalı yetki belgesi (PDF)<input id="yDosya" type="file" accept="application/pdf" required></label><button class="ana" type="submit">Yükle ve kontrol et</button><p class="not">Claude imzaları, bedeli, süreyi ve imza tarihini kontrol eder; imza bu hafta içinde olmalı.</p><p id="yMesaj" class="mesaj" role="status"></p></form>`;
  else if (t === 'fsbo') {
    const wk = BU(), bu = new Set(S.kayitlar.filter(x => x.k === k && x.t === 'fsbo' && haftaKey(x.ts) === wk).map(x => x.ilan));
    const q = ozet(k, wk).kota.find(q => q.id === 'fsbo');
    g = `<section class="kart"><div class="sb"><h2>FSBO listesi</h2><b class="num">${q.v}/${q.h}</b></div><p class="not">İlanı ara, sonucunu işaretle. Aynı ilan haftada bir kez sayılır.</p>
    ${S.fsboListe.length ? S.fsboListe.map(f => `<div class="ilan ${bu.has(f.id) ? 'soluk' : ''}"><div class="sb"><b>${esc(f.baslik)}</b><span class="pill ${f.tur === 'Kiralık' ? 'turuncu' : 'mavi'}">${esc(f.tur)}</span></div><small>${esc(f.fiyat || '')} · ${esc(f.tarih || '')}${f.tel ? ' · ' + esc(f.tel) : ''}</small>${f.link ? `<a class="link" href="${esc(f.link)}" target="_blank" rel="noopener">İlanı aç</a>` : ''}
    ${bu.has(f.id) ? '<div class="not">Bu hafta aradın ✓</div>' : `<div class="dortlu">${['Ulaşıldı', 'Ulaşılamadı', 'Randevu', 'İstemiyor'].map(s => `<button data-fsbo="${esc(f.id)}" data-sonuc="${s}">${s}</button>`).join('')}</div>`}</div>`).join('') : '<p class="not">Bu hafta aranacak ilan yok; FSBO kotan tamam sayılır.</p>'}</section>`;
  } else if (t === 'gosterim') g = `<section class="kart"><h2>İmzalı gösterim</h2><p class="not">Matbu Evraklar'daki yer gösterme belgesini müşteriye tabletten ya da telefondan imzalatınca gösterim kendiliğinden yazılır (5 puan).</p><button class="ana" data-ac="matbu">Yer gösterme belgesini aç</button></section>`;
  else if (t === 'musteri') g = `<section class="kart"><h2>Müşteri takip</h2><p class="not">Yeni müşteri ya da takip notu Müşteri Takip'ten girilir ve kotana sayılır.</p><button class="ana" data-ac="musteri">Müşteri Takip'i aç</button></section>`;
  else g = `<section class="kart"><h2>Bunları sen girmezsin</h2>${[['Story / post', '@remaxdogus etiketi'], ['İçerik', '@remaxdogus etiketi'], ['Kapora', 'Kapora İste linkiyle ödeme bankaya düşünce'], ['Kapora İste, Kira Masası', 'uygulama kendisi yazar'], ['Kapanış', 'Kapanış Formu'], ['Nöbet', 'ofis takviminden']].map(([a, b]) => `<div class="satir"><div class="f"><b>${a}</b><small>${b}</small></div></div>`).join('')}</section>`;
  return `<header class="ust"><div><div class="alt">Kanıtı olmayan iş puan getirmez</div><h1>Ne kaydediyorsun?</h1></div></header><div class="tipler">${tipler.map(([id, ad, alt]) => `<button data-tur="${id}" aria-pressed="${id === t}"><b>${ad}</b><small>${alt}</small></button>`).join('')}</div>${g}`;
}
function vTalep(k) {
  const L = S.talepler.filter(t => t.k === k);
  return `<header class="ust"><div><div class="alt">Site talepleri</div><h1>Talepler</h1></div></header>${L.length ? L.map(t => `<section class="kart"><div class="sb"><b>${esc(t.ad)}</b><small>${esc(t.tarih || '')}</small></div><p class="not">${esc(t.tur || '')}</p><p class="alinti">${esc(t.mesaj || '')}</p><div class="not">Telefon: <b>${esc(t.tel || '')}</b></div><button class="ana" data-ac="musteri">Müşteri Takip'e not düş</button></section>`).join('') : '<section class="kart"><p class="not">Sana atanmış talep yok. Site talepleri o haftanın havuz hakkı sahiplerine sırayla düşer.</p></section>'}`;
}
function vYonetim() {
  const wk = BU(), s = sonuc(wk), gs = sonuc(ekle(wk, -7));
  const hucre = q => `<td class="${q.ok ? 'ok' : q.v === 0 ? 'sifir' : ''}">${q.v}/${q.h}</td>`;
  return `<header class="ust"><div><div class="alt">${haftaYaz(wk)} haftası · canlı</div><h1>Yönetim</h1></div></header>
  <section class="kart"><h2>👁 Danışman gözüyle gör</h2><p class="not">Bir danışman seç, Cep'te onun gördüğü ekranı aç. Önizlemedir, kayıt yapılmaz.</p><div class="gozliste">${IDS.map(k => `<button class="satir arac" data-goz="${k}"><div class="f"><b>${esc(KISI[k] || k)}</b></div><span class="ok-ic" aria-hidden="true">›</span></button>`).join('')}</div></section>
  <div class="kpi"><div><b class="num">${s.O.filter(o => o.ortakOk).length}/${IDS.length}</b><span>ortak kotayı tutan</span></div><div><b class="num">${s.O.reduce((t, o) => t + o.r.filter(x => x.t !== 'etki' && x.t !== 'yorum').length, 0)}</b><span>bu hafta kayıt</span></div></div>
  <section class="kart"><h2>Danışmanlar ve kotalar</h2><div class="scroll"><table class="t"><thead><tr><th scope="col">Danışman</th><th scope="col">Müşteri</th><th scope="col">Story</th><th scope="col">İçerik</th><th scope="col">FSBO</th><th scope="col">Gün</th><th scope="col">Üretim</th><th scope="col">Yetki</th><th scope="col">İşlem</th></tr></thead><tbody>
  ${s.O.map(o => `<tr><th scope="row">${esc(KISA(o.k))}</th>${o.kota.map(hucre).join('')}<td>${o.uretim}</td><td>${o.yetki}</td><td>${sayi(o.kapanis)}${o.surec ? ' +' + o.surec : ''}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="kart koyu"><h2>Bu hafta kapansa</h2>${unvanListe(s)}</section>
  <section class="kart"><h2>Geçen hafta (${haftaYaz(ekle(wk, -7))})</h2>${unvanListe(gs)}</section>
  <section class="kart"><h2>Çarşamba mesajı önizlemesi</h2>${s.O.filter(o => !o.ortakOk).map(o => `<div class="satir"><div class="f"><b>${esc(KISA(o.k))}</b><small>Eksik: ${esc(eksikler(o).join(', '))}</small></div></div>`).join('') || '<p class="not">Herkes kotada.</p>'}</section>`;
}
const tumUyg = () => CEP_UYG.filter(g => !g.yon || (O && O.isAdmin));
function vUyg() {
  return `<header class="ust"><div><div class="alt">Tek platform · her şey burada</div><h1>Uygulamalar</h1></div></header>${S.goz ? `<section class="kart"><p class="not"><b>Önizlemede uygulamalar senin hesabınla açılır.</b> ${esc(KISA(S.goz))} bunları kendi adıyla açar; örneğin Kapanış'ta panel değil, doğrudan kendi kapanış formunu görür. Danışmanın şifresi olmadan onun hesabına girilemez.</p></section>` : ''}${tumUyg().map(g => `<section class="kart"><h2>${g.grup}</h2>${g.l.map(([id, ad, alt]) => `<button class="satir arac" data-ac="${id}"><div class="f"><b>${ad}</b><small>${alt}</small></div><span class="ok-ic" aria-hidden="true">›</span></button>`).join('')}</section>`).join('')}<button class="kucukbtn" id="cikisBtn" type="button">Çıkış yap</button>`;
}
function ciz() {
  const kok = $('#uyg');
  if (!O) { kok.innerHTML = vGiris(); $('#nav').innerHTML = ''; return; }
  if (yukleniyor && !IDS.length) { kok.innerHTML = '<p class="not" style="padding:40px 4px">Yükleniyor…</p>'; }
  else if (hata && !IDS.length) { kok.innerHTML = `<section class="kart" style="margin-top:40px"><p class="hata">${esc(hata)}</p><button class="ana" id="yenile">Yenile</button></section>`; }
  else if (O.isAdmin && S.goz) kok.innerHTML = `<div class="gozbant">👁 ${esc(KISI[S.goz] || S.goz)} gözüyle · önizleme <button type="button" id="gozKapat">Yönetime dön</button></div>` + ({ bugun: vBugun, yaris: vYaris, kaydet: vKaydet, talep: vTalep, uyg: vUyg }[S.sekme] || vBugun)(S.goz);
  else kok.innerHTML = (O.isAdmin && (S.sekme === 'bugun' || S.sekme === 'yaris')) ? vYonetim() : ({ bugun: vBugun, yaris: vYaris, kaydet: vKaydet, talep: vTalep, uyg: vUyg }[S.sekme] || vBugun)(O.id);
  const kim = (O.isAdmin && S.goz) || O.id;
  const yeni = S.talepler.filter(t => t.k === kim && !t.not).length;
  $('#nav').className = (O.isAdmin && !S.goz) ? 'iki' : '';
  if (O.isAdmin && !S.goz) { $('#nav').innerHTML = [['bugun', 'Yönetim'], ['uyg', 'Uygulamalar']].map(([id, ad]) => `<button data-git="${id}" aria-current="${S.sekme === id ? 'page' : 'false'}">${ad}</button>`).join(''); return; }
  $('#nav').innerHTML = [['bugun', 'Bugün'], ['yaris', 'Yarış'], ['kaydet', '+ Kaydet'], ['talep', 'Talepler' + (yeni ? ' (' + yeni + ')' : '')], ['uyg', 'Uygulamalar']].map(([id, ad]) => `<button data-git="${id}" aria-current="${S.sekme === id ? 'page' : 'false'}" class="${id === 'kaydet' ? 'fab' : ''}">${ad}</button>`).join('');
}
/* --- uygulamayı cep içinde aç --- */
const CEP_TEMA = true;
// koyu ya da özel renkli tasarımlar temadan muaf, kendi görünümünde kalır (Umut 12.12: "postayı eskiye al")
const TEMA_HARIC = ['posta', 'satis', 'yoklama', 'yoklamasonuc', 'duyuru', 'koc', 'sizden', 'foto', 'video', 'gazete'];
const PIN_ALANLARI = ['#pin', '#pinIn', '#pinK', '#pinInput', '#pinGir', '#kapiPin', '#pnPin'];
function uygBul(id) { for (const g of CEP_UYG) for (const u of g.l) if (u[0] === id) return u; }
function uygAc(id) {
  const u = uygBul(id); if (!u) return;
  const ayni = u[3].startsWith('/');
  let src = u[3];
  if (ayni) { const [yol, hash] = src.split('#'); src = yol + (yol.includes('?') ? '&' : '?') + 'cep=1' + (hash ? '#' + hash : ''); }
  else if (src.startsWith('https://script.google.com/') && O && O.token) src += '#cep=' + encodeURIComponent(O.token) + (CEP_TEMA ? '&tema=1' : '');   // Müşteri Takip: Cep oturumuyla girer
  $('#cBaslik').textContent = u[1] + (S.goz ? ' · senin hesabınla' : '');
  const f = $('#cIf'); f.dataset.ayni = ayni ? '1' : ''; f.dataset.uyg = id; f.src = src;
  $('#cerceve').classList.add('acik'); history.pushState({ uyg: id }, '');
}
function uygKapat() { $('#cerceve').classList.remove('acik'); $('#cIf').src = 'about:blank'; }
window.addEventListener('popstate', () => { if ($('#cerceve').classList.contains('acik')) uygKapat(); });
$('#cGeri').addEventListener('click', uygKapat);
/* Kapanış ve Matbu (dogusremax.github.io): Cep PIN'i postMessage ile gider, sayfa sunucuda doğrulayıp girer */
let cepGonderTimer = null;
window.addEventListener('message', e => { if (e.data && e.data.cepTamam && cepGonderTimer) { clearInterval(cepGonderTimer); cepGonderTimer = null; } });
$('#cIf').addEventListener('load', () => {
  const f = $('#cIf');
  if (!f.dataset.ayni && f.src.startsWith('https://dogusremax.github.io/') && O && O.pin) {
    if (cepGonderTimer) clearInterval(cepGonderTimer);
    let n = 0;
    const gonder = () => { try { f.contentWindow.postMessage({ cepGiris: { pin: O.pin }, cepTema: CEP_TEMA ? 1 : 0 }, 'https://dogusremax.github.io'); } catch (x) {} if (++n >= 8 && cepGonderTimer) { clearInterval(cepGonderTimer); cepGonderTimer = null; } };
    gonder(); cepGonderTimer = setInterval(gonder, 700);
    return;
  }
  if (!f.dataset.ayni) return;
  let d; try { d = f.contentDocument; } catch (e) { return; } if (!d || !d.body) return;
  const st = d.createElement('style');
  st.textContent = '.sk-nav,.tm-nav,a.geri-portal,a[href="/"],a[href="https://dogusportal.com/"],a[href="index.html"]{display:none!important}';
  d.head.appendChild(st);
  if (CEP_TEMA && !TEMA_HARIC.includes(f.dataset.uyg)) {   // ortak tema: renk, yazı tipi, form alanları Cep'le aynı (belgelere dokunmaz)
    d.documentElement.classList.add('cep-tema');
    [['https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'], ['/cep/tema.css?v=2']].forEach(([h]) => { const l = d.createElement('link'); l.rel = 'stylesheet'; l.href = h; d.head.appendChild(l); });
  }
  let deneme = 0;
  const otoGiris = () => {
    for (const sel of d.querySelectorAll('select')) {
      const o = [...sel.options].find(o => o.text.trim() === O.name || o.value === O.name || o.value === O.id);
      if (o && sel.value !== o.value) { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    const km = d.getElementById('kimler');   /* Takvim + Posta: kişi seçici, cep oturumundaki kişiyi seç */
    if (km && !km.dataset.cep && km.querySelector('.kimSec')) {
      let b = km.querySelector(`.kimListe button[data-id="${O.id}"]`);
      if (!b) { km.querySelector('.kimSec').click(); b = km.querySelector(`.kimListe button[data-id="${O.id}"]`); }
      if (b) { b.click(); km.dataset.cep = '1'; }
    }
    for (const s of PIN_ALANLARI) {
      const i = d.querySelector(s);
      if (i && i.offsetParent !== null && !i.value && !i.dataset.cep) {
        i.dataset.cep = '1'; i.value = O.pin; i.dispatchEvent(new Event('input', { bubbles: true }));
        const fo = i.closest('form'), gb = d.getElementById('girBtn');
        if (gb) gb.click();
        else if (fo && fo.requestSubmit) fo.requestSubmit();
        else { const b = (i.closest('.kart,form,section,div') || d.body).querySelector('button'); if (b) b.click(); else ['keydown', 'keyup', 'keypress'].forEach(t => i.dispatchEvent(new KeyboardEvent(t, { key: 'Enter', keyCode: 13, which: 13, bubbles: true }))); }
        break;
      }
    }
    if (++deneme < 10) setTimeout(otoGiris, 400);
  };
  otoGiris();
});
/* --- olaylar --- */
const dosyaOku = f => new Promise((ok, red) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = red; r.readAsDataURL(f); });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ac) { uygAc(d.ac); return; }
  if (d.goz) { S.goz = d.goz; S.sekme = 'bugun'; ciz(); window.scrollTo(0, 0); return; }
  if (b.id === 'gozKapat') { S.goz = null; S.sekme = 'bugun'; ciz(); window.scrollTo(0, 0); return; }
  if (d.fsbo && S.goz) { b.textContent = 'Önizleme: kayıt yapılmaz'; b.disabled = true; return; }
  if (d.git) { S.sekme = d.git; if (d.git === 'bugun' || d.git === 'yaris') veriAl(); }
  else if (d.ysek) S.ysekme = d.ysek;
  else if (d.tur) S.tur = d.tur;
  else if (b.id === 'cikisBtn') { cikis(); return; }
  else if (b.id === 'yenile') { veriAl(); return; }
  else if (d.fsbo) {
    b.disabled = true;
    const r = await api('cepFsbo', { ilan: d.fsbo, sonuc: d.sonuc }).catch(() => ({}));
    if (r.success) S.kayitlar.push({ id: r.id, k: O.id, t: 'fsbo', ts: new Date().toISOString(), ilan: d.fsbo });
    else { b.disabled = false; b.textContent = 'Tekrar dene'; return; }
  } else return;
  ciz(); if (d.git) window.scrollTo(0, 0);
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (S.goz && f.id !== 'girisForm') { const m = f.querySelector('.mesaj'); if (m) { m.textContent = 'Önizleme: danışman gözüyle bakarken kayıt yapılmaz.'; m.className = 'mesaj hata'; } return; }
  const btn = f.querySelector('button[type=submit]'); if (btn) btn.disabled = true;
  const yaz = (id, m, iyi) => { const p = $(id); if (p) { p.textContent = m; p.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  try {
    if (f.id === 'girisForm') {
      const pin = $('#gPin').value.trim();
      const r = await (await fetch(API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action: 'cepGiris', pin }) })).json();
      if (!r.success) { yaz('#gMesaj', r.error || 'Hatalı PIN'); return; }
      O = { pin, id: r.id, name: r.name, isAdmin: !!r.isAdmin, token: r.token, exp: Date.now() + 30 * 864e5, v: 2 };
      try { localStorage.setItem(OT, JSON.stringify(O)); } catch (x) {}
      S.sekme = 'bugun'; await veriAl(); return;
    }
    if (f.id === 'sunumForm') {
      const dosya = $('#sDosya').files[0]; if (!dosya) return;
      if (dosya.size > 8e6) { yaz('#sMesaj', 'Dosya çok büyük (en çok 8 MB).'); return; }
      yaz('#sMesaj', 'Yükleniyor…', 1);
      const r = await api('cepSunum', { tur: $('#sTur').value, mulk: $('#sMulk').value.trim(), ad: dosya.name, mime: dosya.type, dosya: await dosyaOku(dosya) });
      if (!r.success) { yaz('#sMesaj', r.error || 'Kaydedilemedi'); return; }
      yaz('#sMesaj', 'Kaydedildi. Puanın yazıldı.', 1); f.reset(); veriAl();
    }
    if (f.id === 'yetkiForm') {
      const dosya = $('#yDosya').files[0]; if (!dosya) return;
      yaz('#yMesaj', 'Claude kontrol ediyor, 1 dakika sürebilir…', 1);
      const r = await api('cepYetki', { yetkiAdi: $('#yAd').value.trim(), ad: dosya.name, dosya: await dosyaOku(dosya) });
      if (!r.success) { yaz('#yMesaj', r.error || 'Kabul edilmedi'); return; }
      yaz('#yMesaj', 'Yetki kabul edildi.', 1); f.reset(); veriAl();
    }
  } catch (x) { yaz(f.id === 'girisForm' ? '#gMesaj' : f.id === 'sunumForm' ? '#sMesaj' : '#yMesaj', 'Bağlantı hatası, tekrar dene.'); }
  finally { if (btn) btn.disabled = false; }
});
ciz(); if (O) veriAl();
}
