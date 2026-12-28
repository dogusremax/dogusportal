/* Doğuş Cep · Kayıtlı Kıbrıs sunumu (Umut 15.12: "kıbrıs sunum yaptım deyip manuel puan alınıyordu ya. onun önüne geçmek için
   kayıtlı yapacağız. kime yaptı hangi projeyi anlattı kişi isim soy isim telefon numarası vs.").
   Kaydet › Kıbrıs sunumu: 1) müşteri ad, soyad, cep telefonu 2) anlatılan proje(ler) 3) not ve hatırlatma (isteğe bağlı) → 8 puan kayıtla yazılır.
   İmzalı form ve müşteri onayı yok ("gerek yok o kadar da danışmana güvenelim"). Aynı telefona 30 gün içinde ikinci kayıt açılmaz.
   Yönetici listesi (Uygulamalar › Kıbrıs sunumları, sekme 'kbyon'): yalnız Umut ve Makbule; danışman, proje, yer, zaman, kontrol sonucu.
   Umut 27.12: müşteri adı ve telefonu danışmana özel, yöneticiye gelmez (sunucu CepKayitOzel.js).
   Sunucu: danisman-takip CepKibris.js (action cepKibris; islem 'yonetici'). Veri DT tablosu "CepKibris" sayfası. */
const KB = { sec: new Set(), gonder: false, yon: null, yonT: 0, yonYuk: false, yonHata: '', donem: 'ay', kisi: '' };
const KB_PROJE = ['D-Point', 'Four Vision Life III', 'La Casalia', 'Natulux', 'Courtyard Platinum', 'Querencia Long Beach', 'Grand Sapphire Blu', 'Bahamas Homes', 'Bahamas Homes 3', 'Aloha Beach Resort', 'Phuket Health & Wellness Resort', 'Hawaii Homes', 'Mykonos Homes', 'Pearl Island Homes', 'Ocean Life Residence', 'La Palazzo', 'Solmaris', 'Bellagio', 'Riverside Life Residence'];
const KB_YON_ID = ['umut', 'makbule'];
const kbYetkili = () => !!(CO() && CO().isAdmin && KB_YON_ID.includes(CO().id));
const kbVeri = () => (S.kibris || { projeler: KB_PROJE, kayitlar: [] });
const kbTelYaz = t => TELF(t);
const kbZamanYaz = iso => { if (!iso) return ''; const d = new Date(iso); return `${d.getDate()} ${AYLAR[d.getMonth()]} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function kbHafta(k) { return S.kayitlar.filter(x => x.k === k && x.o === 'kibris_sunum' && haftaKey(x.ts) === BU()).length; }

/* ── Kaydet › Kıbrıs sunumu ── */
/* Umut 28.12: Sunum'daki kısa form (sunum.js). Proje açılan menüden seçilir, birden fazlası eklenebilir; yer sorulmaz, zaman kayıt anıdır. */
function kbProjeIc() {
  const P = kbVeri().projeler;
  return `<input id="kbProjeler" class="kbgizli" required data-min="1" tabindex="-1" aria-hidden="true" value="${esc([...KB.sec].join('|'))}">
    ${KB.sec.size ? `<div class="kbsecili">${[...KB.sec].map(p => `<span>${esc(p)}<button type="button" data-kbsil="${esc(p)}" aria-label="${esc(p)} projesini çıkar">×</button></span>`).join('')}</div>` : ''}
    <select id="kbProje" aria-label="Anlatılan proje"><option value="">${KB.sec.size ? 'Başka proje ekle' : 'Proje seçin'}</option>${P.filter(p => !KB.sec.has(p)).map(p => `<option>${esc(p)}</option>`).join('')}</select>`;
}
const kbProjeCiz = () => { const el = $('#kbProjeAlan'); if (el) el.innerHTML = kbProjeIc(); kyDurum(); };
function kbForm(k) {
  setTimeout(kyDurum, 0);
  const form = `<form id="kibrisForm" class="kart form kyform snsade" novalidate>
    ${snKisiAlan('Müşteri', 'kb')}
    ${snAlan('Anlatılan proje', `<div id="kbProjeAlan" class="kbprojealan">${kbProjeIc()}</div>`)}
    ${snNotAlan('kb')}
    <button class="ana kykaydet" type="submit"><span>Kaydet</span><em>+8 puan</em></button>
    <p id="kbMesaj" class="mesaj" role="status"></p>
    <p class="snozel"><span aria-hidden="true">🔒</span> Kişi ve telefonu yalnız siz görebilirsiniz.</p></form>`;
  const L = (kbVeri().kayitlar || []).slice(0, 6);
  const son = L.length ? `<details class="bgrup snson" data-bgrup="kbson"${BG_ACIK.kbson ? ' open' : ''}><summary><span class="f"><b>Son Kıbrıs sunumları</b><small>Bu hafta ${kbHafta(k)}</small></span><i class="bgok" aria-hidden="true"></i></summary><div class="snsonl">${L.map(x => `<div class="etsatir"><span class="etbas" aria-hidden="true">${esc((x.ad || '?').charAt(0))}</span><div class="f"><b>${esc(x.ad)}</b><small>${esc(x.projeler)}</small></div><small class="etzaman">${esc(TRT(String(x.zaman || '').slice(0, 10)).slice(0, 5))}</small></div>`).join('')}</div></details>` : '';
  return form + son;
}
document.addEventListener('change', e => { if (e.target.id === 'kbProje' && e.target.value) { KB.sec.add(e.target.value); kbProjeCiz(); } });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.kbsil !== undefined) { KB.sec.delete(d.kbsil); kbProjeCiz(); return; }
  if (d.kbdonem) { KB.donem = d.kbdonem; ciz(); return; }
  if (d.kbkisi !== undefined) { KB.kisi = d.kbkisi; ciz(); return; }
  if (d.kbyenile) { kbYonYukle(true); return; }
});
document.addEventListener('input', e => { if (e.target.id === 'kbTel' && typeof etBicim === 'function') { const p = e.target.selectionStart === e.target.value.length; e.target.value = etBicim(e.target.value); if (p) e.target.setSelectionRange(e.target.value.length, e.target.value.length); } });
document.addEventListener('submit', async e => {
  const f = e.target; if (f.id !== 'kibrisForm') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const yaz = (t, iyi) => { const m = $('#kbMesaj'); if (m) { m.textContent = t; m.className = 'mesaj ' + (iyi ? 'iyi' : 'hata'); } };
  if (S.goz) return yaz('Önizleme: danışman gözüyle bakarken kayıt yapılmaz.');
  if (KB.gonder) return;
  const v = { ...snAyir('kb'), projeler: [...KB.sec], not: $('#kbNot').value.trim(), ...etHatOku() };
  if (etHatGecti(v)) return yaz(ET_GECTI);
  if (v.ad.length < 2 || v.soyad.length < 2) return yaz('Müşterinin adı ve soyadı birlikte gerekli.');
  if (String(v.tel).replace(/\D/g, '').replace(/^90(?=\d{10}$)/, '').replace(/^0/, '').length !== 10) return yaz('Cep telefonu 10 haneli olmalı (0 ( 5xx ) xxx xx xx).');
  { const h = typeof kfTelHata === 'function' ? kfTelHata(v.tel, v.ad + ' ' + v.soyad) : ''; if (h) return yaz('Telefon: ' + h + '.'); }   // ortak kimlik filtresi (16.12)
  if (!v.projeler.length) return yaz('Anlatılan projeyi seçin.');
  KB.gonder = true; const btn = f.querySelector('button[type=submit]'); btn.disabled = true; yaz('Kaydediliyor…', 1);
  try {
    const r = await pfApi('cepKibris', v);
    if (!r || !r.success) { yaz((r && r.error) || 'Kaydedilemedi.'); return; }
    const V = kbVeri(); V.kayitlar = [{ k: r.k, ad: r.ad + ' ' + v.soyad, tel: r.tel, projeler: r.projeler.join(', '), zaman: new Date().toISOString(), durum: 'onaylandı' }, ...(V.kayitlar || [])]; S.kibris = V;
    KB.sec.clear();
    S.kayitlar.push({ id: 'kb_' + Date.now(), k: CO().id, t: 'kibris', o: 'kibris_sunum', ts: new Date().toISOString(), mulk: 'Kıbrıs: ' + v.ad + ' ' + v.soyad.charAt(0) + '.' });
    const ok = '✓ Kaydedildi, 8 puan hesabınıza yazıldı.' + (r.takvim ? ' Hatırlatma Takvimim\'e eklendi.' : '');
    if (r.takvim) tkYukle(true);
    ciz(); yaz(ok, 1);
    veriAl().then(() => yaz(ok, 1)).catch(() => {});
  } catch (x) { yaz('Bağlantı hatası, tekrar deneyin.'); }
  finally { KB.gonder = false; const b2 = $('#kibrisForm button[type=submit]'); if (b2) b2.disabled = false; }
}, true);

/* ── Yönetici: Kıbrıs sunumları listesi (yalnız Umut ve Makbule) ── */
async function kbYonYukle(zorla) {
  if (!kbYetkili() || S.goz || KB.yonYuk) return;
  if (!zorla && KB.yon && Date.now() - KB.yonT < 60000) return;
  KB.yonYuk = true; if (zorla) ciz();
  try { const r = await pfApi('cepKibris', { islem: 'yonetici' }); if (r && r.success) { KB.yon = r.liste || []; KB.yonT = Date.now(); KB.yonHata = ''; } else KB.yonHata = (r && r.error) || 'Liste alınamadı.'; }
  catch (e) { KB.yonHata = 'Bağlantı hatası, yenileyin.'; }
  KB.yonYuk = false; if (S.sekme === 'kbyon') ciz();
}
/* Doğruluk sonucu (kişi bilgisi içermez): '' = doğrulandı. Sunum kayıtları ekranı da kullanır. */
const kbKontrol = x => x.kontrol ? `<div class="kbkont dik"><span class="pill turuncu">⚠ Kontrol gerekli</span><small>${esc(x.kontrol)}</small></div>` : '<div class="kbkont"><span class="pill yesil">✓ Doğrulandı</span></div>';
const kbOzelNot = '<p class="not kbozel">🔒 Kişi adı, telefon ve adres yalnız kaydı giren danışmanda görünür. Sistem numaranın ve adın geçerliliğini, aynı numaranın farklı adla girilip girilmediğini kontrol eder.</p>';
function vKibrisYon() {
  if (!kbYetkili() || S.goz) return `<header class="ust"><div><h1>Kıbrıs sunumları</h1></div></header><section class="kart"><p class="not">Bu liste yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  if (!KB.yon && !KB.yonYuk && !KB.yonHata) setTimeout(kbYonYukle, 0);
  const T = KB.yon || [], wk = BU(), ay = new Date().toISOString().slice(0, 7);
  const donemde = x => KB.donem === 'hafta' ? haftaKey(x.zaman) === wk : KB.donem === 'ay' ? String(x.zaman).slice(0, 7) === ay : true;
  const D = T.filter(donemde), L = D.filter(x => !KB.kisi || x.d === KB.kisi);
  const say = {}; D.forEach(x => String(x.projeler).split(', ').forEach(p => { if (p) say[p] = (say[p] || 0) + 1; }));
  const enCok = Object.entries(say).sort((a, b) => b[1] - a[1])[0];
  const kisiSay = {}; D.forEach(x => { kisiSay[x.d] = (kisiSay[x.d] || 0) + 1; });
  const kisiler = Object.keys(kisiSay).sort((a, b) => kisiSay[b] - kisiSay[a]);
  const kutu = [[T.filter(x => haftaKey(x.zaman) === wk).length, 'Bu hafta'], [T.filter(x => String(x.zaman).slice(0, 7) === ay).length, 'Bu ay'], [T.length, 'Toplam'], [enCok ? esc(enCok[0]) : '–', enCok ? `En çok anlatılan · ${enCok[1]}` : 'En çok anlatılan']];
  const hero = `<section class="kart mthero bvip kbhero">
    <div class="mthbas"><div><small>Kıbrıs · RE/MAX Doğuş</small><h1>Kıbrıs sunumları</h1><p class="mtnob">Danışmanların kayıtlı sunumları: hangi proje, bilgiler doğru mu</p></div>
    <button class="mtyen${KB.yonYuk ? ' don' : ''}" data-kbyenile="1" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
    ${KB.yon ? `<div class="mthsay kbsay">${kutu.map(([n, a], i) => `<div${i === 3 ? ' class="kbproj"' : ''}><b>${n}</b><span>${a}</span></div>`).join('')}</div>` : '<div class="mthsay iskelet"><i></i><i></i></div>'}
    ${KB.yonHata ? `<p class="mthata">${esc(KB.yonHata)}</p>` : ''}</section>`;
  const seg = `<nav class="mtseg kbseg" role="tablist">${[['hafta', 'Bu hafta'], ['ay', 'Bu ay'], ['tum', 'Tümü']].map(([id, ad]) => `<button role="tab" data-kbdonem="${id}" aria-selected="${KB.donem === id}"><span>${ad}</span></button>`).join('')}</nav>`;
  const filtre = kisiler.length > 1 ? `<div class="kycip kbkisi"><button type="button" role="radio" aria-checked="${!KB.kisi}" data-kbkisi="">Tümü <em>${D.length}</em></button>${kisiler.map(k => `<button type="button" role="radio" aria-checked="${KB.kisi === k}" data-kbkisi="${esc(k)}">${esc(KISA(k))} <em>${kisiSay[k]}</em></button>`).join('')}</div>` : '';
  const satir = x => `<div class="kbysat"><div class="kbykim">${FOTO(x.d)}<div class="f"><b>${esc(KISA(x.d))}</b><small>${esc(kbZamanYaz(x.zaman))}</small></div></div>
    ${kbKontrol(x)}
    <div class="kbyproje">${String(x.projeler || '').split(', ').filter(Boolean).map(p => `<span class="pill mavi">${esc(p)}</span>`).join('')}</div>
    <div class="kbyyer"><span class="pill">${esc(x.yer || '')}</span></div></div>`;
  const liste = !KB.yon ? '<section class="kart"><div class="iskelet"><i></i><i></i><i class="h"></i></div></section>'
    : `<section class="kart kbyliste"><div class="sb"><h2>${KB.kisi ? esc(KISI[KB.kisi] || KB.kisi) : 'Kayıtlar'}</h2><b class="num">${L.length}</b></div>
      <div class="kbybas" aria-hidden="true"><span>Danışman · zaman</span><span>Bilgi kontrolü</span><span>Anlatılan proje</span><span>Yer</span></div>
      ${L.length ? L.map(satir).join('') : `<p class="not">${T.length ? 'Bu dönemde kayıt yok.' : 'Henüz kayıtlı Kıbrıs sunumu yok. Danışmanlar Kaydet › Kıbrıs sunumu formundan girdikçe burada görünür.'}</p>`}${kbOzelNot}</section>`;
  return hero + seg + filtre + liste;
}
