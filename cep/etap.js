/* Doğuş Cep · Etap Mülk Sahipleri (Umut 19.12.2026: "şimdiye kadar Excel'de data tutuyordum, etap numaraları ve bilgileri var.
   öyle bir alan aç ki Excel'e ihtiyacım olmasın. 17. etap bilgi bekleyenler vardı; bilgi geldi, Evşen bir tıkla 17. etap mülk
   sahiplerini çekebilsin, ara veya WhatsApp butonu olsun." "Evşen sadece Excel'i yükle desin, sistem alsın." "Girme formu da
   kolay pratik olsun.")
   Uygulamalar › Etap Mülk Sahipleri (sekme 'etap'). Umut 21.12: "kayıtlarını sadece o görebilmeli dedim, herkese aç özelliği" →
   tüm danışmanlara açık; her danışman yalnız kendi kayıtlarını görür (süzme sunucuda, CepEtap.js). Umut hepsini görür.
   - Liste: etap seç → o etabın mülk sahipleri; durum süzgeci (Bilgi bekliyor…); isim ya da telefonla arama; her kişide Ara ve WhatsApp.
   - Yeni kayıt / düzenle: etap, blok, daire, ad soyad, telefon (Android'de rehberden seç), durum tek dokunuş, not. "Kaydet + yeni" etabı korur.
   - Excel yükle: .xlsx/.xls/.csv telefonda okunur (SheetJS, yalnız yüklerken iner), sütunlar kendiliğinden eşleşir, önizleme, sonra
     sisteme alınır. Aynı etapta aynı telefon ikinci kez eklenmez.
   Sunucu: danisman-takip CepEtap.js (action cepEtap). Liste telefonda saklanır; açılışta yalnız sürüm sorulur, değişmediyse tablo okunmaz. */
const EP = { liste: null, surum: '', t: 0, yuk: false, hata: '', etap: '', durum: '', ara: '', form: null, sil: '', gonder: false, mesaj: '', limit: 150, imp: null };
const ETV = 'cep_etap_v1';
const ET_DURUM = [['Bilgi bekliyor', '#B45309'], ['Arandı', '#1D4ED8'], ['Ulaşılamadı', '#5F6676'], ['Satmak istiyor', '#16794A'], ['Kiraya verir', '#0E7490'], ['İlgilenmiyor', '#9F1239'], ['Portföy alındı', '#7C3AED']];
const ET_RENK = Object.fromEntries(ET_DURUM);
const ET_XLSX = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
const epYetkili = () => !!CO();   // Umut 21.12: herkese açık, kayıtlar kişiye özel
/* kayıt dizisi: [id, etap, blok, daire, ad, tel, tel2, durum, not, guncelleme, guncelleyen] */
const epO = r => ({ id: r[0], etap: r[1], blok: r[2], daire: r[3], ad: r[4], tel: r[5], tel2: r[6], durum: r[7], not: r[8], gun: r[9], kim: r[10] });
const epTel0 = t => { t = String(t || ''); return /^\d{10}$/.test(t) ? `0${t.slice(0, 3)} ${t.slice(3, 6)} ${t.slice(6, 8)} ${t.slice(8)}` : t; };
const epKucuk = s => String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const epNo = e => { const m = /^(\d+)/.exec(e || ''); return m ? +m[1] : 9999; };
const epSirala = (a, b) => epNo(a) - epNo(b) || String(a).localeCompare(String(b), 'tr');
function epEtapAd(s) {   // sunucudaki cepEtapAd_ ile aynı
  const t = String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const m = /^(\d{1,3})\s*\.?\s*(etap)?$/i.exec(t) || /^(\d{1,3})\s*\.?\s*etap\b/i.exec(t) || /^etap\s*\.?\s*(\d{1,3})$/i.exec(t);
  return m ? Number(m[1]) + '. Etap' : t;
}
const epYer = k => [k.blok && (/blok/i.test(k.blok) ? k.blok : k.blok + ' Blok'), k.daire && (/^\d/.test(k.daire) ? 'D:' + k.daire : k.daire)].filter(Boolean).join(' · ');

/* ── veri ── */
try { const c = JSON.parse(localStorage.getItem(ETV)); if (c && Array.isArray(c.v)) { EP.liste = c.v; EP.surum = c.s || ''; } } catch (e) {}
const epSakla = () => { try { localStorage.setItem(ETV, JSON.stringify({ s: EP.surum, v: EP.liste })); } catch (e) {} };
async function epYukle(zorla) {
  if (!epYetkili() || EP.yuk) return;
  if (!zorla && Date.now() - EP.t < 5 * 60e3) return;
  EP.yuk = true;
  try {
    const r = await pfApi('cepEtap', { islem: 'liste', surum: EP.liste ? EP.surum : '' });
    if (r && r.success) { if (!r.ayni) { EP.liste = r.kayitlar || []; EP.surum = r.surum; epSakla(); } EP.hata = ''; }
    else EP.hata = (r && r.error) || 'Liste alınamadı.';
  } catch (e) { EP.hata = EP.liste ? 'Bağlantı yok; telefondaki son liste gösteriliyor.' : 'Bağlantı yok, yenileyin.'; }
  EP.t = Date.now(); EP.yuk = false;
  if (S.sekme === 'etap') ciz();
}
async function epApi(veri) {
  const r = await pfApi('cepEtap', veri);
  if (r && r.success) EP.t = 0;   // sürüm bilerek alınmaz: bir sonraki açılışta tam liste iner (başkasının yaptığı değişiklik de gelir)
  return r || {};
}

/* ── Liste ── */
function epSuz() {
  const L = (EP.liste || []).map(epO), q = epKucuk(EP.ara), qd = q.replace(/\D/g, '').replace(/^0/, '');
  return L.filter(k => {
    if (q) {   // arama tüm etaplarda (etap seçiliyse onun içinde)
      const ok = epKucuk(k.ad).includes(q) || (qd.length >= 3 && (String(k.tel).includes(qd) || String(k.tel2).includes(qd))) || epKucuk(k.not).includes(q);
      if (!ok) return false;
    }
    if (EP.etap && k.etap !== EP.etap) return false;
    return true;
  });
}
function epSatir(k) {
  const r = ET_RENK[k.durum] || '#5F6676', yer = epYer(k);
  const btn = k.tel ? `<a class="kik" href="${telAra(k.tel)}" aria-label="${esc(k.ad || '')} ara">${MU_ARA_SVG}</a><a class="kik wa" href="${telWa(k.tel)}" target="_blank" rel="noopener" aria-label="${esc(k.ad || '')} WhatsApp">${MU_WA_SVG}</a>` : '<small class="not">tel yok</small>';
  return `<div class="ksatir etsatir"><button type="button" class="kbil etac" data-etpac="${esc(k.id)}"><span class="kav" style="--r:${r}">${esc(String(k.ad || '?').trim().charAt(0).toLocaleUpperCase('tr') || '?')}</span>
    <span class="f"><b>${esc(k.ad || 'İsimsiz')}</b><small>${esc([EP.etap ? '' : k.etap, yer].filter(Boolean).join(' · '))}${k.tel ? (yer || !EP.etap ? ' · ' : '') + esc(epTel0(k.tel)) : ''}</small>${k.durum ? `<span class="etdurum" style="--c:${r}">${esc(k.durum)}</span>` : ''}${k.not ? `<small class="etnot">${esc(k.not)}</small>` : ''}</span></button>${btn}</div>`;
}
function vEtap() {
  const geri = `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>`;
  if (!epYetkili() || S.goz) return geri + `<section class="kart"><p class="not">Etap Mülk Sahipleri önizlemede gösterilmez; kayıtlar yalnız sahibine açıktır.</p></section>`;
  if (EP.form) return geri + epForm();
  if (EP.imp) return geri + epImp();
  epYukle();
  const tum = (EP.liste || []).map(epO), etaplar = [...new Set(tum.map(k => k.etap))].sort(epSirala);
  const sayE = e => tum.filter(k => k.etap === e).length;
  const L0 = epSuz(), sayD = d => L0.filter(k => k.durum === d).length;
  const L = EP.durum ? L0.filter(k => EP.durum === '-' ? !k.durum : k.durum === EP.durum) : L0;
  L.sort((a, b) => epSirala(a.etap, b.etap) || String(a.blok).localeCompare(String(b.blok), 'tr', { numeric: true }) || String(a.daire).localeCompare(String(b.daire), 'tr', { numeric: true }) || String(a.ad).localeCompare(String(b.ad), 'tr'));
  const durumlar = ET_DURUM.map(([d]) => d).filter(d => sayD(d));
  const hero = `<section class="kart mthero bvip"><div class="mthbas"><div><small>${tum.length ? tum.length + ' mülk sahibi · ' + etaplar.length + ' etap' : 'Excel yerine'}</small><h1>Etap Mülk Sahipleri</h1></div>
    <button class="mtyen${EP.yuk ? ' don' : ''}" data-etpyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    <div class="etust"><button type="button" class="ana" data-etpyeni="1">+ Yeni kayıt</button><button type="button" class="etikinci" data-etpexcel="1">Excel yükle</button></div>
    <input type="file" id="epDosya" accept=".xlsx,.xls,.csv,.ods" hidden></section>`;
  if (!EP.liste) return geri + hero + (EP.hata ? `<section class="kart"><p class="mesaj hata">${esc(EP.hata)}</p></section>` : '<section class="kart"><div class="iskelet"><i></i><i></i></div></section>');
  if (!tum.length) return geri + hero + `<section class="kart"><h2>Liste boş</h2><p class="not">Elinizdeki Excel'i <b>Excel yükle</b> ile bir kez sisteme alın; sütunlar kendiliğinden tanınır, kaydetmeden önce önizlemesi gösterilir. Sonra yeni kişileri <b>+ Yeni kayıt</b> ile ekleyebilirsiniz.</p><p class="not">Eklediğiniz kayıtları yalnız siz görürsünüz.</p></section>`;
  const fazla = L.length > EP.limit;
  return geri + hero + `${EP.hata ? `<p class="mesaj hata">${esc(EP.hata)}</p>` : ''}${EP.mesaj ? `<p class="mesaj iyi">${esc(EP.mesaj)}</p>` : ''}
    <div class="etara"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="epAra" type="search" inputmode="search" placeholder="İsim ya da telefonla ara" value="${esc(EP.ara)}" autocomplete="off"></div>
    <div class="kseg etkseg" role="tablist" aria-label="Etap"><button role="tab" data-etpetap="" aria-selected="${!EP.etap}">Tüm etaplar</button>${etaplar.map(e => `<button role="tab" data-etpetap="${esc(e)}" aria-selected="${EP.etap === e}">${esc(e)} <em class="etsay">${sayE(e)}</em></button>`).join('')}</div>
    ${durumlar.length ? `<div class="kseg etkseg etdseg" aria-label="Durum"><button data-etpdurum="" aria-selected="${!EP.durum}">Hepsi ${L0.length}</button>${durumlar.map(d => `<button data-etpdurum="${esc(d)}" aria-selected="${EP.durum === d}" style="--c:${ET_RENK[d]}"><i></i>${esc(d)} ${sayD(d)}</button>`).join('')}${L0.some(k => !k.durum) ? `<button data-etpdurum="-" aria-selected="${EP.durum === '-'}">Durumsuz ${L0.filter(k => !k.durum).length}</button>` : ''}</div>` : ''}
    <section class="kart"><div class="sb"><h2>${esc(EP.etap || (EP.ara ? 'Arama sonucu' : 'Tüm etaplar'))}${EP.durum ? ' · ' + esc(EP.durum === '-' ? 'Durumsuz' : EP.durum) : ''}</h2><b class="num">${L.length}</b></div>
      ${L.length ? L.slice(0, EP.limit).map(epSatir).join('') : '<p class="not">Bu süzgeçte kimse yok.</p>'}
      ${fazla ? `<button type="button" class="kucukbtn" data-etpdaha="1">${L.length - EP.limit} kişi daha göster</button>` : ''}</section>
    <p class="not kucuk">Bir kişiye dokununca durumunu ve notunu değiştirebilirsiniz. Liste telefonda saklanır, internet yokken de açılır.</p>`;
}

/* ── Yeni kayıt / düzenle (az alan, telefondan hızlı) ── */
function epForm() {
  const f = EP.form, tum = (EP.liste || []).map(epO), etaplar = [...new Set(tum.map(k => k.etap))].sort(epSirala);
  const rehber = 'contacts' in navigator && 'ContactsManager' in window;
  return `<section class="kart"><div class="sb"><h2>${f.id ? 'Kaydı düzenle' : 'Yeni mülk sahibi'}</h2>${f.id ? '' : `<small class="not">${f.say ? f.say + ' kayıt eklendi' : ''}</small>`}</div>
    <form id="epForm" class="form etform" autocomplete="off">
      <label>Etap<input id="etfEtap" list="epEtaplar" required placeholder="ör. 17" value="${esc(f.etap || '')}" inputmode="text"></label>
      <datalist id="epEtaplar">${etaplar.map(e => `<option value="${esc(e)}">`).join('')}</datalist>
      ${etaplar.length ? `<div class="kycip etcip">${etaplar.slice(0, 30).map(e => `<button type="button" data-etpfe="${esc(e)}" aria-checked="${f.etap === e}">${esc(e)}</button>`).join('')}</div>` : ''}
      <div class="etkisi"><label>Blok<input id="etfBlok" value="${esc(f.blok || '')}" placeholder="B2" autocapitalize="characters"></label><label>Daire<input id="etfDaire" value="${esc(f.daire || '')}" placeholder="14" inputmode="text"></label></div>
      <label>Ad soyad<input id="etfAd" value="${esc(f.ad || '')}" placeholder="Ahmet Yılmaz" autocapitalize="words"></label>
      <label class="ettel">Telefon<span class="ettelsat"><input id="etfTel" type="tel" inputmode="tel" value="${esc(f.tel ? epTel0(f.tel) : '')}" placeholder="05xx xxx xx xx">${rehber ? '<button type="button" class="etrehber" data-etprehber="1">Rehberden</button>' : ''}</span></label>
      ${f.tel2 || f.tel2Ac ? `<label class="ettel">2. telefon<input id="etfTel2" type="tel" inputmode="tel" value="${esc(f.tel2 ? epTel0(f.tel2) : '')}" placeholder="05xx xxx xx xx"></label>` : '<button type="button" class="link etlink" data-etptel2="1">+ 2. telefon ekle</button>'}
      <div><small class="kyalt">Durum</small><div class="kycip etcip">${ET_DURUM.map(([d, c]) => `<button type="button" data-etpfd="${esc(d)}" aria-checked="${f.durum === d}" style="--c:${c}">${esc(d)}</button>`).join('')}</div></div>
      <label>Not<textarea id="etfNot" rows="2" placeholder="ör. 3+1, satmayı düşünüyor, Ocak'ta tekrar ara">${esc(f.not || '')}</textarea></label>
      <p id="etfMesaj" class="mesaj${f.hata ? ' hata' : ''}">${esc(f.hata || '')}</p>
      <div class="etust"><button class="ana" type="submit" data-etpkaydet="1"${EP.gonder ? ' disabled' : ''}>${EP.gonder ? 'Kaydediliyor…' : 'Kaydet'}</button>${f.id ? '' : `<button class="etikinci" type="submit" data-etpkaydet="yeni"${EP.gonder ? ' disabled' : ''}>Kaydet + yeni</button>`}</div>
      <div class="etust"><button type="button" class="link" data-etpvazgec="1">Vazgeç</button>${f.id ? `<button type="button" class="link etsil" data-etpsil="${esc(f.id)}">${EP.sil === f.id ? 'Silmek için tekrar dokunun' : 'Kaydı sil'}</button>` : ''}</div>
      ${f.id && f.gun ? `<small class="not kucuk">Son değişiklik ${esc(f.gun)}${f.kim ? ' · ' + esc(f.kim) : ''}</small>` : ''}
    </form></section>`;
}
function epFormOku() {
  const v = id => (document.getElementById(id) || {}).value || '';
  Object.assign(EP.form, { etap: epEtapAd(v('etfEtap')), blok: v('etfBlok').trim(), daire: v('etfDaire').trim(), ad: v('etfAd').trim(), tel: v('etfTel'), not: v('etfNot').trim() });
  if (document.getElementById('etfTel2')) EP.form.tel2 = v('etfTel2');
}
async function epKaydet(yeniden) {
  if (EP.gonder) return;
  epFormOku(); const f = EP.form;
  const telOk = t => { const d = String(t || '').replace(/\D/g, '').replace(/^90(?=\d{10}$)/, '').replace(/^0/, ''); return !t || d.length === 10 || /^\+/.test(String(t).trim()); };
  f.hata = !f.etap ? 'Etap yazın ya da seçin.' : (!f.ad && !f.tel) ? 'Ad soyad ya da telefon gerekli.' : !telOk(f.tel) ? 'Telefon 10 haneli olmalı (05xx xxx xx xx).' : !telOk(f.tel2) ? '2. telefon 10 haneli olmalı.' : '';
  if (f.hata) { ciz(); return; }
  EP.gonder = true; ciz();
  try {
    const r = await epApi({ islem: 'kaydet', kayit: { id: f.id || '', etap: f.etap, blok: f.blok, daire: f.daire, ad: f.ad, tel: f.tel, tel2: f.tel2 || '', durum: f.durum || '', not: f.not } });
    if (r.success && r.kayit) {
      const L = EP.liste || (EP.liste = []), i = L.findIndex(x => x[0] === r.kayit[0]);
      if (i >= 0) L[i] = r.kayit; else L.push(r.kayit);
      epSakla();
      EP.mesaj = (f.ad || epTel0(r.kayit[5])) + (f.id ? ' güncellendi.' : ' eklendi.');
      EP.etap = f.etap;
      EP.form = yeniden ? { etap: f.etap, blok: f.blok, durum: f.durum, say: (f.say || 0) + 1 } : null;
    } else f.hata = r.error || 'Kaydedilemedi, tekrar deneyin.';
  } catch (e) { f.hata = 'Bağlantı yok, kaydedilemedi. Tekrar deneyin.'; }
  EP.gonder = false; ciz();
  if (EP.form && !EP.form.id) setTimeout(() => { const i = document.getElementById(EP.form.etap ? 'etfAd' : 'etfEtap'); if (i) i.focus(); }, 50);
}

/* ── Excel yükle ── */
const ET_ALAN = [['etap', 'Etap'], ['blok', 'Blok'], ['daire', 'Daire / kapı no'], ['ad', 'Ad soyad'], ['soyad', 'Soyad (ayrıysa)'], ['tel', 'Telefon'], ['tel2', '2. telefon'], ['durum', 'Durum'], ['not', 'Not / bilgi']];
function epBaslikEsle(h) {
  const t = epKucuk(h);
  if (!t) return '';
  if (/soyad/.test(t) && !/ad\s*soyad|adı\s*soyadı|ad-soyad/.test(t)) return 'soyad';
  if (/etap|proje|site\b/.test(t)) return 'etap';
  if (/blok/.test(t)) return 'blok';
  if (/daire|kapı|kapi|d\.?\s*no|^no$|bağımsız/.test(t)) return 'daire';
  if (/tel|gsm|cep|numara|iletişim|iletisim|phone/.test(t)) return 'tel';
  if (/durum|statü|sonuç|sonuc/.test(t)) return 'durum';
  if (/not|açıklama|aciklama|bilgi|görüş|gorus|yorum/.test(t)) return 'not';
  if (/\bad\b|adı|isim|sahib|malik|mülk|mal sahibi|kişi|kisi/.test(t)) return 'ad';
  return '';
}
const epTelMi = v => { const d = String(v || '').replace(/\D/g, '').replace(/^90(?=\d{10}$)/, '').replace(/^0/, ''); return d.length === 10 && /^[2-5]/.test(d); };
function epSayfaCoz(ad, rows) {
  rows = rows.map(r => (r || []).map(c => String(c ?? '').trim()));
  let bas = -1, en = 1;
  for (let i = 0; i < Math.min(rows.length, 15); i++) { const n = rows[i].filter(c => epBaslikEsle(c)).length; if (n > en) { en = n; bas = i; } }
  const gen = Math.max(0, ...rows.slice(0, 200).map(r => r.length));
  const es = {};
  if (bas >= 0) rows[bas].forEach((c, i) => { let a = epBaslikEsle(c); if (a === 'tel' && es.tel != null) a = es.tel2 == null ? 'tel2' : ''; if (a && es[a] == null) es[a] = i; });
  const veri = rows.slice(bas + 1).filter(r => r.some(Boolean));
  if (es.tel == null) {   // başlık yoksa içerikten: telefon sütunu
    for (let i = 0; i < gen; i++) if (veri.filter(r => epTelMi(r[i])).length >= Math.max(1, veri.length * 0.4)) { if (es.tel == null) es.tel = i; else if (es.tel2 == null) { es.tel2 = i; break; } }
  }
  if (es.ad == null) {   // en çok harf içeren sütun
    let iy = -1, skor = 0;
    for (let i = 0; i < gen; i++) { if (Object.values(es).includes(i)) continue; const s = veri.slice(0, 100).filter(r => /^[a-zçğıöşü .'-]{4,}$/i.test(r[i] || '') && /\s/.test(r[i])).length; if (s > skor) { skor = s; iy = i; } }
    if (iy >= 0) es.ad = iy;
  }
  const etapAd = /\d|etap/i.test(ad) ? epEtapAd(ad) : '';
  return { ad, bas, basliklar: bas >= 0 ? rows[bas] : [], veri, gen, es, etapEl: es.etap == null ? etapAd : '', dahil: veri.length > 0 && (es.ad != null || es.tel != null) };
}
function epImpKayitlar(sf) {
  const out = []; let sonEtap = '';
  const al = (r, k) => sf.es[k] == null ? '' : String(r[sf.es[k]] ?? '').trim();
  sf.veri.forEach(r => {
    let etap = sf.es.etap != null ? al(r, 'etap') : sf.etapEl;
    if (sf.es.etap != null) { if (etap) sonEtap = etap; else etap = sonEtap; }   // birleştirilmiş hücre: üstteki etap
    etap = epEtapAd(etap || sf.etapEl);
    let ad = [al(r, 'ad'), al(r, 'soyad')].filter(Boolean).join(' ').replace(/\s+/g, ' ');
    let t1 = al(r, 'tel'), t2 = al(r, 'tel2');
    const p = t1.split(/\s*[\/,;|\n]\s*|\s+-\s+/).filter(Boolean); if (p.length > 1 && !t2) { t1 = p[0]; t2 = p[1]; }
    if (!ad && !t1) return;
    let durum = al(r, 'durum'); const dk = epKucuk(durum);
    if (/bilgi\s*bek/.test(dk)) durum = 'Bilgi bekliyor'; else { const m = ET_DURUM.find(([d]) => epKucuk(d) === dk); if (m) durum = m[0]; }
    out.push([etap, al(r, 'blok'), al(r, 'daire'), ad, t1, t2, durum, al(r, 'not')]);
  });
  return out;
}
function epImpTum() { return EP.imp && EP.imp.sayfalar ? EP.imp.sayfalar.filter(s => s.dahil).flatMap(epImpKayitlar) : []; }
async function epXlsxYukle() {
  if (window.XLSX) return window.XLSX;
  await new Promise((ok, red) => { const s = document.createElement('script'); s.src = ET_XLSX; s.onload = ok; s.onerror = red; document.head.appendChild(s); });
  return window.XLSX;
}
async function epDosyaAc(f) {
  EP.imp = { dosya: f.name, oku: true }; ciz();
  try {
    const X = await epXlsxYukle(), wb = X.read(await f.arrayBuffer(), { type: 'array', cellDates: false });
    EP.imp = { dosya: f.name, sayfalar: wb.SheetNames.map(n => epSayfaCoz(n, X.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '' }))).filter(s => s.veri.length) };
    if (!EP.imp.sayfalar.length) EP.imp.hata = 'Dosyada satır bulunamadı.';
  } catch (e) { EP.imp = { dosya: f.name, hata: 'Dosya okunamadı. Excel (.xlsx) ya da .csv olarak kaydedip tekrar deneyin.' }; }
  ciz(); window.scrollTo(0, 0);
}
function epImp() {
  const I = EP.imp;
  const bas = `<section class="kart"><div class="sb"><h2>Excel yükle</h2><small class="not">${esc(I.dosya || '')}</small></div>`;
  if (I.oku) return bas + '<p class="not">Dosya okunuyor…</p><div class="iskelet"><i></i></div></section>';
  if (I.bitti) return bas + `<p class="mesaj iyi">${esc(I.bitti)}</p><button class="ana" data-etpimpkapat="1">Listeye dön</button></section>`;
  if (I.hata && !I.sayfalar) return bas + `<p class="mesaj hata">${esc(I.hata)}</p><button class="link" data-etpimpkapat="1">Geri</button></section>`;
  const K = epImpTum(), epSay = {}; K.forEach(k => { const e = epEtapAd(k[0]) || '(etap yok)'; epSay[e] = (epSay[e] || 0) + 1; });
  const etapsiz = K.filter(k => !k[0]).length;
  const sayfa = (sf, si) => {
    const kol = i => (sf.basliklar[i] ? sf.basliklar[i] : String.fromCharCode(65 + (i % 26))) + (sf.basliklar[i] ? '' : ' sütunu');
    const ornek = epImpKayitlar(sf).slice(0, 4);
    return `<div class="etsayfa${sf.dahil ? '' : ' soluk'}"><label class="etsec"><input type="checkbox" data-etpsf="${si}" ${sf.dahil ? 'checked' : ''}> <b>${esc(sf.ad)}</b> <small>${sf.veri.length} satır</small></label>
      ${sf.dahil ? `<div class="etesle">${ET_ALAN.map(([k, ad]) => `<label>${ad}<select data-etpes="${si}|${k}"><option value="">—</option>${Array.from({ length: sf.gen }, (_, i) => `<option value="${i}" ${sf.es[k] === i ? 'selected' : ''}>${esc(kol(i))}</option>`).join('')}</select></label>`).join('')}</div>
      ${sf.es.etap == null ? `<label class="etetapel">Bu sayfanın etabı<input data-etpel="${si}" value="${esc(sf.etapEl)}" placeholder="ör. 17"></label>` : ''}
      <div class="etornek">${ornek.map(k => `<div><b>${esc(k[3] || '—')}</b> <small>${esc([epEtapAd(k[0]), k[1], k[2], k[4], k[6]].filter(Boolean).join(' · '))}</small></div>`).join('') || '<small class="not">Ad ya da telefon sütunu seçin.</small>'}</div>` : ''}</div>`;
  };
  return bas + `<p class="not">Sütunları kendim eşleştirdim; yanlış olan varsa seçerek düzeltebilirsiniz. Aynı etapta aynı telefon zaten kayıtlıysa ikinci kez eklenmez.</p>
    ${I.sayfalar.map(sayfa).join('')}
    <div class="etozet"><b>${K.length} kişi</b> sisteme alınacak${Object.keys(epSay).length ? ': ' + Object.entries(epSay).sort((a, b) => epSirala(a[0], b[0])).map(([e, n]) => esc(e) + ' ' + n).join(', ') : ''}</div>
    ${etapsiz ? `<p class="mesaj hata">${etapsiz} satırın etabı yok; etap sütununu seçin ya da sayfanın etabını yazın.</p>` : ''}
    ${I.hata ? `<p class="mesaj hata">${esc(I.hata)}</p>` : ''}
    ${I.ilerle ? `<p class="mesaj">${esc(I.ilerle)}</p>` : ''}
    <div class="etust"><button class="ana" data-etpaktar="1"${!K.length || etapsiz || I.gonder ? ' disabled' : ''}>${I.gonder ? 'Aktarılıyor…' : 'Sisteme al'}</button><button class="link" data-etpimpkapat="1"${I.gonder ? ' disabled' : ''}>Vazgeç</button></div></section>`;
}
async function epAktar() {
  const I = EP.imp, K = epImpTum(); if (!K.length || I.gonder) return;
  I.gonder = true; I.hata = ''; let ek = 0, at = 0, ha = 0;
  for (let i = 0; i < K.length; i += 500) {
    I.ilerle = `${Math.min(i + 500, K.length)} / ${K.length} aktarılıyor…`; ciz();
    try {
      const r = await epApi({ islem: 'yukle', kayitlar: K.slice(i, i + 500) });
      if (!r.success) { I.hata = (r.error || 'Aktarılamadı.') + (ek ? ` ${ek} kişi aktarılmıştı; tekrar denerseniz aynıları atlanır.` : ''); break; }
      ek += r.eklenen || 0; at += r.atlanan || 0; ha += r.hatali || 0;
    } catch (e) { I.hata = 'Bağlantı kesildi.' + (ek ? ` ${ek} kişi aktarılmıştı; tekrar denerseniz aynıları atlanır.` : ''); break; }
  }
  I.gonder = false; I.ilerle = '';
  if (!I.hata) I.bitti = `${ek} kişi eklendi.${at ? ` ${at} kişi zaten kayıtlıydı, atlandı.` : ''}${ha ? ` ${ha} satırda ad ve telefon yoktu, alınmadı.` : ''}`;
  EP.t = 0; epYukle(true);
  ciz();
}

/* ── olaylar ── */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !b.closest('#uyg')) return; const d = b.dataset;
  if (d.etpac) { const k = (EP.liste || []).map(epO).find(x => x.id === d.etpac); if (k) { EP.form = { ...k }; EP.sil = ''; EP.mesaj = ''; ciz(); window.scrollTo(0, 0); } return; }
  if (d.etpetap !== undefined) { EP.etap = d.etpetap; EP.durum = ''; EP.limit = 150; EP.mesaj = ''; ciz(); return; }
  if (d.etpdurum !== undefined) { EP.durum = d.etpdurum; EP.limit = 150; ciz(); return; }
  if (d.etpdaha) { EP.limit += 300; ciz(); return; }
  if (d.etpyenile) { EP.mesaj = ''; epYukle(true); ciz(); return; }
  if (d.etpyeni) { EP.form = { etap: EP.etap, durum: '' }; EP.mesaj = ''; ciz(); window.scrollTo(0, 0); setTimeout(() => { const i = document.getElementById(EP.etap ? 'etfAd' : 'etfEtap'); if (i) i.focus(); }, 50); return; }
  if (d.etpexcel) { const i = document.getElementById('epDosya'); if (i) i.click(); return; }
  if (d.etpvazgec) { EP.form = null; EP.sil = ''; ciz(); return; }
  if (d.etpfe) { epFormOku(); EP.form.etap = d.etpfe; ciz(); const i = document.getElementById('etfAd'); if (i && !i.value) i.focus(); return; }
  if (d.etpfd) { epFormOku(); EP.form.durum = EP.form.durum === d.etpfd ? '' : d.etpfd; ciz(); return; }
  if (d.etptel2) { epFormOku(); EP.form.tel2Ac = true; ciz(); const i = document.getElementById('etfTel2'); if (i) i.focus(); return; }
  if (d.etprehber) {
    try { const [c] = await navigator.contacts.select(['name', 'tel'], { multiple: false }); if (c) { epFormOku(); if (c.tel && c.tel[0]) EP.form.tel = c.tel[0]; if (c.tel && c.tel[1] && !EP.form.tel2) EP.form.tel2 = c.tel[1]; if (!EP.form.ad && c.name && c.name[0]) EP.form.ad = c.name[0]; ciz(); } } catch (x) {}
    return;
  }
  if (d.etpsil) {
    if (EP.sil !== d.etpsil) { EP.sil = d.etpsil; ciz(); return; }
    const r = await epApi({ islem: 'sil', id: d.etpsil }).catch(() => ({}));
    if (r.success) { EP.liste = (EP.liste || []).filter(x => x[0] !== d.etpsil); epSakla(); EP.mesaj = 'Kayıt silindi.'; EP.form = null; }
    else if (EP.form) EP.form.hata = r.error || 'Silinemedi, tekrar deneyin.';
    EP.sil = ''; ciz(); return;
  }
  if (d.etpkaydet) { e.preventDefault(); epKaydet(d.etpkaydet === 'yeni'); return; }
  if (d.etpimpkapat) { EP.imp = null; ciz(); return; }
  if (d.etpaktar) { epAktar(); return; }
});
document.addEventListener('submit', e => { if (e.target.id !== 'epForm') return; e.preventDefault(); e.stopImmediatePropagation(); epKaydet(false); }, true);
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'epDosya' && t.files && t.files[0]) { epDosyaAc(t.files[0]); t.value = ''; return; }
  if (!EP.imp || !EP.imp.sayfalar) return;
  if (t.dataset.etpsf != null) { EP.imp.sayfalar[+t.dataset.etpsf].dahil = t.checked; ciz(); return; }
  if (t.dataset.etpes) { const [si, k] = t.dataset.etpes.split('|'), sf = EP.imp.sayfalar[+si]; if (t.value === '') delete sf.es[k]; else sf.es[k] = +t.value; ciz(); return; }
  if (t.dataset.etpel != null) { EP.imp.sayfalar[+t.dataset.etpel].etapEl = t.value; ciz(); return; }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'epAra') { EP.ara = t.value; EP.limit = 150; clearTimeout(EP.araT); EP.araT = setTimeout(() => { if (S.sekme !== 'etap') return; const p = t.selectionStart; ciz(); const i = document.getElementById('epAra'); if (i) { i.focus(); i.setSelectionRange(p, p); } }, 250); return; }
  if ((t.id === 'etfTel' || t.id === 'etfTel2') && typeof etBicim === 'function' && !/^\+/.test(t.value)) { const son = t.selectionStart === t.value.length; t.value = etBicim(t.value); if (son) t.setSelectionRange(t.value.length, t.value.length); }
});
