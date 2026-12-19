/* Doğuş Cep · Portföyüm (Ajanda özellikleri, Umut 13.12): portföy kartı, Matbu'dan otomatik aktarım, mal sahibine rapor.
   Portföy = Matbu'daki yetki sözleşmeleri + Danışman Takip'e yüklenen imzalı yetkiler; gösterimler = imzalı yer gösterme formları.
   Elle aktarım yok: Danışman Takip (cepPortfoy) her açılışta tablodan okur. */
const PF_API = 'https://script.google.com/macros/s/AKfycbylNnt48KJxD-HBqoopEfYZjv4A06hKo3RjUclILLh9g8bDIno73dDti_PUFECC4F0utg/exec';
const PV = 'cep_portfoy_v1';
const PF = { liste: null, diger: [], ofis: [], seg: 'benim', yukleniyor: false, hata: '', acik: null, acikOfis: null, gun: 7, t: 0 };
const PF_DURUM = ['Yayında', 'Opsiyonlu'];
/* Portföy kapatma (Umut 15.12): kapanış sebebi seçilir; kapanan portföy listenin altına, ofis listesinden çıkar. */
const PF_KAPAT = [['Satıldı', '🏷️'], ['Kiralandı', '🔑'], ['Kapora alındı', '💰'], ['Mal sahibi vazgeçti', '✋'], ['Mal sahibi kendisi sattı', '🏠'], ['Başka emlakçı sattı', '🏢'], ['Yetki süresi doldu', '⏳'], ['Diğer', '•']];
const pfKapali = p => !PF_DURUM.includes(p.durum);
/* İmzalı yetki (Umut 19.12): imzalı PDF'i yüklenmemiş (Techsign ya da Kaydet'ten) Matbu taslağı portföy sayılmaz;
   "Yetki bekleyenler" bölümünde ayrı durur, sayılara ve uyarılara girmez. PDF yüklenince kendiliğinden portföy olur. */
const pfImzali = p => !!p.pdf;
/* Otomatik durum (Umut 15.12): kapanış formu / tanınan kapora adresi bu portföye net uyarsa sunucu durumu kendisi değiştirir (p.otoDurum).
   Adres benzer ama kesin değilse yalnız soru (p.otoOneri): danışman onaylarsa o durum yazılır, "Hayır" Yayında olarak kalır. */
const pfOtoSoru = p => { const o = p.otoOneri; if (!o || pfKapali(p)) return '';
  return `<div class="pfotosoru"><b>${o.k === 'kapanis' ? 'Bu portföy kapandı mı?' : 'Bu kapora bu portföy için mi?'}</b><span>${o.k === 'kapanis' ? 'Kapanış formunda benzer adres var' : 'Bankaya kapora düştü'}${o.musteri ? ` (${esc(o.musteri)})` : ''}: “${esc(o.adres)}” · ${esc(pfGun(o.tarih))}</span><div class="ikili-b"><button class="ana" type="button" data-pfdurum="${esc(o.durum)}">Evet, ${esc(o.durum.toLocaleLowerCase('tr'))}</button><button class="ana ikincil" type="button" data-pfdurum="Yayında">Hayır, başka ev</button></div></div>`; };

async function pfApi(action, veri) {
  const r = await fetch(PF_API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action, token: CO().token, ...(veri || {}) }) });
  return r.json();
}
function pfOnbellek() {
  try { const c = JSON.parse(localStorage.getItem(PV)); if (c && CO() && c.id === CO().id && Date.now() - c.t < 3 * 864e5) { PF.liste = c.v; PF.diger = c.d || []; PF.ofis = c.o || []; PF.vitrin = c.w || []; PF.t = c.t; } } catch (e) {}
}
function pfSakla() { try { localStorage.setItem(PV, JSON.stringify({ id: CO().id, t: PF.t, v: PF.liste, d: PF.diger, o: PF.ofis, w: PF.vitrin })); } catch (e) {} }
async function pfYukle(zorla) {
  if (!CO() || CO().isAdmin || PF.yukleniyor) return;
  if (!zorla && PF.liste && Date.now() - PF.t < 60000) return;
  if (!zorla && PF.hataT && Date.now() - PF.hataT < 30000) return;   // sunucu/internet hatasında 30 sn bekle: ekran yeniden çiz-yükle döngüsüne girmesin
  PF.yukleniyor = true; PF.hataT = 0;
  try {
    const r = await pfApi('cepPortfoy');
    if (r && r.success) { PF.liste = r.portfoyler || []; PF.diger = r.digerGosterim || []; PF.ofis = r.ofis || []; PF.vitrin = r.vitrin || []; PF.t = Date.now(); PF.hata = ''; pfSakla(); }
    else PF.hata = (r && r.error) || 'Portföyler alınamadı.';
  } catch (e) { PF.hata = 'Portföyler alınamadı. İnternet bağlantını kontrol et.'; }
  PF.yukleniyor = false; if (PF.hata) PF.hataT = Date.now();
  if (S.sekme === 'portfoy' || S.sekme === 'bugun' || (S.sekme === 'kisi' && K.acik)) ciz();
}

const pfKalan = p => p.bitis ? -gunFark(p.bitis) : null;
/* Adres görünümü tek biçim (Umut 15.12): Matbu'da serbest yazılan "ÇEŞME SOK 14ETAP A BLOK DAİRE 93" → "Çeşme Sk. 14. Etap A Blok D.93" */
const PF_KISA = { MAH: 'Mah.', MAHALLESİ: 'Mah.', CAD: 'Cad.', CADDESİ: 'Cad.', CD: 'Cad.', SOK: 'Sk.', SOKAĞI: 'Sk.', SK: 'Sk.', APT: 'Apt.', NO: 'No:', MANDRA: 'Mandıra' };
function pfAdres(a) {
  let s = String(a || '').replace(/\s+/g, ' ').trim(); if (!s) return '';
  s = s.replace(/(\d+)\s*\.?\s*ETAP/gi, '$1. Etap').replace(/\bDA[İI]RE\s*[:.]?\s*(\d+)/gi, 'D.$1').replace(/\bD\s*[:.]\s*(\d+)/g, 'D.$1')
    .replace(/\bKAT\s*[:.]?\s*(\d+)/gi, 'Kat $1').replace(/\b([A-ZÇĞİÖŞÜ]\d?)\s*BLO[KG]\b/gi, (m, b) => b.toLocaleUpperCase('tr') + ' Blok');
  if (s === s.toLocaleUpperCase('tr') || /[A-ZÇĞİÖŞÜ]{4,}/.test(s)) s = s.split(' ').map(w => { const k = w.replace(/[.,:]+$/, '').toLocaleUpperCase('tr'); if (PF_KISA[k]) return PF_KISA[k]; if (/^[A-ZÇĞİÖŞÜ]\d?$/.test(w) || /\d/.test(w) || w === 'Blok' || w === 'Etap') return w; return w.charAt(0).toLocaleUpperCase('tr') + w.slice(1).toLocaleLowerCase('tr'); }).join(' ');
  return s.replace(/\s+([,.])/g, '$1').replace(/\s+/g, ' ').trim();
}
const pfKisaAdres = a => { const s = pfAdres(a); return s.length > 58 ? s.slice(0, 56) + '…' : s; };
const pfGun = ymd => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd || ''); return m ? `${+m[3]} ${['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'][+m[2] - 1]}` : ''; };
function pfYetkiRozet(p) {
  const k = pfKalan(p); if (k === null) return '';
  if (k < 0) return `<em class="pfroz bitti">Yetki ${-k} gün önce bitti</em>`;
  return `<em class="pfroz ${k <= 14 ? 'acil' : k <= 30 ? 'yakin' : ''}">Yetki: ${k} gün kaldı</em>`;
}
function pfHafta(p) { return (p.gosterim || []).filter(g => gunFark(g.tarih) <= 7).length; }

/* Bugün ekranındaki özet kartı: yayındaki portföyler, bu haftaki gösterim, yetkisi yaklaşanlar */
function bugunPortfoyKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  if (!PF.liste) { pfYukle(); return ''; }
  if (!PF.liste.length) return '';
  const imz = PF.liste.filter(pfImzali); if (!imz.length) return '';
  const yay = imz.filter(p => p.durum === 'Yayında' || p.durum === 'Opsiyonlu');
  const gos = yay.reduce((s, p) => s + pfHafta(p), 0);
  const yak = yay.filter(p => { const k = pfKalan(p); return k !== null && k <= 30; }).sort((a, b) => pfKalan(a) - pfKalan(b)).slice(0, 2);
  return `<section class="kart"><div class="sb"><h2>Portföyüm</h2><button class="link" data-git="portfoy">Tümü (${imz.length})</button></div>
    <div class="pfozet"><div><b class="num">${yay.length}</b><small>yayında</small></div><div><b class="num">${gos}</b><small>gösterim, 7 gün</small></div><div><b class="num">${yay.filter(p => { const k = pfKalan(p); return k !== null && k <= 30; }).length}</b><small>yetkisi yaklaşan</small></div></div>
    ${yak.map(p => pfSatir(p, 1)).join('')}
  </section>`;
}
/* İlan kartı (Umut 15.12): ilan linki girilen portföy, ilanın ana fotoğrafı ve özellikleriyle katalog kartı gibi görünür.
   Foto ilandan gelir (og:image); site vermezse danışmanın yüklediği kapak fotoğrafı kullanılır. */
const vtResimBuyuk = id => `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w900`;
const pfResim = p => (p.ilanKart && p.ilanKart.foto) || ((p.foto || [])[0] ? vtResimBuyuk(p.foto[0]) : '');
const pfOzellik = p => { const k = p.ilanKart || {}; return [k.oda, k.m2 && k.m2 + ' m²', k.kat && k.kat + '. kat'].filter(Boolean); };
const PF_KART_ISTEK = new Set();
function pfKartTamamla() {
  if (S.goz || !PF.liste) return;
  const x = PF.liste.find(p => p.ilan && !p.ilanKart && !PF_KART_ISTEK.has(p.anahtar)); if (!x) return;
  PF_KART_ISTEK.add(x.anahtar);
  pfApi('cepIlanKart', { anahtar: x.anahtar, url: x.ilan }).then(r => { if (r && r.success && r.ilanKart) { x.ilanKart = r.ilanKart; pfSakla(); if (S.sekme === 'portfoy') ciz(); } pfKartTamamla(); }).catch(() => {});
}
function pfKatalog(p, ofis) {
  const n = (p.gosterim || []).length, img = pfResim(p), k = p.ilanKart || {}, fiyat = TLF(k.fiyat || p.bedel), oz = pfOzellik(p);
  return `<button class="pfkatalog" ${ofis ? `data-pfofis="${esc(p.dId + '|' + p.anahtar)}"` : `data-pf="${esc(p.anahtar)}"`}><span class="pfkres ${img ? '' : 'yok'}">${img ? `<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('yok');this.remove()">` : ''}<span class="pfkbos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg><small>${ofis ? 'Fotoğraf yok' : p.ilan ? 'İlan fotoğrafı bekleniyor · kapak fotoğrafı ekle' : 'İlan linki ya da fotoğraf ekle'}</small></span><span class="pfktur ${p.tur === 'Kiralık' ? 'kir' : ''}">${esc(p.tur || 'Portföy')}</span>${fiyat ? `<b class="pfkfiyat">${esc(fiyat)}</b>` : ''}${p.durum !== 'Yayında' ? `<em class="pfkdur">${esc(p.durum)}</em>` : p.otoOneri && !ofis ? '<em class="pfkdur soru">Onay bekliyor</em>' : ''}</span>
    <span class="pfkgov"><b>${esc(k.baslik || pfKisaAdres(p.adres))}</b>${oz.length ? `<span class="pfkoz">${oz.map(o => `<i>${esc(o)}</i>`).join('')}</span>` : ''}<small>📍 ${p.adresYok ? 'Adres girilmemiş (Matbu yetkisinde adres boş)' : esc(pfKisaAdres(p.adres))}</small><span class="pfalt">${ofis ? `<em class="pfroz">👤 ${esc(p.danisman)}</em>` : `${pfYetkiRozet(p)}<em class="pfroz gos">${n} gösterim</em>`}${k.site ? `<em class="pfroz">${esc(k.site.replace(/\.com(\.tr)?$/, ''))}</em>` : ''}</span></span></button>`;
}
function pfSatir(p, duz) {
  const n = (p.gosterim || []).length;
  if (!duz) return pfKatalog(p);   // Umut 15.12 "katalog nerde": fotoğrafsız portföy de katalog kartı
  return `<button class="pfsatir" data-pf="${esc(p.anahtar)}"><span class="pfik ${p.tur === 'Kiralık' ? 'kir' : ''}">${p.tur === 'Kiralık' ? 'K' : 'S'}</span><span class="f"><b>${esc(pfKisaAdres(p.adres))}</b><small>${esc([p.tur, p.bedel && TLF(p.bedel), p.malSahibi].filter(Boolean).join(' · '))}</small><span class="pfalt">${pfYetkiRozet(p)}<em class="pfroz gos">${n} gösterim</em>${p.durum !== 'Yayında' ? `<em class="pfroz dur">${esc(p.durum)}</em>` : ''}</span></span></button>`;
}

function vPortfoy(k) {
  if (S.goz) return `<header class="ust"><div><div class="alt">Mal sahibi bilgisi gizli</div><h1>Portföyüm</h1></div></header><section class="kart"><p class="not">Danışman gözüyle bakarken portföy ve mal sahibi bilgileri gösterilmez.</p></section>`;
  if (PF.acik) { const p = (PF.liste || []).find(x => x.anahtar === PF.acik); if (p) return vPortfoyDetay(p); PF.acik = null; }
  if (PF.acikOfis) { const p = (PF.ofis || []).find(x => x.dId + '|' + x.anahtar === PF.acikOfis); if (p) return vOfisDetay(p); PF.acikOfis = null; }
  if (!PF.liste) pfYukle();
  const L = PF.liste || [], I = L.filter(pfImzali), B = L.filter(p => !pfImzali(p));
  const seg = `<div class="kseg" role="tablist"><button role="tab" data-pfseg="benim" aria-selected="${PF.seg === 'benim'}">Benim${L.filter(pfImzali).length ? ` <span>${L.filter(pfImzali).length}</span>` : ''}</button><button role="tab" data-pfseg="ofis" aria-selected="${PF.seg === 'ofis'}">Ofis${PF.ofis.length ? ` <span>${PF.ofis.length}</span>` : ''}</button></div>`;
  if (PF.seg === 'ofis') return `<header class="ust"><div><div class="alt">Müşterine ofisin bütün portföyleri</div><h1>Portföyler</h1></div></header>${seg}
  <section class="kart kliste">${!PF.liste ? '<div class="iskelet"><i></i><i></i><i class="h"></i></div>' : PF.ofis.length ? `<div class="pfkizgara">${PF.ofis.map(p => pfKatalog(p, 1)).join('')}</div>` : '<p class="not">Diğer danışmanların yayında portföyü yok.</p>'}</section>
  <p class="not pfbilgi">Diğer danışmanların süresi dolmamış yetkileri. Mal sahibi bilgisi gösterilmez; müşterin ilgilenirse sorumlu danışmanla konuş.</p>`;
  return `<header class="ust"><div><div class="alt">Yetkilerin ve gösterimlerin</div><h1>Portföyüm</h1></div></header>${seg}
  <section class="kart kliste">
    ${PF.hata && !PF.liste ? `<p class="mesaj hata">${esc(PF.hata)}</p><button class="ana" data-pfyenile="1">Tekrar dene</button>` : !PF.liste ? '<div class="iskelet"><i></i><i></i><i class="h"></i></div>' : L.length ? (setTimeout(pfKartTamamla, 0), `${I.some(p => !pfKapali(p)) ? `<div class="pfkizgara">${I.filter(p => !pfKapali(p)).map(p => pfSatir(p)).join('')}</div>` : '<p class="not">İmzalı yetkisi yüklenmiş portföyün yok.</p>'}${B.length ? `<div class="pfbekleyen"><div class="sb"><h3>Yetki bekleyenler <span>${B.length}</span></h3></div><p class="not">Matbu'da hazırlanan ama imzalı yetkisi yüklenmeyen sözleşmeler. Portföy sayılmaz; imzalı PDF'i Kaydet › Yetki'den yükleyince portföyüne geçer.</p>${B.map(p => pfSatir(p, 1)).join('')}</div>` : ''}${I.some(pfKapali) ? `<details class="pfkapananlar"><summary>Kapanan portföyler (${I.filter(pfKapali).length})</summary>${I.filter(pfKapali).map(p => pfSatir(p, 1)).join('')}</details>` : ''}`) : '<p class="not">Henüz portföyün yok. Matbu Evraklar\'da yetki sözleşmesi hazırladığında ya da imzalı yetkiyi Kaydet\'ten yüklediğinde burada kendiliğinden çıkar.</p>'}
  </section>
  <p class="not pfbilgi">Liste kendiliğinden dolar: imzalı yetkilerin (Techsign ya da Kaydet › Yetki) portföy olur; Matbu'da hazırlanıp imzalısı yüklenmeyenler Yetki bekleyenler'de durur. İmzalı yer gösterme formların gösterim olur.</p>
  ${PF.diger && PF.diger.length ? `<section class="kart"><h2>Başka portföylerde yaptığın gösterimler</h2><p class="not">Yer gösterme formu imzalattığın ama senin portföy listende olmayan evler: ofisin ya da başka bir danışmanın portföyü. Puanın yine sayılır.</p>${PF.diger.slice(0, 10).map(g => `<div class="pfgos"><div class="sb"><b>${esc(g.musteri || 'Müşteri')}</b><small>${pfGun(g.tarih)}</small></div><p class="not">${esc(pfKisaAdres(g.adres))}${g.fiyat ? ' · ' + esc(TLF(g.fiyat)) : ''}</p></div>`).join('')}</section>` : ''}`;
}

function pfRaporMetni(p, gun) {
  const son = (p.gosterim || []).filter(g => gunFark(g.tarih) <= gun);
  const t = [`Sayın ${String(p.malSahibi || '').trim() || 'mülk sahibimiz'},`, '', `${pfKisaAdres(p.adres)} için son ${gun} günün özeti:`, ''];
  if (!son.length) { t.push('• Bu dönemde yer gösterimi olmadı.'); t.push('• Portföyünüz ilanlarda aktif olarak yayında.'); }
  else {
    t.push(`• ${son.length} yer gösterimi yapıldı.`);
    const geri = son.filter(g => g.geri || (g.mgb && g.mgb.cevap));
    if (geri.length) { t.push(''); t.push('Gelen geri bildirimler:'); geri.forEach(g => { if (g.geri) t.push('– ' + g.geri); if (g.mgb && g.mgb.cevap) t.push('– Ziyaretçi değerlendirmesi: ' + g.mgb.cevap); }); }
  }
  t.push(''); t.push(`Bugüne kadar toplam ${(p.gosterim || []).length} gösterim yapıldı.`);
  const k = pfKalan(p); if (k !== null && k >= 0 && k <= 30) t.push(`Yetki sözleşmemizin bitimine ${k} gün kaldı.`);
  if (p.ilan) { t.push(''); t.push('İlan: ' + p.ilan); }
  t.push(''); t.push('Sorularınız için her zaman ulaşabilirsiniz.'); t.push(KISI[CO().id] || CO().name || ''); t.push('RE/MAX Doğuş');
  return t.join('\n');
}

function vPortfoyDetay(p) {
  const k = pfKalan(p), kisiTel = new Set((K.liste || []).map(m => String(m.tel || '').replace(/\D/g, '').slice(-10)));
  const bilgi = [['Tür', p.tur], ['Bedel', p.bedel && TLF(p.bedel)], ['Yetki', p.imza && `${pfGun(p.imza)} → ${pfGun(p.bitis)}`], ['Kalan', k === null ? '' : k < 0 ? 'bitti' : k + ' gün'], ['Mal sahibi', p.malSahibi], ['Telefon', p.tel]].filter(x => x[1]);
  const G = p.gosterim || [];
  return `<div class="kgeri"><button class="link" data-pfkapat="1">‹ Portföyüm</button></div>
  ${pfResim(p) ? `<div class="pfhero"><img src="${esc(pfResim(p))}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"><span class="pfktur ${p.tur === 'Kiralık' ? 'kir' : ''}">${esc(p.tur || 'Portföy')}</span>${TLF((p.ilanKart || {}).fiyat || p.bedel) ? `<b class="pfkfiyat">${esc(TLF((p.ilanKart || {}).fiyat || p.bedel))}</b>` : ''}</div>` : ''}
  <section class="kart kdetay">${p.ilanKart && p.ilanKart.baslik ? `<h3 class="pfkbaslik">${esc(p.ilanKart.baslik)}</h3>` : ''}${pfOzellik(p).length ? `<div class="pfkoz">${pfOzellik(p).map(o => `<i>${esc(o)}</i>`).join('')}</div>` : ''}<div class="kbas"><span class="pfik buyuk ${p.tur === 'Kiralık' ? 'kir' : ''}">${p.tur === 'Kiralık' ? 'K' : 'S'}</span><div><h2 class="pfbaslik">${esc(pfAdres(p.adres))}</h2><small>${pfYetkiRozet(p) || 'Yetki tarihi yok'}</small></div></div>
    ${p.tel ? `<div class="ikili-b"><a class="ana" href="${telAra(p.tel)}">Mal sahibini ara</a><a class="ana ikincil" href="${telWa(p.tel)}" target="_blank" rel="noopener">WhatsApp</a></div>` : ''}
    <button class="hmbtn" type="button" data-hmac="pf">💬 Mal sahibine hazır mesaj</button>
    <dl class="kbilgi">${bilgi.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
    ${pfOtoSoru(p)}${pfKapali(p) ? `<div class="pfkapali"><b>🔒 Portföy kapandı</b><span>${esc(p.durum)}${p.durumT ? ' · ' + pfGun(p.durumT) : ''}${p.otoDurum ? ` · otomatik: ${p.otoK === 'kapanis' ? 'kapanış formu' : 'kapora bankaya düştü'}` : ''}</span><button class="link" type="button" data-pfdurum="Yayında">Yeniden aç</button></div>`
      : PF.kapatSor ? `<div class="pfkapatsor"><b>Portföy neden kapanıyor?</b><div class="pfkapizgara">${PF_KAPAT.map(([d, i]) => `<button type="button" data-pfdurum="${esc(d)}"><span>${i}</span>${esc(d)}</button>`).join('')}</div><button class="link" type="button" data-pfkapavaz="1">Vazgeç</button></div>`
      : `<div class="pfdurumsatir"><div class="ksicak" id="pfDurum">${PF_DURUM.map(d => `<button data-pfdurum="${esc(d)}" aria-pressed="${p.durum === d}">${d}</button>`).join('')}</div><button class="pfkapabtn" type="button" data-pfkapa="1">Portföyü kapat</button></div>`}
    <div class="pfbag">${p.pdf ? `<a href="${esc(p.pdf)}" target="_blank" rel="noopener">📄 İmzalı yetki</a>` : '<span class="not">İmzalı yetki yüklenmemiş</span>'}${p.taslak ? `<a href="${esc(p.taslak)}" target="_blank" rel="noopener">📝 Matbu sözleşme</a>` : ''}</div>
    <form id="pfIlanForm" class="pfilan"><input id="pfIlan" type="url" inputmode="url" placeholder="İlan linki (sahibinden, emlakjet…)" value="${esc(p.ilan || '')}"><button class="kyeni" type="submit">Kaydet</button></form>
    ${p.ilan ? `<a class="link pflink" href="${esc(p.ilan)}" target="_blank" rel="noopener">İlanı aç ›</a>` : ''}
  </section>
  ${typeof pfVitrinKart === 'function' ? pfVitrinKart(p) : ''}
  <section class="kart form"><h2>Mal sahibine rapor</h2>
    <div class="kcip" id="pfGun">${[7, 14, 30].map(g => `<button type="button" data-pfgun="${g}" aria-pressed="${PF.gun === g}">Son ${g} gün</button>`).join('')}</div>
    <textarea id="pfRapor" rows="10">${esc(pfRaporMetni(p, PF.gun))}</textarea>
    <div class="ikili-b">${p.tel ? `<button class="ana ikincil" type="button" data-pfwa="1">WhatsApp ile gönder</button>` : ''}<button class="ana" type="button" data-pfkopya="1"${p.tel ? '' : ' style="grid-column:1/-1"'}>Kopyala</button></div>
    <p id="pfMesaj" class="mesaj" role="status"></p>
  </section>
  <section class="kart"><h2>Gösterimler <span class="pfsay">${G.length}</span></h2>
    ${G.length ? G.map((g, i) => `<div class="pfgos"><div class="sb"><b>${esc(g.musteri || 'Müşteri')}</b><small>${pfGun(g.tarih)}${g.fiyat ? ' · ' + esc(TLF(g.fiyat)) : ''}</small></div>
      <div class="pfgeri"><input id="pfG${i}" data-ses placeholder="Geri bildirim: ne dedi?" value="${esc(g.geri || '')}"><button class="kyeni" data-pfgeri="${i}">Kaydet</button></div>
      ${typeof gbSatir === 'function' ? gbSatir(g, i) : ''}
      ${g.tel ? `<div class="pfgb"><a class="kucukbtn" href="${telAra(g.tel)}">Ara</a><a class="kucukbtn" href="${telWa(g.tel)}" target="_blank" rel="noopener">WhatsApp</a>${!kisiTel.has(String(g.tel).replace(/\D/g, '').slice(-10)) ? `<button class="kucukbtn" data-pfkisi="${i}">+ Kişilere ekle</button>` : '<span class="pfvar">✓ Kişilerde</span>'}</div>` : ''}
    </div>`).join('') : '<p class="not">Henüz gösterim yok. Bu eve imzalı yer gösterme formu doldurduğunda burada çıkar.</p>'}
  </section>
  ${pfUygunAlicilar(p)}`;
}

/* olaylar */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  const p = () => (PF.liste || []).find(x => x.anahtar === PF.acik);
  const msj = (t, iyi) => { const m = $('#pfMesaj'); if (m) { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  if (d.pf) { PF.kapatSor = false; PF.acik = d.pf; PF.acikOfis = null; S.sekme = 'portfoy'; if (!K.liste && typeof kisiYukle === 'function') kisiYukle(); ciz(); window.scrollTo(0, 0); }
  else if (d.pfkapat) { PF.acik = null; PF.acikOfis = null; ciz(); window.scrollTo(0, 0); }
  else if (d.pfyenile) { PF.hata = ''; PF.liste = null; pfYukle(true); ciz(); }
  else if (d.pfgun) { PF.gun = +d.pfgun; const x = p(); if (x) { $('#pfRapor').value = pfRaporMetni(x, PF.gun); b.parentNode.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === b ? 'true' : 'false')); } }
  else if (d.pfkopya) { const t = $('#pfRapor').value; { const x = p(); if (x) pfApi('cepPortfoyYaz', { anahtar: x.anahtar, tur: 'rapor', deger: 'kopya ' + PF.gun }).catch(() => {}); } try { await navigator.clipboard.writeText(t); msj('Kopyalandı, WhatsApp\'a yapıştırabilirsin.', true); } catch (x) { $('#pfRapor').select(); msj('Metni seçtim, uzun basıp kopyala.'); } }
  else if (d.pfwa) { const x = p(); if (x) pfApi('cepPortfoyYaz', { anahtar: x.anahtar, tur: 'rapor', deger: 'wa ' + PF.gun }).catch(() => {}); if (x) window.open(telWa(x.tel) + '?text=' + encodeURIComponent($('#pfRapor').value), '_blank', 'noopener'); }
  else if (d.pfkapa) { PF.kapatSor = true; ciz(); }
  else if (d.pfkapavaz) { PF.kapatSor = false; ciz(); }
  else if (d.pfdurum !== undefined) {
    const x = p(); if (!x || S.goz) return; x.durum = d.pfdurum; x.durumT = bugunYmd(); x.otoOneri = null; x.otoDurum = ""; PF.kapatSor = false; pfSakla(); ciz();
    pfApi('cepPortfoyYaz', { anahtar: x.anahtar, tur: 'durum', deger: d.pfdurum }).catch(() => {});
  }
  else if (d.pfgeri !== undefined) {
    e.preventDefault(); const x = p(); if (!x) return; const g = x.gosterim[+d.pfgeri], inp = $('#pfG' + d.pfgeri); if (!g || !inp) return;
    b.disabled = true; b.textContent = '…';
    try { const r = await pfApi('cepPortfoyYaz', { anahtar: g.kid, tur: 'geri', deger: inp.value.trim() }); if (!r.success) throw 0; g.geri = inp.value.trim(); pfSakla(); b.textContent = '✓'; const t = $('#pfRapor'); if (t) t.value = pfRaporMetni(x, PF.gun); }
    catch (z) { b.textContent = 'Tekrar'; } b.disabled = false;
  }
  else if (d.pfkisi !== undefined) {
    const x = p(); if (!x || S.goz) return; const g = x.gosterim[+d.pfkisi]; if (!g) return;
    b.disabled = true; b.textContent = 'Ekleniyor…';
    try {
      const r = await mtApi('yeni', { tip: x.tur === 'Kiralık' ? 'Kiracı adayı' : 'Alıcı adayı', ad: g.musteri, tel: g.tel, bolge: '', notlar: `Yer gösterme ${pfGun(g.tarih)}: ${pfKisaAdres(x.adres)}${g.geri ? ' · ' + g.geri : ''}` });
      if (!r.ok) throw new Error(r.hata || ''); await kisiYukle(true); ciz();
    } catch (z) { b.disabled = false; b.textContent = 'Eklenemedi, tekrar'; }
  }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'pfIlanForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const x = (PF.liste || []).find(y => y.anahtar === PF.acik); if (!x || S.goz) return;
  const v = $('#pfIlan').value.trim(), btn = e.target.querySelector('button');
  btn.disabled = true; btn.textContent = '…';
  try { const r = await pfApi('cepPortfoyYaz', { anahtar: x.anahtar, tur: 'ilan', deger: v }); if (!r.success) throw 0; x.ilan = v; x.ilanKart = r.ilanKart || null; pfSakla(); ciz(); }
  catch (z) { btn.disabled = false; btn.textContent = 'Tekrar'; }
}, true);

/* ---- Ofis portföyleri + müşteri / portföy eşleştirme (Umut 13.12 "eksikler") ---- */
function pfOfisSatir(p) {
  return `<button class="pfsatir" data-pfofis="${esc(p.dId + '|' + p.anahtar)}"><span class="pfik ${p.tur === 'Kiralık' ? 'kir' : ''}">${p.tur === 'Kiralık' ? 'K' : 'S'}</span><span class="f"><b>${esc(pfKisaAdres(p.adres))}</b><small>${esc([p.tur, p.bedel && TLF(p.bedel)].filter(Boolean).join(' · '))}</small><span class="pfalt"><em class="pfroz">👤 ${esc(p.danisman)}</em>${p.ilan ? '<em class="pfroz gos">İlan var</em>' : ''}</span></span></button>`;
}
function pfFiyat(v) {
  let t = String(v || '').toLocaleLowerCase('tr').replace(/\s+/g, ''); if (!t) return 0;
  const carp = /milyon|m$|mn$/.test(t) ? 1e6 : /bin|k$/.test(t) ? 1e3 : 1;
  t = t.replace(/[^\d.,]/g, '');
  if (carp > 1) t = t.replace(',', '.'); else t = t.replace(/[.,]/g, '');
  const n = parseFloat(t) * carp; return isFinite(n) ? n : 0;
}
function pfUyumlu(m, p) {
  const tip = String(m.tip || '');
  if (/Mülk sahibi/.test(tip) || m.durum === 'Tamamlandı') return null;
  if (p.tur && /Alıcı/.test(tip) && p.tur !== 'Satılık') return null;
  if (p.tur && /Kiracı/.test(tip) && p.tur !== 'Kiralık') return null;
  let mn = pfFiyat(m.butceMin), mx = pfFiyat(m.butceMax); if (mn && !mx) { mx = mn; mn = 0; }
  const f = pfFiyat(p.bedel), B = String(m.bolge || '').toLocaleLowerCase('tr').split(/[,/;]| ve /).map(x => x.trim()).filter(x => x.length > 2);
  if (!mx && !B.length) return null;
  if (mx && f && (f > mx * 1.15 || (mn && f < mn * 0.85))) return null;
  const a = String(p.adres || '').toLocaleLowerCase('tr'), bolge = B.some(b => a.includes(b));
  if (B.length && !bolge && !mx) return null;
  return { puan: (bolge ? 2 : 0) + (mx && f ? 1 : 0), bolge, butce: !!(mx && f) };
}
const pfNeden = u => [u.bolge && 'bölgesi tutuyor', u.butce && 'bütçesine uygun'].filter(Boolean).join(', ');
function pfUygunAlicilar(p) {
  if (!K.liste) { if (typeof kisiYukle === 'function') kisiYukle(); return ''; }
  const L = K.liste.map(m => ({ m, u: pfUyumlu(m, p) })).filter(x => x.u).sort((a, b) => b.u.puan - a.u.puan).slice(0, 6);
  return `<section class="kart"><h2>Uygun alıcıların <span class="pfsay">${L.length}</span></h2>${L.length ? L.map(({ m, u }) => kisiSatir(m, esc(pfNeden(u) || String(m.tip || '')))).join('') : '<p class="not">Kişiler\'de bütçesi ya da bölgesi bu eve uyan müşterin yok. Müşterilerine bütçe ve bölge yazarsan burada eşleşir.</p>'}</section>`;
}
function pfUygunKart(m) {
  if (S.goz || /Mülk sahibi/.test(String(m.tip || ''))) return '';
  if (!PF.liste) { pfYukle(); return ''; }
  const hepsi = [...(PF.liste || []).filter(p => pfImzali(p) && (p.durum === 'Yayında' || p.durum === 'Opsiyonlu')).map(p => ({ p, ben: true })), ...(PF.ofis || []).map(p => ({ p, ben: false }))];
  const L = hepsi.map(x => ({ ...x, u: pfUyumlu(m, x.p) })).filter(x => x.u).sort((a, b) => b.u.puan - a.u.puan || (b.ben ? 1 : 0) - (a.ben ? 1 : 0)).slice(0, 6);
  if (!m.butceMin && !m.butceMax && !m.bolge) return `<section class="kart"><h2>Uygun portföyler</h2><p class="not">Bu müşterinin bütçesi ya da bölgesi yazılı değil. Not düşerken ya da Müşteri Takip'te eklersen ofis portföyleriyle eşleşir.</p></section>`;
  return `<section class="kart"><h2>Uygun portföyler <span class="pfsay">${L.length}</span></h2>${L.length ? L.map(({ p, ben, u }) => `<button class="pfsatir" ${ben ? `data-pf="${esc(p.anahtar)}"` : `data-pfofis="${esc(p.dId + '|' + p.anahtar)}"`}><span class="pfik ${p.tur === 'Kiralık' ? 'kir' : ''}">${p.tur === 'Kiralık' ? 'K' : 'S'}</span><span class="f"><b>${esc(pfKisaAdres(p.adres))}</b><small>${esc([p.bedel && TLF(p.bedel), ben ? 'senin portföyün' : p.danisman].filter(Boolean).join(' · '))}</small><span class="pfalt"><em class="pfroz gos">${esc(pfNeden(u))}</em></span></span></button>`).join('') : '<p class="not">Şu an bu müşteriye uyan portföy yok.</p>'}</section>`;
}
function vOfisDetay(p) {
  const k = pfKalan(p);
  const bilgi = [['Tür', p.tur], ['Bedel', p.bedel && TLF(p.bedel)], ['Sorumlu danışman', p.danisman], ['Yetki bitişi', p.bitis && pfGun(p.bitis) + (k !== null ? ` (${k} gün)` : '')]].filter(x => x[1]);
  return `<div class="kgeri"><button class="link" data-pfkapat="1">‹ Portföyler</button></div>
  <section class="kart kdetay">${pfResim(p) ? `<div class="pfhero"><img src="${esc(pfResim(p))}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"><span class="pfktur ${p.tur === 'Kiralık' ? 'kir' : ''}">${esc(p.tur || 'Portföy')}</span>${TLF((p.ilanKart || {}).fiyat || p.bedel) ? `<b class="pfkfiyat">${esc(TLF((p.ilanKart || {}).fiyat || p.bedel))}</b>` : ''}</div>` : ''}<div class="kbas"><span class="pfik buyuk ${p.tur === 'Kiralık' ? 'kir' : ''}">${p.tur === 'Kiralık' ? 'K' : 'S'}</span><div><h2 class="pfbaslik">${esc(pfAdres(p.adres))}</h2>${(p.ilanKart || {}).baslik ? `<small>${esc(p.ilanKart.baslik)}</small><br>` : ''}${pfOzellik(p).length ? `<span class="pfkoz">${pfOzellik(p).map(o => `<i>${esc(o)}</i>`).join('')}</span>` : ''}<small>Ofis portföyü · ${esc(p.danisman)}</small></div></div>
    <dl class="kbilgi">${bilgi.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
    ${p.ilan ? `<div class="ikili-b"><a class="ana" href="${esc(p.ilan)}" target="_blank" rel="noopener" style="grid-column:1/-1">İlanı aç</a></div>` : '<p class="not">İlan linki eklenmemiş. Fotoğraf ve detay için sorumlu danışmanla konuş.</p>'}
    <p class="not">Mal sahibi bilgisi sorumlu danışmandadır. Müşterine göstermek için önce onunla konuş.</p>
  </section>
  ${typeof orOfisAlan === 'function' ? orOfisAlan(p) : ''}
  ${pfUygunAlicilar(p)}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.pfseg) { PF.seg = d.pfseg; PF.acik = null; PF.acikOfis = null; ciz(); }
  else if (d.pfofis) { PF.acikOfis = d.pfofis; PF.acik = null; S.sekme = 'portfoy'; if (!K.liste && typeof kisiYukle === 'function') kisiYukle(); ciz(); window.scrollTo(0, 0); }
});
