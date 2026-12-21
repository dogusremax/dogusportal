/* Doğuş Cep · Oda Rezervasyonu (Umut 21.12: "oda rezerve et ekranı kuralım, takvim gibi gün, saat ve saat aralığı seçilsin").
   Kayıtlar dogusportal.com/oda.html ile aynı yerde: Danışman Takip › OdaRezervasyon.js (KAPANIŞ FORMU 2026 › OdaRezervasyon).
   Oda ve amaç listesi sunucudan gelir (Script Property ODA_ODALAR_LISTE / ODA_AMACLAR). Çakışma sunucuda kilitle engellenir;
   seçilen oda doluysa boş kalan oda önerilir (Umut 21.12: "toplantı odası dolu olursa nöbet odası açılabilir").
   İptal ve değişiklik yalnız sahibi ve yönetici. Rezervasyonlar Ofis Takvimi'nde salt okunur görünür (OfisTakvim.js otOdaRezerv_). */
const OD = { liste: null, odalar: ['Toplantı Odası', 'Nöbet Odası'], amaclar: [], broker: false, yuk: false, hata: '', t: 0, gun: null, acik: null, form: null, son: '', hataT: 0 };
const OD_RENK = ['#1652D9', '#8E24AA', '#0B8043', '#F4511E', '#039BE5', '#D81B60', '#E4A800', '#5E35B1', '#00897B', '#C0CA33', '#6D4C41', '#78909C'];
const OD_BAS = 9, OD_SON = 20, OD_H = 52;
const odDk = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const odHm = d => tkP2(Math.floor(d / 60)) + ':' + tkP2(d % 60);
const odRenk = tur => { const i = OD.amaclar.indexOf(tur); return i < 0 ? '#78909C' : OD_RENK[i % OD_RENK.length]; };
const odSon = () => tkEk(bugunYmd(), 14);
const odGunAd = g => { const t = tkGunAdi(g); return (t === 'Bugün' || t === 'Yarın' ? t + ', ' : '') + `${+g.slice(8)} ${tkAyAd(g)} ${['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][new Date(g + 'T00:00:00Z').getUTCDay()]}`; };
const odIlk = a => String(a || '').trim().split(/\s+/)[0];

async function odApi(islem, veri) {
  const r = await fetch(TK_API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action: 'oda', islem, token: CO().token, ...(veri || {}) }) });
  return r.json();
}
function odAl(r) { if (r && r.liste) { OD.liste = r.liste; OD.t = Date.now(); } if (r && r.odalar && r.odalar.length) OD.odalar = r.odalar; if (r && r.amaclar && r.amaclar.length) OD.amaclar = r.amaclar; if (r && 'broker' in r) OD.broker = !!r.broker; }
async function odYukle(zorla) {
  if (!CO() || OD.yuk) return;
  if (!zorla && OD.liste && Date.now() - OD.t < 60000) return;
  if (!zorla && OD.hataT && Date.now() - OD.hataT < 30000) return;
  OD.yuk = true; OD.hataT = 0;
  try { const r = await odApi('liste', { bas: bugunYmd() }); if (r && r.ok) { odAl(r); OD.hata = ''; } else OD.hata = (r && r.hata) || 'Rezervasyonlar alınamadı.'; }
  catch (e) { OD.hata = 'Rezervasyonlar alınamadı. İnternet bağlantınızı kontrol edin.'; }
  OD.yuk = false; if (OD.hata) OD.hataT = Date.now();
  if (S.sekme === 'oda') ciz();
}
const odGunL = (g, oda) => (OD.liste || []).filter(r => r.tarih === g && (!oda || r.oda === oda)).sort((a, b) => a.bas < b.bas ? -1 : 1);
function odCakisan(oda, g, bas, bit, haric) { const b = odDk(bas), s = odDk(bit); return (OD.liste || []).find(r => r.id !== haric && r.oda === oda && r.tarih === g && odDk(r.bas) < s && b < odDk(r.bit)) || null; }
const odBenim = () => (OD.liste || []).filter(r => r.benim && (r.tarih > bugunYmd() || (r.tarih === bugunYmd() && odDk(r.bit) > odDk(tkSimdiHm())))).sort((a, b) => (a.tarih + a.bas) < (b.tarih + b.bas) ? -1 : 1);

/* ---- günlük ızgara: her oda bir sütun ---- */
function odIzgara(g) {
  const O2 = OD.odalar, bugun = bugunYmd(), simdiDk = odDk(tkSimdiHm());
  const bas = `<div class="tkbas odbas" style="--n:${O2.length}"><span></span>${O2.map(o => `<div class="odbaslik"><b>${esc(o)}</b><small>${odGunL(g, o).length ? odGunL(g, o).length + ' rezervasyon' : 'Boş'}</small></div>`).join('')}</div>`;
  const saatler = Array.from({ length: OD_SON - OD_BAS }, (_, i) => `<div class="tksa" style="top:${i * OD_H}px"><span>${tkP2(OD_BAS + i) + ':00'}</span></div>`).join('');
  const gecmis = d => g < bugun || (g === bugun && d + 30 <= simdiDk);
  const kol = O2.map(o => {
    const bos = Array.from({ length: (OD_SON - OD_BAS) * 2 }, (_, i) => { const d = OD_BAS * 60 + i * 30; return gecmis(d) || odCakisan(o, g, odHm(d), odHm(d + 30)) ? '' : `<button class="odbos" data-odyeni="${esc(o)}|${odHm(d)}" style="top:${i * OD_H / 2}px;height:${OD_H / 2}px" aria-label="${esc(o)} ${odHm(d)} rezerve et"><span>${odHm(d)} · Rezerve et</span></button>`; }).join('');
    const blok = odGunL(g, o).map(r => { const t = (odDk(r.bas) - OD_BAS * 60) / 60 * OD_H, h = Math.max((odDk(r.bit) - odDk(r.bas)) / 60 * OD_H - 3, 22);
      return `<button class="tkblok odblok${r.benim ? ' benim' : ''}${OD.acik === r.id ? ' acik' : ''}" data-odac="${esc(r.id)}" style="top:${t + 1}px;height:${h}px;left:3px;width:calc(100% - 6px);--c:${odRenk(r.tur)}"><b>${esc(r.tur || 'Rezervasyon')}</b><small>${esc(r.bas)}–${esc(r.bit)} · ${r.benim ? 'Siz' : esc(odIlk(r.kisi))}</small></button>`; }).join('');
    return `<div class="tkkol${g === bugun ? ' bugun' : ''}">${g === bugun && simdiDk >= OD_BAS * 60 && simdiDk < OD_SON * 60 ? `<i class="tksimdi" style="top:${(simdiDk - OD_BAS * 60) / 60 * OD_H}px"></i>` : ''}${bos}${blok}</div>`;
  }).join('');
  return `${bas}<div class="tkizgara odizgara" style="--n:${O2.length};height:${(OD_SON - OD_BAS) * OD_H}px">${saatler}<div class="tkkollar">${kol}</div></div>`;
}
/* 14 günlük şerit: iki hafta, ‹ › ile geçilir */
function odSerit(g) {
  const b0 = bugunYmd(), bas = g >= tkEk(b0, 7) ? tkEk(b0, 7) : b0;
  return `<div class="tkserit odserit">${Array.from({ length: 7 }, (_, i) => tkEk(bas, i)).map(d => `<button data-odgun="${d}" class="${d === b0 ? 'bugun' : ''}${d === g ? ' sec' : ''}"><small>${TK_GK[tkHg(d)]}</small><b>${+d.slice(8)}</b>${odGunL(d).length ? '<i></i>' : ''}</button>`).join('')}</div>`;
}
function odDetay() {
  const r = (OD.liste || []).find(x => x.id === OD.acik); if (!r) return '';
  return `<section class="kart tkdetay oddetay" style="--c:${odRenk(r.tur)}"><div class="sb"><span class="tkrenk"></span><h2>${esc(r.tur || 'Rezervasyon')}</h2><button class="tkkapat" data-odac="" aria-label="Kapat">✕</button></div>
    <dl class="odbilgi"><dt>Oda</dt><dd>${esc(r.oda)}</dd><dt>Zaman</dt><dd>${esc(odGunAd(r.tarih))} · ${esc(r.bas)}–${esc(r.bit)}</dd><dt>Rezerve eden</dt><dd>${r.benim ? 'Siz' : esc(r.kisi)}</dd>${r.not ? `<dt>Not</dt><dd>${esc(r.not)}</dd>` : ''}</dl>
    ${r.duzenle ? `<div class="tkdbtn"><button class="ana" data-oddeg="${esc(r.id)}">Değiştir</button><button class="ana ikincil kirmizi" data-odiptal="${esc(r.id)}">İptal et</button></div>` : `<p class="not">Bu rezervasyonu yalnız ${esc(odIlk(r.kisi))} ve yönetici değiştirebilir.</p>`}</section>`;
}
function odListeHtml(L, kisa) {
  return L.length ? L.map(r => `<button class="tkprow${OD.acik === r.id ? ' acik' : ''}" data-odac="${esc(r.id)}" data-odgit="${r.tarih}" style="--c:${odRenk(r.tur)}"><i></i><span class="s">${kisa ? `${+r.tarih.slice(8)} ${tkAyAd(r.tarih).slice(0, 3)}` : esc(r.bas)}</span><span class="f"><b>${esc(r.tur || 'Rezervasyon')}</b><small>${esc(r.oda)} · ${esc(r.bas)}–${esc(r.bit)}${kisa ? '' : ' · ' + esc(tkGunAdi(r.tarih))}</small></span></button>`).join('') : '<p class="not">Yaklaşan rezervasyonunuz yok.</p>';
}

/* ---- form: oda, gün, başlangıç-bitiş, amaç, not ---- */
function odFormAc(v) {
  const g = v && v.tarih || OD.gun || bugunYmd(), simdi = odDk(tkSimdiHm());
  let bas = v && v.bas;
  if (!bas) { let d = OD_BAS * 60; if (g === bugunYmd()) d = Math.max(d, Math.ceil((simdi + 1) / 30) * 30); bas = odHm(Math.min(d, OD_SON * 60 - 30)); }
  const bit = v && v.bit || odHm(Math.min(odDk(bas) + 60, OD_SON * 60));
  OD.form = { id: v && v.id || '', oda: v && v.oda || OD.odalar[0], tarih: g, bas, bit, tur: v && v.tur || '', not: v && v.not || '', mesaj: '' };
  OD.acik = null; OD.son = ''; ciz();
}
const odSaatSec = (id, sec, min, max) => `<select id="${id}">${Array.from({ length: (OD_SON - OD_BAS) * 2 + 1 }, (_, i) => OD_BAS * 60 + i * 30).filter(d => d >= min && d <= max).map(d => `<option${odHm(d) === sec ? ' selected' : ''}>${odHm(d)}</option>`).join('')}</select>`;
function odDurum() {
  const f = OD.form; if (!f) return '';
  if (odDk(f.bit) <= odDk(f.bas)) return '<p class="oddurum hata">Bitiş saati başlangıçtan sonra olmalı.</p>';
  const c = odCakisan(f.oda, f.tarih, f.bas, f.bit, f.id);
  if (!c) return `<p class="oddurum iyi"><b>${esc(f.oda)}</b> bu saatte boş.</p>`;
  const bos = OD.odalar.filter(o => o !== f.oda && !odCakisan(o, f.tarih, f.bas, f.bit, f.id));
  return `<div class="oddurum hata"><p><b>${esc(f.oda)}</b> bu saatte dolu: ${esc(c.bas)}–${esc(c.bit)} ${c.benim ? 'sizin rezervasyonunuz' : esc(c.kisi)}.</p>${bos.length ? bos.map(o => `<button type="button" class="odoner" data-ododa2="${esc(o)}">${esc(o)} boş, oraya ayıralım</button>`).join('') : '<p>Bu saatte boş oda yok, başka bir saat seçebilirsiniz.</p>'}</div>`;
}
function odForm() {
  const f = OD.form, b0 = bugunYmd(), simdi = odDk(tkSimdiHm());
  const minBas = f.tarih === b0 ? Math.ceil((simdi + 1) / 30) * 30 : OD_BAS * 60;
  const maxBit = OD.broker ? OD_SON * 60 : Math.min(OD_SON * 60, odDk(f.bas) + 240);
  return `<form id="odForm" class="odform" novalidate>
    <div class="sb"><h2>${f.id ? 'Rezervasyonu değiştirin' : 'Oda rezerve edin'}</h2><button type="button" class="tkkapat" data-odvazgec="1" aria-label="Vazgeç">✕</button></div>
    <div class="odalan"><span class="odet">Oda</span><div class="kycip" role="radiogroup" aria-label="Oda">${OD.odalar.map(o => `<button type="button" role="radio" aria-checked="${f.oda === o}" data-ododa="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>
    <div class="odsaatler"><label class="odalan"><span class="odet">Gün</span><input id="odTarih" type="date" value="${f.tarih}" min="${b0}" max="${odSon()}"></label>
    <label class="odalan"><span class="odet">Başlangıç</span>${odSaatSec('odBas', f.bas, Math.max(minBas, OD_BAS * 60), OD_SON * 60 - 30)}</label>
    <label class="odalan"><span class="odet">Bitiş</span>${odSaatSec('odBit', f.bit, odDk(f.bas) + 30, maxBit)}</label></div>
    <div id="odDurum">${odDurum()}</div>
    <div class="odalan"><span class="odet">Ne için</span><div class="kycip odamac" role="radiogroup" aria-label="Rezervasyon amacı">${OD.amaclar.map(a => `<button type="button" role="radio" aria-checked="${f.tur === a}" data-odtur="${esc(a)}" style="--c:${odRenk(a)}"><i></i>${esc(a)}</button>`).join('')}</div></div>
    <label class="odalan"><span class="odet">Not <small>${f.tur === 'Diğer' ? '(gerekli)' : '(isteğe bağlı)'}</small></span><input id="odNot" maxlength="120" value="${esc(f.not)}" placeholder="${f.tur === 'Diğer' ? 'Ne için kullanacağınızı kısaca yazın' : 'Ör. müşteri adı ya da mülk'}" autocomplete="off"></label>
    <p class="odkural">Oda 09:00 ile 20:00 arasında, bugünden 14 gün ileriye kadar${OD.broker ? '' : ', en fazla 4 saat'} ayrılabilir. Rezervasyon Ofis Takvimi'ne de işlenir.</p>
    <div class="tkdbtn"><button class="ana" type="submit">${f.id ? 'Değişikliği kaydet' : 'Rezerve et'}</button><button class="ana ikincil" type="button" data-odvazgec="1">Vazgeç</button></div>
    <p id="odMesaj" class="mesaj${f.mesaj ? ' hata' : ''}" role="status">${esc(f.mesaj || '')}</p></form>`;
}
function odYan() {
  return `<aside class="tkyan odyan"><button class="tkolustur" data-odyeni="1"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>Rezerve et</button>
  <div class="odyanb"><small>Rezervasyonlarım</small>${odListeHtml(odBenim().slice(0, 6), true)}</div>
  <div class="tklej"><small>Odalar</small>${OD.odalar.map(o => `<span>${esc(o)}</span>`).join('')}</div>
  <p class="tkyanbilgi">Toplantı Odası doluysa aynı saat için Nöbet Odası önerilir. Rezervasyonlar Ofis Takvimi'nde de görünür.</p></aside>`;
}
function vOda() {
  if (!OD.liste) odYukle();
  if (!OD.gun || OD.gun < bugunYmd()) OD.gun = bugunYmd();
  const g = OD.gun, yan = tkGenis() ? odYan() : '';
  const govde = OD.hata && !OD.liste ? `<p class="mesaj hata">${esc(OD.hata)}</p>` : !OD.liste ? '<div class="iskelet"><i></i><i></i><i class="h"></i></div>'
    : OD.form ? odForm()
    : `<div class="tkarac"><button class="tkbugun" data-odgun="${bugunYmd()}">Bugün</button><button class="tkok" data-odkay="-1" aria-label="Önceki gün"${g <= bugunYmd() ? ' disabled' : ''}>‹</button><button class="tkok" data-odkay="1" aria-label="Sonraki gün"${g >= odSon() ? ' disabled' : ''}>›</button><b class="tkbaslik">${esc(odGunAd(g))}</b><button class="ana odyeni" data-odyeni="1">Rezerve et</button></div>
       ${OD.son ? `<p class="mesaj iyi tkson">${esc(OD.son)}</p>` : ''}${odSerit(g)}${odIzgara(g)}<p class="odipucu">Boş bir saate dokunarak da rezerve edebilirsiniz.</p>`;
  const benim = odBenim();
  return `<header class="ust"><div><div class="alt">Toplantı ve nöbet odası</div><h1>Oda Rezervasyonu</h1></div></header>
  <section class="kart tkust${yan ? ' tkg' : ''}">${yan}${yan ? '<div class="tkana">' : ''}${govde}${yan ? '</div>' : ''}</section>
  ${OD.form ? '' : odDetay()}
  ${!yan && OD.liste && !OD.form ? `<section class="kart"><h2>Rezervasyonlarım</h2>${odListeHtml(benim, false)}</section>` : ''}`;
}

/* olaylar */
function odFormOku() { const f = OD.form; if (!f) return; const t = $('#odTarih'), b = $('#odBas'), e = $('#odBit'), n = $('#odNot'); if (t && t.value) f.tarih = t.value; if (b) f.bas = b.value; if (e) f.bit = e.value; if (n) f.not = n.value; }
function odFormTazele() {
  const f = OD.form; if (!f) return;
  if (odDk(f.bit) <= odDk(f.bas)) f.bit = odHm(Math.min(odDk(f.bas) + 60, OD_SON * 60));
  if (!OD.broker && odDk(f.bit) - odDk(f.bas) > 240) f.bit = odHm(odDk(f.bas) + 240);
  ciz();
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !b.closest('#uyg')) return; const d = b.dataset;
  if (d.odyeni) { if (d.odyeni === '1') odFormAc(); else { const [oda, bas] = d.odyeni.split('|'); odFormAc({ oda, bas, tarih: OD.gun }); } window.scrollTo(0, 0); }
  else if (d.odgun) { OD.gun = d.odgun; OD.acik = null; OD.son = ''; ciz(); }
  else if (d.odkay) { const n = tkEk(OD.gun, +d.odkay); if (n >= bugunYmd() && n <= odSon()) { OD.gun = n; OD.acik = null; OD.son = ''; ciz(); } }
  else if ('odac' in d) { OD.acik = d.odac && OD.acik !== d.odac ? d.odac : null; if (OD.acik && d.odgit) OD.gun = d.odgit; ciz(); if (OD.acik && !tkGenis()) setTimeout(() => { const k = document.querySelector('.oddetay'); if (k) k.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 30); }
  else if (d.odvazgec) { OD.form = null; ciz(); }
  else if (d.ododa || d.ododa2) { odFormOku(); OD.form.oda = d.ododa || d.ododa2; ciz(); }
  else if (d.odtur) { odFormOku(); OD.form.tur = d.odtur; ciz(); }
  else if (d.oddeg) { const r = (OD.liste || []).find(x => x.id === d.oddeg); if (r) { odFormAc(r); window.scrollTo(0, 0); } }
  else if (d.odiptal) {
    const r = (OD.liste || []).find(x => x.id === d.odiptal); if (!r) return;
    if (b.dataset.onay !== '1') { b.dataset.onay = '1'; b.textContent = 'Emin misiniz? İptal et'; return; }
    b.disabled = true; b.textContent = 'İptal ediliyor…';
    try { const x = await odApi('iptal', { id: r.id }); odAl(x); if (!x.ok) throw new Error(x.hata); OD.acik = null; OD.son = `${r.oda}, ${odGunAd(r.tarih)} ${r.bas}–${r.bit} rezervasyonu iptal edildi.`; }
    catch (z) { OD.son = ''; alertYok(z.message || 'İptal edilemedi, tekrar deneyin.'); }
    ciz();
  }
});
function alertYok(t) { const m = document.querySelector('.oddetay .not, .oddetay .tkdbtn'); if (m) { const p = document.createElement('p'); p.className = 'mesaj hata'; p.textContent = t; m.after(p); } }
document.addEventListener('change', e => {
  if (!OD.form || !['odTarih', 'odBas', 'odBit'].includes(e.target.id)) return;
  odFormOku(); odFormTazele();
});
document.addEventListener('input', e => { if (e.target.id === 'odNot' && OD.form) OD.form.not = e.target.value; });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'odForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  odFormOku(); const f = OD.form, msj = $('#odMesaj'), btn = e.target.querySelector('button[type=submit]');
  const yaz = t => { f.mesaj = t; if (msj) { msj.textContent = t; msj.className = 'mesaj hata'; } };
  if (!f.tur) return yaz('Rezervasyonun ne için olduğunu seçin.');
  if (f.tur === 'Diğer' && f.not.trim().length < 3) return yaz('"Diğer" için kısa bir açıklama yazın.');
  if (odCakisan(f.oda, f.tarih, f.bas, f.bit, f.id)) return yaz('Seçtiğiniz saatte oda dolu. Boş odayı ya da başka bir saati seçin.');
  btn.disabled = true; btn.textContent = 'Kaydediliyor…';
  try {
    const x = await odApi(f.id ? 'degistir' : 'ekle', { id: f.id, oda: f.oda, tarih: f.tarih, bas: f.bas, bit: f.bit, tur: f.tur, not: f.not.trim() });
    odAl(x);
    if (!x.ok) { btn.disabled = false; btn.textContent = f.id ? 'Değişikliği kaydet' : 'Rezerve et'; f.mesaj = x.hata || 'Kaydedilemedi, tekrar deneyin.'; ciz(); return; }
    OD.son = `${f.oda}, ${odGunAd(f.tarih)} ${f.bas}–${f.bit} ${f.id ? 'olarak güncellendi' : 'sizin adınıza ayrıldı'}. Ofis Takvimi'ne de işlendi.`;
    OD.gun = f.tarih; OD.form = null; ciz(); window.scrollTo(0, 0);
  } catch (z) { btn.disabled = false; btn.textContent = f.id ? 'Değişikliği kaydet' : 'Rezerve et'; yaz('Kaydedilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.'); }
}, true);
