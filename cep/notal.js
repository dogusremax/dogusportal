/* Doğuş Cep · Not Al (Umut 15.12): "hem kendi yazabilsin hem sesle; profesyonel kareli bir defter, köşede Doğuş logosu".
   Notlar danışmana özel: Danışman Takip "CepNot" sayfasında, yalnız sahibinin oturumuyla okunur/yazılır.
   Yazarken kendiliğinden kaydedilir. Not kimliği telefonda üretilir (nt_...), sunucu ekle/güncellemeyi tek işlem yapar;
   internet yokken kayıt telefonda sıraya girer (kuyruk.js) ve bağlantı gelince gider, aynı not için sırada tek kayıt tutulur. */
const NT_V = 'cep_not_v1';
const NT = { liste: null, t: 0, yuk: false, hata: '', acik: null, ara: '', durum: '', silSor: false, zaman: null, sr: null };
KY_CAGRI.nt = (f, v) => tkApi(f, v);

const ntAy = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const ntGunAd = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const ntSaat = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
function ntTarihUzun(ms) { const d = new Date(ms || Date.now()); return `${d.getDate()} ${ntAy[d.getMonth()]} ${d.getFullYear()}, ${ntGunAd[d.getDay()]} · ${ntSaat(d)}`; }
function ntTarihKisa(ms) {
  const d = new Date(ms || Date.now()), b = new Date(), dun = new Date(Date.now() - 864e5);
  if (d.toDateString() === b.toDateString()) return 'Bugün ' + ntSaat(d);
  if (d.toDateString() === dun.toDateString()) return 'Dün ' + ntSaat(d);
  return d.getDate() + ' ' + ntAy[d.getMonth()].slice(0, 3) + (d.getFullYear() !== b.getFullYear() ? ' ' + d.getFullYear() : '');
}
const ntIlkSatir = n => String(n.metin || '').split('\n').map(s => s.trim()).find(Boolean) || '';
const ntAd = n => (n.baslik || '').trim() || ntIlkSatir(n).slice(0, 60) || (n.cizim ? 'El yazısı not' : 'Adsız not');
const ntBos = n => !String(n.baslik || '').trim() && !String(n.metin || '').trim() && !n.cizim;
const ntKelime = s => (String(s || '').trim().match(/\S+/g) || []).length;
const ntSirala = L => L.sort((a, b) => (b.sabit - a.sabit) || (b.guncel - a.guncel));
const ntBul = id => (NT.liste || []).find(n => n.id === id);
const ntYeniId = () => 'nt_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);

/* ---- telefonda saklama ve sunucuyla eşleme ---- */
function ntOnbellek() { try { const c = JSON.parse(localStorage.getItem(NT_V)); if (c && CO() && c.id === CO().id) { NT.liste = c.v || []; NT.t = c.t || 0; } } catch (e) {} }
function ntSakla() { try { localStorage.setItem(NT_V, JSON.stringify({ id: CO().id, t: NT.t, v: (NT.liste || []).filter(n => !ntBos(n)) })); } catch (e) {} }
const ntSirada = () => kyOku().filter(x => x.api === 'nt' && CO() && x.uid === CO().id);
async function ntYukle(zorla) {
  if (!CO() || NT.yuk) return;
  if (!NT.liste) ntOnbellek();
  if (!zorla && NT.t && Date.now() - NT.t < 60000) return;
  NT.yuk = true;
  try {
    const r = await tkApi('cepNot');
    if (r && r.success) {
      const sira = ntSirada(), silinen = new Set(sira.filter(x => x.veri.islem === 'sil').map(x => x.veri.id)), bekleyen = new Set(sira.filter(x => x.veri.islem === 'yaz').map(x => x.veri.id));
      const yerel = new Map((NT.liste || []).map(n => [n.id, n])), M = new Map();
      (r.notlar || []).forEach(n => { if (silinen.has(n.id)) return; const y = yerel.get(n.id); M.set(n.id, y && y.guncel > n.guncel ? y : n); });
      yerel.forEach((n, id) => { if (!M.has(id) && (bekleyen.has(id) || id === NT.acik)) M.set(id, n); });
      NT.liste = ntSirala([...M.values()]); NT.t = Date.now(); NT.hata = ''; ntSakla();
    } else NT.hata = (r && r.error) || 'Notlar alınamadı.';
  } catch (e) { NT.hata = NT.liste ? '' : 'Notlar alınamadı. İnternet gelince yeniden denenecek.'; }
  NT.yuk = false;
  if (S.sekme === 'notal') { if (NT.acik) ntListeYenile(); else ciz(); }
}
/* Yazma: ağ yoksa sıraya girer; aynı not için sıradaki eski kayıt yenisiyle değişir */
async function ntGonder(v) {
  const sirala = () => {
    kyYaz(kyOku().filter(x => !(x.api === 'nt' && x.uid === CO().id && x.veri.id === v.id && (v.islem === 'sil' || x.veri.islem === 'yaz'))));
    kyEkle('nt', 'cepNotYaz', v, (v.islem === 'sil' ? 'Not silindi: ' : 'Not: ') + ntAd(v));
    ntDurum('sira');
  };
  if (!navigator.onLine) return sirala();
  ntDurum('gidiyor');
  try { const r = await tkApi('cepNotYaz', v); ntDurum(r && r.success ? 'tamam' : 'hata'); }
  catch (z) { if (kyAgYok(z)) sirala(); else ntDurum('hata'); }
}
function ntDurum(d) {
  NT.durum = d; const el = document.getElementById('ntDurum'); if (!el) return;
  const M = { gidiyor: ['', 'Kaydediliyor…'], tamam: ['ok', 'Kaydedildi'], sira: ['sira', 'İnternet yok · telefonda saklandı, bağlantı gelince gidecek'], hata: ['hata', 'Kaydedilemedi · tekrar denenecek'], yaz: ['', 'Yazılıyor…'] }[d] || ['', ''];
  el.className = 'ntdurum ' + M[0]; el.textContent = M[1];
}
function ntKaydet(id) {
  const n = ntBul(id); if (!n) return;
  clearTimeout(NT.zaman); NT.zaman = null;
  if (ntBos(n) && !n.gitti) { ntSakla(); return; }   // boş yeni not sunucuya gitmez
  n.gitti = true; ntSakla();
  ntGonder({ islem: 'yaz', id: n.id, baslik: n.baslik || '', metin: n.metin || '', cizim: n.cizim || '', olustu: n.olustu, guncel: n.guncel, sabit: !!n.sabit });
}
/* ekrandan çıkarken bekleyen yazıyı hemen kaydet; hiç yazılmamış yeni not listeden düşer */
function ntBirak() {
  if (NT.zaman && NT.acik) ntKaydet(NT.acik);
  ntSesDur(); if (typeof ncBirak === 'function') ncBirak();
  const n = NT.acik && ntBul(NT.acik);
  if (n && ntBos(n) && !n.gitti) NT.liste = NT.liste.filter(x => x !== n);
  NT.acik = null; NT.silSor = false;
}
function ntYeni() {
  if (!NT.liste) ntOnbellek(); if (!NT.liste) NT.liste = [];
  ntBirak();
  const t = Date.now(), n = { id: ntYeniId(), baslik: '', metin: '', olustu: t, guncel: t, sabit: false };
  NT.liste.unshift(n); NT.acik = n.id; NT.durum = '';
  return n;
}

/* ---- ses: "konuş, yazsın" (ses.js ile aynı Türkçe tanıma; imlecin olduğu yere yazar) ---- */
const NT_SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function ntIpucu(m) { const p = document.getElementById('ntIpucu'); if (!p) return; p.textContent = m; p.hidden = !m; clearTimeout(p._t); if (m) p._t = setTimeout(() => { p.hidden = true; }, 7000); }
function ntSesDur() { if (NT.sr) { try { NT.sr.stop(); } catch (e) {} } }
function ntSesBaslat() {
  const el = document.getElementById('ntMetin'); if (!el) return;
  if (NT.sr) { ntSesDur(); return; }
  if (!NT_SR) { ntIpucu('Bu tarayıcıda doğrudan ses tanıma yok. Klavyedeki 🎤 tuşuyla konuşarak da yazılabilir.'); el.focus(); return; }
  const r = new NT_SR(); r.lang = 'tr-TR'; r.interimResults = true; r.continuous = true;
  const pos = el.selectionStart != null && document.activeElement === el ? el.selectionStart : el.value.length;
  let bas = el.value.slice(0, pos), son = el.value.slice(pos), kesin = '';
  if (bas && !/\s$/.test(bas)) bas += ' ';
  r.onresult = e => {
    let gecici = '';
    for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) kesin += t.trim() + ' '; else gecici += t; }
    let v = kesin + gecici; if ((!bas || /[.!?\n]\s*$/.test(bas)) && v) v = v.charAt(0).toLocaleUpperCase('tr') + v.slice(1);
    el.value = bas + v + son; ntOtoBoy(el); el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  r.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') ntIpucu('Mikrofon izni verilmedi. İzin verilirse sesle yazılır; klavyedeki 🎤 tuşu da kullanılabilir.');
    else if (e.error === 'no-speech') ntIpucu('Ses duyulmadı, mikrofona dokunup tekrar konuşun.');
    else if (e.error !== 'aborted') ntIpucu('Ses tanıma şu an çalışmadı. Klavyedeki 🎤 tuşuyla konuşarak da yazılabilir.');
  };
  r.onend = () => { if (NT.sr === r) NT.sr = null; el.value = el.value.replace(/[ \t]+$/, ''); el.dispatchEvent(new Event('input', { bubbles: true })); ntMikCiz(); };
  try { r.start(); NT.sr = r; ntMikCiz(); ntIpucu(''); } catch (x) { ntIpucu('Ses tanıma başlatılamadı. Klavyedeki 🎤 tuşuyla konuşarak da yazılabilir.'); }
}
function ntMikCiz() { const b = document.getElementById('ntMik'); if (!b) return; const on = !!NT.sr; b.classList.toggle('dinliyor', on); b.setAttribute('aria-pressed', on); b.querySelector('b').textContent = on ? 'Dinliyorum… bitirmek için dokunun' : 'Sesle yaz'; }
function ntOtoBoy(el) { if (!el) return; el.style.height = 'auto'; el.style.height = Math.max(el.scrollHeight, 0) + 'px'; }

/* ---- görünüm ---- */
const NT_IK = {
  mik: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  kalem: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>',
  ara: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/></svg>',
  pay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  sil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'
};
function ntSuz() {
  const q = NT.ara.trim().toLocaleLowerCase('tr'); const L = (NT.liste || []).filter(n => !ntBos(n) || n.id === NT.acik);
  return q ? L.filter(n => (n.baslik + ' ' + n.metin).toLocaleLowerCase('tr').includes(q)) : L;
}
function ntKart(n) {
  const oz = (n.baslik ? String(n.metin || '') : String(n.metin || '').split('\n').slice(1).join(' ')).replace(/\s+/g, ' ').trim();
  return `<button class="ntkart${n.id === NT.acik ? ' secili' : ''}" data-ntac="${esc(n.id)}"><span class="ntkb"><b>${esc(ntAd(n))}</b>${n.sabit ? `<i class="ntpin" title="Sabit">${NT_IK.pin}</i>` : ''}</span>${oz ? `<span class="ntoz">${esc(oz.slice(0, 160))}</span>` : ''}${ncOnizleHTML(n)}<small>${esc(ntTarihKisa(n.guncel))}</small></button>`;
}
function ntListe() {
  const L = ntSuz();
  if (!NT.liste) return '<p class="not ntbosy">Notlar yükleniyor…</p>';
  if (!L.length) return NT.ara ? `<p class="not ntbosy">“${esc(NT.ara)}” geçen not yok.</p>` : `<div class="ntilk">${NT_IK.kalem}<b>Henüz not yok</b><span>Müşteri görüşmesi, yer gösterme sonrası izlenim, aklınıza gelen fikir… Yazın ya da söyleyin, burada dursun.</span></div>`;
  return L.map(ntKart).join('');
}
function ntListeYenile() { const el = document.getElementById('ntListe'); if (el) { el.innerHTML = ntListe(); ncOnizle(); } const s = document.getElementById('ntSay'); if (s) s.textContent = ntSay(); }
const ntSay = () => { const n = (NT.liste || []).filter(x => !ntBos(x)).length; return n ? n + ' not' : ''; };
function ntDefter(n) {
  Promise.resolve().then(ncBagla);   // çizim katmanı, sayfa ekrana basılınca bağlanır (notcizim.js)
  return `<article class="ntsayfa" data-ntid="${esc(n.id)}" data-mod="${NC.mod}" aria-label="Not defteri sayfası">
    <div class="ntust"><time>${esc(ntTarihUzun(n.olustu))}</time><img class="ntlogo" src="/assets/dogus-logo-koyu.png" alt="Doğuş" width="519" height="187"></div>
    <input id="ntBaslik" class="ntbaslik" value="${esc(n.baslik)}" placeholder="Başlık" maxlength="120" autocomplete="off" aria-label="Başlık">
    <textarea id="ntMetin" class="ntmetin" data-sesli="1" placeholder="Yazmaya başlayın ya da aşağıdaki mikrofona dokunup konuşun…" aria-label="Not">${esc(n.metin)}</textarea>
    <div class="ntalt"><span id="ntKel">${ntKelime(n.metin)} kelime</span><span id="ntDurum" class="ntdurum"></span></div>
    <canvas id="ntCz" class="ntcz" aria-label="El yazısı alanı"></canvas><canvas id="ntCz2" class="ntcz ntcz2" aria-hidden="true"></canvas>
  </article>
  <p id="ntIpucu" class="ntipucu" role="status" hidden></p>
  <div class="ntarac" id="ntArac" data-mod="${NC.mod}">${ncAracHTML(n)}</div>
  ${NT.silSor ? `<div class="ntsor" role="alertdialog" aria-label="Not silinsin mi?"><b>Bu not silinsin mi?</b><span>Silinen not geri gelmez.</span><div class="ikili-b"><button class="ana ntvaz" type="button" data-ntsilvaz="1">Vazgeç</button><button class="ana ntsilbtn" type="button" data-ntsilevet="1">Sil</button></div></div>` : ''}`;
}
function ntBosSayfa() {
  return `<article class="ntsayfa ntbossayfa"><div class="ntust"><time>${esc(ntTarihUzun(Date.now()))}</time><img class="ntlogo" src="/assets/dogus-logo-koyu.png" alt="Doğuş" width="519" height="187"></div>
    <div class="ntbosic">${NT_IK.kalem}<b>Soldan bir not seçin ya da yeni bir sayfa açın</b><span>Klavyeyle, sesle ya da kalemle (parmakla) yazılabilir; yazılan her şey kendiliğinden kaydedilir.</span>
    <div class="ntbasla"><button class="ana" type="button" data-ntyeni="1">${NC_IK.klavye} Yeni not</button><button class="ana ntsesli" type="button" data-ntyeni="ses">${NT_IK.mik} Sesle</button><button class="ana ntkalemli" type="button" data-ntyeni="kalem">${NC_IK.kalem} Kalemle</button></div></div></article>`;
}
function vNotAl() {
  if (S.goz) return `<header class="ust"><div><h1>Not Al</h1></div></header><section class="kart"><p class="not">Notlar kişiye özeldir; danışman gözüyle bakarken gösterilmez.</p></section>`;
  if (!NT.liste) ntOnbellek();
  ntYukle();
  const n = NT.acik && ntBul(NT.acik);
  if (NT.acik && !n) NT.acik = null;
  Promise.resolve().then(ncOnizle);
  return `<div class="kgeri ntg1"><button class="link" data-git="uyg">Uygulamalar</button></div>${n ? '<div class="kgeri ntg2"><button class="link" data-ntgeri="1">Notlar</button></div>' : ''}
    <header class="ust${n ? ' ntustm' : ''}"><div><div class="alt">Klavye, ses ya da kalem · yalnız siz görürsünüz</div><h1>Not Al</h1></div><span class="ntsay" id="ntSay">${ntSay()}</span></header>
    <div class="ntduzen${n ? ' acik' : ''}">
      <aside class="ntsol">
        <div class="ntbasla"><button class="ana" type="button" data-ntyeni="1">${NC_IK.klavye} Yeni not</button><button class="ana ntsesli" type="button" data-ntyeni="ses">${NT_IK.mik} Sesle</button><button class="ana ntkalemli" type="button" data-ntyeni="kalem">${NC_IK.kalem} Kalemle</button></div>
        <label class="ntarakut">${NT_IK.ara}<input id="ntAra" type="search" class="ara" placeholder="Notlarda ara" value="${esc(NT.ara)}" autocomplete="off" aria-label="Notlarda ara"></label>
        ${NT.hata ? `<p class="not">${esc(NT.hata)}</p>` : ''}
        <div id="ntListe" class="ntliste">${ntListe()}</div>
      </aside>
      <section class="ntsag">${n ? ntDefter(n) : ntBosSayfa()}</section>
    </div>`;
}
function ntAc(id, ses, kalem) {
  if (NT.acik !== id) ntBirak(); NT.acik = id;
  if (ses) NC.mod = 'klavye'; else if (kalem) NC.mod = 'kalem';
  ciz(); if (kalem) ncModAyarla('kalem');
  const el = document.getElementById('ntMetin');
  if (el) { ntOtoBoy(el); if (window.innerWidth < 1100) window.scrollTo(0, 0); }
  if (ses) ntSesBaslat();
  else if (el && NC.mod === 'klavye' && !el.value && !$('#ntBaslik').value) el.focus({ preventScroll: true });
  if (NT.durum) ntDurum(NT.durum);
}

/* ---- olaylar ---- */
// başka ekrana geçerken yazılanı kaydet (kabuk.js'in data-git işleyicisinden önce)
document.addEventListener('click', e => { if (S.sekme === 'notal' && e.target.closest('[data-git]')) ntBirak(); }, true);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || S.sekme !== 'notal') return; const d = b.dataset;
  if (d.ntyeni) { const n = ntYeni(); ntAc(n.id, d.ntyeni === 'ses', d.ntyeni === 'kalem'); }
  else if (d.ntac) { if (d.ntac !== NT.acik) ntAc(d.ntac); }
  else if (d.ntgeri) { ntBirak(); ciz(); window.scrollTo(0, 0); }
  else if (d.ntses) ntSesBaslat();
  else if (d.ntsabit) { const n = ntBul(NT.acik); if (!n) return; n.sabit = !n.sabit; n.guncel = Date.now(); ntSirala(NT.liste); ntKaydet(n.id); b.classList.toggle('acik', n.sabit); b.setAttribute('aria-pressed', n.sabit); b.querySelector('span').textContent = n.sabit ? 'Sabit' : 'Sabitle'; ntListeYenile(); }
  else if (d.ntpay) {
    const n = ntBul(NT.acik); if (!n || ntBos(n)) { ntIpucu('Paylaşmak için önce bir şey yazın.'); return; }
    const metin = ((n.baslik ? n.baslik + '\n\n' : '') + (n.metin || '')).trim();
    if (n.cizim) { ncPaylas(n, metin); return; }   // el yazısı varsa sayfa görsel olarak gider
    if (navigator.share) navigator.share({ title: ntAd(n), text: metin }).catch(() => {});
    else window.open('https://wa.me/?text=' + encodeURIComponent(metin), '_blank', 'noopener');
  }
  else if (d.ntsil) { NT.silSor = true; ntSesDur(); ciz(); const s = document.querySelector('.ntsor'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  else if (d.ntsilvaz) { NT.silSor = false; ciz(); ntOtoBoy(document.getElementById('ntMetin')); }
  else if (d.ntsilevet) {
    const n = ntBul(NT.acik); NT.silSor = false; clearTimeout(NT.zaman); NT.zaman = null;
    if (n) { NT.liste = NT.liste.filter(x => x !== n); ntSakla(); if (n.gitti) ntGonder({ islem: 'sil', id: n.id, baslik: n.baslik, metin: n.metin }); }
    NT.acik = null; ciz(); kyToast('Not silindi');
  }
});
document.addEventListener('input', e => {
  if (S.sekme !== 'notal') return;
  if (e.target.id === 'ntAra') { NT.ara = e.target.value; ntListeYenile(); return; }
  if (e.target.id !== 'ntMetin' && e.target.id !== 'ntBaslik') return;
  const n = ntBul(NT.acik); if (!n) return;
  if (e.target.id === 'ntMetin') { n.metin = e.target.value; ntOtoBoy(e.target); const k = document.getElementById('ntKel'); if (k) k.textContent = ntKelime(n.metin) + ' kelime'; }
  else n.baslik = e.target.value;
  n.guncel = Date.now();
  ntDegisti(n);
});
/* her değişiklikte (klavye, ses, kalem): kısa bekleyip kaydet, listeyi canlı güncelle */
function ntDegisti(n) {
  ntDurum('yaz'); clearTimeout(NT.zaman); NT.zaman = setTimeout(() => ntKaydet(n.id), 900);
  // listedeki kart canlı güncellenir (yeni not ilk harfle listede görünür)
  if (NT.liste[0] !== n && !n.sabit) { NT.liste = ntSirala(NT.liste); }
  clearTimeout(NT.lz); NT.lz = setTimeout(ntListeYenile, 250);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && NT.zaman && NT.acik) ntKaydet(NT.acik); });
window.addEventListener('pagehide', () => { if (NT.zaman && NT.acik) ntKaydet(NT.acik); });
