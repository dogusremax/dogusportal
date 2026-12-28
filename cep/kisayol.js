/* Doğuş Cep: Hızlı erişim (Umut 15.12 "en can alıcılar hemen ellerinin altında olsun; telefon gibi tutup taşıma").
   Bugün'ün (yöneticide Yönetim'in) en üstünde kişinin kendi kısayolları. Basılı tutunca düzenleme kipi açılır;
   sürükleyerek sıralanır, × ile çıkar, "Ekle" ile eklenir. Sürükleme yalnız transform ile (60 fps), diğerleri yumuşakça
   yer açar, bırakınca yerine oturur. Düzen telefonda anında saklanır, hesaba (sunucu) arkadan yazılır: telefon ve
   bilgisayar aynı düzeni görür. Finans yalnız Umut ve Makbule'nin listesinde çıkar. Metinler yansız ("sen" yok). */
window.HZ = { duzen: false, surukle: false, bekleyen: false, yuklendi: '', yut: 0 };
const HZ_EN_COK = 12;
const HZ_LS = 'cep_hz_v1';
const HZ_SVG = {
  portfoy: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  mkap: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3.5 6"/>',
  evrak: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  islem: '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  takvimim: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3"/>',
  mesaj: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
  hafta: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  bolge: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  hesap: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>',
  itiraz: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h0"/>',
  kisi: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5"/>',
  kural: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',
  yaris: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  sunum: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 17c1.5-2 2.5-2 3.5 0s2 2 3.5 0"/>',
  fsbo: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1"/>',
  etki: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16a3 3 0 0 1 6 0M14 10h4M14 14h3"/>'
};
/* Cep'in kendi ekranları ve Kaydet türleri (yalnız danışman); uygulamalar CEP_UYG'den gelir */
const HZ_EKRAN = [
  ['e:portfoy', 'Portföyüm', 'portfoy'], ['e:mkap', 'Müşterilerim', 'mkap'], ['e:takvimim', 'Takvimim', 'takvimim'], ['e:evrak', 'Evrak Arşivim', 'evrak'],
  ['e:islem', 'İşlemlerim', 'islem'], ['e:mesaj', 'Hazır mesajlar', 'mesaj'], ['e:kisi', 'Kişiler', 'kisi'], ['e:bolge', 'Bölge fiyatı', 'bolge'], ['e:hesap', 'Alıcı hesaplayıcı', 'hesap'],
  ['e:itiraz', 'İtirazlara cevap', 'itiraz'], ['e:hafta', 'Haftalık özet', 'hafta'], ['e:yaris', 'Performans', 'yaris'], ['e:kural', 'Kurallar', 'kural']
];
const HZ_KAYDET = [['k:sunum', 'Sunum kaydet', 'sunum'], ['k:fsbo', 'FSBO araması', 'fsbo'], ['k:etki', 'Etki araması', 'etki']];
/* Danışmanda listenin ilk dördü büyük düğme, kalanı küçük simge (Umut 27.12 "Büyük dörtlü"). Tek liste: önceden düzenini
   kaydetmiş danışmanın sırası aynen kalır, kendi ilk dördü büyür. Varsayılan sıra kayıtlardaki kullanıma göre (22 Kasım-27 Aralık). */
/* Eski varsayılan (15.12): Umut'un saydıkları (Müşteri Takip, Posta, Yer Gösterme) + gerçek kullanıma göre (Aktiviteler, son 30 gün:
   müşteri notu, etki, FSBO, sunum; Kapanış, Takvimim, Not Al) */
const HZ_VARSAYILAN = ['musteri', 'k:fsbo', 'matbu', 'k:sunum', 'yergoster', 'k:etki', 'e:takvimim', 'kapanis'];
const HZ_BUYUK = 4;
const HZ_VARSAYILAN_YON = ['musteri', 'musteriver', 'posta', 'talepmasa', 'fsbo', 'finans', 'kapanis', 'duyuru', 'takvim'];
const HZ_KISA_AD = { musteri: 'Müşteri Takip', posta: 'Posta', matbu: 'Matbu Evrak', kapanis: 'Kapanış', yergoster: 'Yer Gösterme', takvim: 'Ofis Takvimi', dtskor: 'Skorbord', skor: 'Canlı Skorbord', talepmasa: 'Talep Masası', duyuru: 'Duyuru Gönder', koc: 'Koç', finans: 'Finans', odeme: 'Kapora İste', kira: 'Kira Masası', hesap: 'Hesaplama', kart: 'Kartım', yorum: 'Yorumlar', karusel: 'Karusel', kibrisburda: 'Kıbrıs Burda', kibrisyon: 'Kıbrıs sunumları', sunumyon: 'Sunum kayıtları', donusum: 'Atanan dönüşüm', rgetiri: 'Sosyal medya getirisi', tikanma: 'Nerede tıkanıyor', kalite: 'Kalite', ciro: 'Ciro ve katkı', puankural: 'Puan kuralları', ilansure: 'İlan süresi', gelisim: 'Gelişim planım', musteriver: 'Müşteri ver' };

const hzK = () => window.cepKs;
const hzO = () => (window.cepOturum ? window.cepOturum() : null);
const hzKim = () => { const O = hzO(); return O ? (O.isAdmin && S.goz ? S.goz : O.id) : ''; };
const hzYon = () => { const O = hzO(); return !!(O && O.isAdmin && !S.goz); };
const hzSahip = () => { const O = hzO(); return !!(O && !S.goz); };   // önizlemede düzenleme yok

/* Katalog: kişinin açabildiği her şey. Yönetici: uygulamalar (Finans yalnız Umut/Makbule, tumUyg süzer). */
function hzKatalog() {
  const K = {}, gruplar = [], k = hzK(); if (!k) return { K, gruplar };
  if (!hzYon()) {
    const e = HZ_EKRAN.map(([id, ad, s]) => (K[id] = { id, ad, svg: HZ_SVG[s], git: s }, id));
    const y = HZ_KAYDET.map(([id, ad, t]) => (K[id] = { id, ad, svg: HZ_SVG[t], git: 'kaydet', tur: t, v: t === 'sunum' ? 'k' : '' }, id));
    gruplar.push({ ad: 'Cep ekranları', l: e }, { ad: 'Kaydet', l: y });
  }
  k.tumUyg().forEach(g => gruplar.push({ ad: g.grup, l: g.l.map(u => (K[u[0]] = { id: u[0], ad: HZ_KISA_AD[u[0]] || u[1], uzun: u[1], alt: u[2] || '', svg: k.ikonIc(u[0]), ac: u[0], v: k.vurgu[u[0]] || '' }, u[0])) }));
  return { K, gruplar };
}
function hzOku() { try { return JSON.parse(localStorage.getItem(HZ_LS)) || null; } catch (e) { return null; } }
function hzListe() {
  const { K } = hzKatalog(), d = hzOku(), kim = hzKim();
  const ham = (hzSahip() && d && d.id === kim && Array.isArray(d.l)) ? d.l : (hzYon() ? HZ_VARSAYILAN_YON : HZ_VARSAYILAN);
  return ham.filter((id, i) => K[id] && ham.indexOf(id) === i).slice(0, HZ_EN_COK);
}
/* Büyük düğmenin alt satırı ve köşedeki sayısı: [yazı, sayı, kırmızı mı]. Haftalık hedefi olmayanda sayı yoktur. */
const HZ_ALT = { 'e:portfoy': 'Yetkiler ve gösterimler', 'e:mkap': 'Kapanış müşterileri', 'e:evrak': 'Yetki, kontrat, dekont', 'e:islem': 'Kaporadan tapuya', 'e:mesaj': 'Kişiye özel WhatsApp', 'e:kisi': 'Müşteri kartları', 'e:bolge': 'm² fiyatı', 'e:hesap': 'Harç, masraf, kredi', 'e:itiraz': 'Hazır cevaplar', 'e:hafta': 'Bu hafta yapılanlar', 'e:yaris': 'Kota ve sıralama', matbu: 'Sözleşme ve formlar', yergoster: 'Müşteriye imzalat', kapanis: 'Satış ve kiralama', posta: 'Kurumsal e-posta', notal: 'Yazıyla ya da sesle' };
function hzBilgi(x) {
  const k = hzKim(), yaz = HZ_ALT[x.id] || x.alt || '';
  if (typeof ozet !== 'function' || !KISI[k]) return [yaz, ''];
  if (x.id === 'musteri') { const bg = bugunYmd(), n = hzSahip() && typeof K !== 'undefined' && K.liste ? K.liste.filter(m => { const t = (m.takipler || [])[0]; return m.durum !== 'Tamamlandı' && t && t.hatirlat && String(t.hatirlat).slice(0, 10) <= bg; }).length : 0;   // Müşteri Takip'in "Bugün aranacak" sayısıyla aynı kural
    return n ? ['Bugün aranacak', n + ' kişi', 1] : ['Not ekle, takip et', '']; }
  if (x.id === 'e:takvimim') { const n = hzSahip() && typeof TK !== 'undefined' && TK.liste ? TK.liste.filter(r => r.tarih === bugunYmd() && !r.bitti).length : 0; return n ? ['Bugünkü randevular', n + ''] : ['Randevular', '']; }
  const o = ozet(k, BU());
  if (x.id === 'k:fsbo') { const q = o.kota.find(q => q.id === 'fsbo'); return [q.ok ? 'Bu hafta tamam' : (q.h - q.v) + ' arama kaldı', q.v + '/' + q.h]; }
  if (x.id === 'k:sunum') return [o.sunum ? 'Bu hafta ' + o.sunum + ' sunum' : 'Bu hafta henüz yok', PUAN.sunum1 ? '+' + PUAN.sunum1 : ''];
  if (x.id === 'k:etki') return [o.n('etki') ? 'Bu hafta ' + o.n('etki') + ' arama' : 'Bu hafta henüz yok', ''];
  return [yaz, ''];
}
function hzTile(x, dort) {
  const [alt, say, kir] = dort ? hzBilgi(x) : [];
  const at = x.ac ? `data-ac="${x.ac}"` : `data-git="${x.git}"${x.tur ? ` data-hztur="${x.tur}"` : ''}`;
  return `<button type="button" class="hztile" data-hz="${x.id}" ${at} title="${esc(x.uzun || x.ad)}"><span class="hzik ${x.v || ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${x.svg}</svg><i class="hzsil" data-hzsil="${x.id}" role="button" aria-label="${esc(x.ad)} kısayolunu çıkar"></i></span><b>${esc(x.ad)}</b>${dort ? `<small>${esc(alt)}</small>${say ? `<em${kir ? ' class="kir"' : ''}>${esc(say)}</em>` : ''}` : ''}</button>`;
}
window.kisayolKart = function () {
  const O = hzO(); if (!O) return '';
  const { K } = hzKatalog(), L = hzListe();
  if (hzSahip()) hzSunucuOku();
  const duzen = HZ.duzen && hzSahip(), dort = !hzYon();
  return `<section class="kart hzkart${dort ? ' dort' : ''}${duzen ? ' duzen' : ''}" aria-label="${dort ? 'En çok kullanılanlar' : 'Hızlı erişim'}">
    <div class="hzbas"><h2>${dort ? 'En çok kullanılanlar' : 'Hızlı erişim'}</h2>${hzSahip() ? `${dort ? '' : '<span class="hzipucu">Sürükleyerek sıralanır</span>'}<button type="button" class="hzduz" data-hzduz="1">${duzen ? 'Bitti' : 'Düzenle'}</button>` : ''}</div>
    <div class="hzizg">${L.map(id => hzTile(K[id], dort)).join('')}${hzSahip() ? `<button type="button" class="hztile hzekle" data-hzekle="1"${L.length >= HZ_EN_COK ? ' disabled' : ''}><span class="hzik"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg></span><b>Ekle</b></button>` : ''}</div>${dort && hzSahip() ? '<p class="hzipucu">Sürükleyince yer değişir, ilk dördü büyük olur.</p>' : ''}
  </section>`;
};
/* yeniden çizim: yalnız kart değişir, ekranın geri kalanı yerinde kalır */
function hzYenidenCiz() { const s = document.querySelector('.hzkart'); if (!s) return; const t = document.createElement('div'); t.innerHTML = kisayolKart(); s.replaceWith(t.firstElementChild); }
function hzDuzen(ac) {
  HZ.duzen = !!ac; const s = document.querySelector('.hzkart'); if (!s) return;
  s.classList.toggle('duzen', HZ.duzen); const b = s.querySelector('[data-hzduz]'); if (b) b.textContent = HZ.duzen ? 'Bitti' : 'Düzenle';
  if (!HZ.duzen) { const m = document.getElementById('hzSec'); if (m) m.remove(); if (HZ.bekleyen) { HZ.bekleyen = false; hzK().ciz(); } }
}

/* --- kayıt: telefonda anında, hesaba arkadan --- */
let hzZaman = null;
function hzKaydet(L) {
  const kim = hzKim(); if (!kim || !hzSahip()) return;
  const d = { id: kim, l: L.slice(0, HZ_EN_COK), t: Date.now(), bekliyor: 1 };
  try { localStorage.setItem(HZ_LS, JSON.stringify(d)); } catch (e) {}
  clearTimeout(hzZaman); hzZaman = setTimeout(hzGonder, 700);
}
async function hzGonder() {
  const d = hzOku(), O = hzO(); if (!d || !d.bekliyor || !O || !O.token || d.id !== O.id) return;
  try {
    const r = await (await fetch(TK_API, { method: 'POST', redirect: 'follow', keepalive: true, body: JSON.stringify({ action: 'cepKisayolYaz', token: O.token, l: d.l, t: d.t }) })).json();
    if (r && r.success) { const s = hzOku(); if (s && s.t === d.t) { delete s.bekliyor; try { localStorage.setItem(HZ_LS, JSON.stringify(s)); } catch (e) {} } }
  } catch (e) {}
}
window.addEventListener('online', hzGonder);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') hzGonder(); });
/* hesaptaki düzen: oturum başına bir kez arkadan okunur; daha yeniyse ekran yerinde güncellenir */
async function hzSunucuOku() {
  const O = hzO(); if (!O || !O.token || HZ.yuklendi === O.token) return; HZ.yuklendi = O.token;
  const d = hzOku();
  if (d && d.id === O.id && d.bekliyor) { hzGonder(); return; }
  try {
    const r = await (await fetch(TK_API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action: 'cepKisayol', token: O.token }) })).json();
    const k = r && r.success && r.kisayol; if (!k || !Array.isArray(k.l)) return;
    const s = hzOku();
    if (s && s.id === O.id && (s.t || 0) >= (k.t || 0)) { if (s.t > (k.t || 0)) { s.bekliyor = 1; try { localStorage.setItem(HZ_LS, JSON.stringify(s)); } catch (e) {} hzGonder(); } return; }
    try { localStorage.setItem(HZ_LS, JSON.stringify({ id: O.id, l: k.l, t: k.t || 0 })); } catch (e) {}
    if (!HZ.surukle && !HZ.duzen) hzYenidenCiz();
  } catch (e) { HZ.yuklendi = ''; }
}
function hzDomListe() { return [...document.querySelectorAll('.hzizg .hztile[data-hz]')].map(b => b.dataset.hz); }

/* --- çıkarma: kalanlar FLIP ile yumuşakça kayar --- */
function hzFlip(degis) {
  const iz = document.querySelector('.hzizg'); if (!iz) return;
  const once = new Map([...iz.children].map(b => [b, b.getBoundingClientRect()]));
  degis(iz);
  [...iz.children].forEach(b => {
    const r0 = once.get(b); if (!r0) return; const r1 = b.getBoundingClientRect(), dx = r0.left - r1.left, dy = r0.top - r1.top; if (!dx && !dy) return;
    b.style.transition = 'none'; b.style.transform = `translate(${dx}px,${dy}px)`;
    requestAnimationFrame(() => { b.style.transition = ''; b.style.transform = ''; });
  });
}
function hzCikar(id) {
  const b = document.querySelector(`.hzizg .hztile[data-hz="${CSS.escape(id)}"]`); if (!b) return;
  b.classList.add('gidiyor');
  setTimeout(() => {
    hzFlip(() => b.remove());
    const L = hzDomListe(); hzKaydet(L);
    const e = document.querySelector('.hzekle'); if (e) e.disabled = L.length >= HZ_EN_COK;
  }, 140);
}

/* --- ekleme penceresi --- */
function hzSecAc() {
  const { K, gruplar } = hzKatalog(), L = hzDomListe();
  let m = document.getElementById('hzSec'); if (m) m.remove();
  m = document.createElement('div'); m.id = 'hzSec';
  m.innerHTML = `<div class="kart hzsec" role="dialog" aria-label="Kısayol ekle"><div class="hzbas"><h2>Kısayol ekle</h2><button type="button" class="hzduz" data-hzsecbit="1">Tamam</button></div>
    <p class="not hzsay">${L.length}/${HZ_EN_COK} kısayol</p><div class="hzsecic">${gruplar.map(g => `<h3>${esc(g.ad)}</h3><div class="hzsecl">${g.l.map(id => { const x = K[id], var_ = L.includes(id); return `<button type="button" class="hzsecs${var_ ? ' var' : ''}" data-hzsec="${id}" aria-pressed="${var_}"><span class="hzik ${x.v || ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${x.svg}</svg></span><b>${esc(x.uzun || x.ad)}</b><i aria-hidden="true"></i></button>`; }).join('')}</div>`).join('')}</div></div>`;
  document.body.appendChild(m);
  requestAnimationFrame(() => m.classList.add('acik'));
}
function hzSecTik(id) {
  const L = hzDomListe(), i = L.indexOf(id);
  if (i >= 0) L.splice(i, 1); else { if (L.length >= HZ_EN_COK) return; L.push(id); }
  hzKaydet(L); hzYenidenCiz();
  const y = document.querySelector(`.hzizg .hztile[data-hz="${CSS.escape(id)}"]`); if (y && i < 0) y.classList.add('yeni');
  const m = document.getElementById('hzSec'); if (!m) return;
  const b = m.querySelector(`[data-hzsec="${CSS.escape(id)}"]`); if (b) { b.classList.toggle('var', i < 0); b.setAttribute('aria-pressed', i < 0); }
  m.querySelector('.hzsay').textContent = `${hzDomListe().length}/${HZ_EN_COK} kısayol${hzDomListe().length >= HZ_EN_COK ? ' · liste dolu' : ''}`;
}

/* --- basılı tut + sürükle (dokunmatik ve fare aynı yol: Pointer Events) --- */
const P = { b: null, id: 0, x0: 0, y0: 0, lp: 0, lpOldu: false, surukle: false, slot: [], dizi: [], bas: 0, hedef: 0, dx: 0, dy: 0, raf: 0 };
const sayfaX = e => e.clientX + window.scrollX, sayfaY = e => e.clientY + window.scrollY;
function hzSurukleBasla() {
  const iz = P.b.parentNode, tl = [...iz.querySelectorAll('.hztile[data-hz]')];
  P.dizi = tl; P.bas = P.hedef = tl.indexOf(P.b);
  P.slot = tl.map(b => { const r = b.getBoundingClientRect(); return { x: r.left + window.scrollX + r.width / 2, y: r.top + window.scrollY + r.height / 2 }; });
  P.surukle = true; HZ.surukle = true;
  iz.classList.add('suruk'); P.b.classList.add('tutulan');
  if (P.tip === 'mouse') try { P.b.setPointerCapture(P.id); } catch (e) {}
}
/* Yer açma: tutulan düğme DOM'da hiç taşınmaz (iPhone parmağı bırakmasın), diğerleri onun önüne ya da arkasına geçer.
   Böylece ilk dördün büyüklüğü sürüklerken canlı değişir; yerler sıraya göre sabittir, titreme olmaz. */
function hzYerAc(n) {
  const b = P.b, iz = b.parentNode, son = iz.querySelector('.hzekle'), D = P.dizi.filter(x => x !== b);
  const once = new Map(D.map(x => [x, x.getBoundingClientRect()]));
  D.forEach((x, i) => iz.insertBefore(x, i < n ? b : son));
  D.forEach(x => { x.style.transition = 'none'; x.style.transform = ''; });
  D.forEach(x => {
    const o = once.get(x), y = x.getBoundingClientRect(), dx = o.left + o.width / 2 - y.left - y.width / 2, dy = o.top + o.height / 2 - y.top - y.height / 2;
    if (dx || dy) x.style.transform = `translate3d(${dx}px,${dy}px,0)`;
  });
  void iz.offsetWidth;
  D.forEach(x => { x.style.transition = ''; x.style.transform = ''; });
  P.hedef = n;
}
function hzCerceve() {
  P.raf = 0; if (!P.surukle) return;
  const s0 = P.slot[P.bas], cx = s0.x + P.dx, cy = s0.y + P.dy;
  let en = P.hedef, enD = Infinity;
  P.slot.forEach((s, i) => { const d = (s.x - cx) ** 2 + (s.y - cy) ** 2; if (d < enD) { enD = d; en = i; } });
  if (en !== P.hedef) { hzYerAc(en); if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) {} }
  const y = P.slot[P.hedef];
  P.b.style.transform = `translate3d(${cx - y.x}px,${cy - y.y}px,0) scale(1.08)`;
}
function hzBirak(iptal) {
  if (P.raf) { cancelAnimationFrame(P.raf); P.raf = 0; }
  const b = P.b, iz = b.parentNode;
  if (iptal && P.hedef !== P.bas) hzYerAc(P.bas);
  const degisti = P.hedef !== P.bas;
  P.surukle = false;
  b.classList.remove('tutulan'); b.classList.add('iniyor');
  b.style.transform = 'translate3d(0,0,0)';
  const bitir = () => {
    if (!b.classList.contains('iniyor')) return;
    iz.classList.add('dondur'); b.style.transform = '';
    b.classList.remove('iniyor'); void iz.offsetWidth; iz.classList.remove('dondur', 'suruk');
    if (degisti) hzKaydet(hzDomListe());
    hzSerbest();
  };
  b.addEventListener('transitionend', function te(ev) { if (ev.target !== b) return; b.removeEventListener('transitionend', te); bitir(); }); setTimeout(bitir, 230);
}
document.addEventListener('pointerdown', e => {
  const m = document.getElementById('hzSec');
  if (HZ.duzen && !e.target.closest('.hzkart') && !(m && m.contains(e.target))) { hzDuzen(false); return; }
  const b = e.target.closest('.hzizg .hztile[data-hz]'); if (!b || !hzSahip() || P.b || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.target.closest('[data-hzsil]')) return;
  Object.assign(P, { b, id: e.pointerId, tip: e.pointerType, x0: sayfaX(e), y0: sayfaY(e), dx: 0, dy: 0, lpOldu: false, surukle: false });
  HZ.surukle = true;   // parmak kalkana kadar ekran yeniden çizilmez (basılıyken veri gelirse kısayol kaybolmasın)
  clearTimeout(P.lp);
  if (!HZ.duzen) P.lp = setTimeout(() => {   // basılı tut: düzenleme kipi, parmak kalkmadan sürüklemeye geçer
    if (!P.b) return; P.lpOldu = true; HZ.yut = Date.now();
    hzDuzen(true); if (navigator.vibrate) try { navigator.vibrate(12); } catch (x) {}
    hzSurukleBasla(); P.b.style.transform = 'translate3d(0,0,0) scale(1.08)';
  }, 380);
});
document.addEventListener('pointermove', e => {
  if (!P.b || e.pointerId !== P.id) return;
  const dx = sayfaX(e) - P.x0, dy = sayfaY(e) - P.y0;
  if (!P.surukle) {
    if (dx * dx + dy * dy < 64) return;
    if (!HZ.duzen) { clearTimeout(P.lp); P.b = null; hzSerbest(); return; }   // basılı tutmadan kaydırdı: sayfa kaysın
    hzSurukleBasla();
  }
  P.dx = dx; P.dy = dy;
  if (!P.raf) P.raf = requestAnimationFrame(hzCerceve);
}, { passive: true });
function hzSerbest() { HZ.surukle = false; if (HZ.bekleyen && !HZ.duzen) { HZ.bekleyen = false; setTimeout(() => hzK().ciz(), 0); } }
const hzBitir = e => {
  if (!P.b || e.pointerId !== P.id) return;
  clearTimeout(P.lp);
  if (P.surukle) { HZ.yut = Date.now(); hzBirak(e.type === 'pointercancel' && !P.lpOldu); }
  else { if (P.lpOldu) HZ.yut = Date.now(); hzSerbest(); }
  P.b = null;
};
document.addEventListener('pointerup', hzBitir);
document.addEventListener('pointercancel', hzBitir);
/* sürüklerken sayfa kaymasın (iPhone ve Android: basılı tutup sürükleme dokunmatik kaydırmayı durdurur) */
document.addEventListener('touchmove', e => { if (P.surukle || P.lpOldu) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => { if (e.target.closest('.hzkart')) e.preventDefault(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && HZ.duzen) { hzDuzen(false); return; }
  const b = e.target.closest && e.target.closest('.hzkart.duzen .hztile[data-hz]'); if (!b || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();   // klavyeyle sıralama: oklar kısayolu taşır
  const geri = e.key === 'ArrowLeft' || e.key === 'ArrowUp', k = geri ? b.previousElementSibling : b.nextElementSibling;
  if (!k || !k.dataset.hz) return;
  hzFlip(iz => iz.insertBefore(b, geri ? k : k.nextSibling)); b.focus(); hzKaydet(hzDomListe());
});
/* tıklama: kabuk.js dinleyicisinden ÖNCE çalışır (bu dosya önce yüklenir) */
document.addEventListener('click', e => {
  /* logo → ana sayfa: ekrandaki formda kaydedilmemiş bilgi varsa önce sorulur */
  if (e.target.closest('[data-anasayfa]')) {
    const dolu = [...document.querySelectorAll('#uyg form input:not([type=hidden]):not([type=checkbox]):not([type=radio]),#uyg form textarea')].some(i => i.type === 'file' ? i.files && i.files.length : String(i.value || '').trim());
    if (dolu && !confirm('Kaydedilmemiş bilgi var. Ana sayfaya dönülsün mü?')) { e.stopImmediatePropagation(); e.preventDefault(); return; }
  }
  const m = document.getElementById('hzSec');
  if (m && (e.target === m || e.target.closest('[data-hzsecbit]'))) { m.remove(); e.stopImmediatePropagation(); return; }
  const s = e.target.closest('[data-hzsec]'); if (s) { e.stopImmediatePropagation(); hzSecTik(s.dataset.hzsec); return; }
  if (!e.target.closest('.hzkart')) return;
  if (e.target.closest('[data-hzduz]')) { e.stopImmediatePropagation(); hzDuzen(!HZ.duzen); return; }
  if (e.target.closest('[data-hzekle]')) { e.stopImmediatePropagation(); if (!HZ.duzen) hzDuzen(true); hzSecAc(); return; }
  const sil = e.target.closest('[data-hzsil]'); if (sil && HZ.duzen) { e.stopImmediatePropagation(); hzCikar(sil.dataset.hzsil); return; }
  const b = e.target.closest('.hztile[data-hz]'); if (!b) return;
  if (HZ.duzen || Date.now() - HZ.yut < 500) { e.stopImmediatePropagation(); return; }   // düzenlerken kısayol açılmaz
  if (b.dataset.hztur) S.tur = b.dataset.hztur;   // Kaydet türü: kabuk.js data-git="kaydet" ile açar
}, true);
