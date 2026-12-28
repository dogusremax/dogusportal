/* Doğuş Cep · Kayıtlı Kıbrıs sunumu (Umut 15.12: "kıbrıs sunum yaptım deyip manuel puan alınıyordu ya. onun önüne geçmek için
   kayıtlı yapacağız. kime yaptı hangi projeyi anlattı kişi isim soy isim telefon numarası vs.").
   Kaydet › Kıbrıs sunumu: 1) müşteri ad, soyad, cep telefonu 2) anlatılan proje(ler) 3) sunumun yeri ve zamanı → 8 puan kayıtla yazılır.
   İmzalı form ve müşteri onayı yok ("gerek yok o kadar da danışmana güvenelim"). Aynı telefona 30 gün içinde ikinci kayıt açılmaz.
   Yönetici listesi (Uygulamalar › Kıbrıs sunumları, sekme 'kbyon'): yalnız Umut ve Makbule; danışman, proje, yer, zaman, kontrol sonucu.
   Umut 27.12: müşteri adı ve telefonu danışmana özel, yöneticiye gelmez (sunucu CepKayitOzel.js).
   Sunucu: danisman-takip CepKibris.js (action cepKibris; islem 'yonetici'). Veri DT tablosu "CepKibris" sayfası. */
const KB = { sec: new Set(), yer: '', gonder: false, yon: null, yonT: 0, yonYuk: false, yonHata: '', donem: 'ay', kisi: '' };
const KB_PROJE = ['D-Point', 'Four Vision Life III', 'La Casalia', 'Natulux', 'Courtyard Platinum', 'Querencia Long Beach', 'Grand Sapphire Blu', 'Bahamas Homes', 'Bahamas Homes 3', 'Aloha Beach Resort', 'Phuket Health & Wellness Resort', 'Hawaii Homes', 'Mykonos Homes', 'Pearl Island Homes', 'Ocean Life Residence', 'La Palazzo', 'Solmaris', 'Bellagio', 'Riverside Life Residence'];
const KB_YER = ['Ofiste', 'Yüz yüze (başka bir yer)', 'Zoom'];
const KB_YON_ID = ['umut', 'makbule'];
const kbYetkili = () => !!(CO() && CO().isAdmin && KB_YON_ID.includes(CO().id));
const kbVeri = () => (S.kibris || { projeler: KB_PROJE, yerler: KB_YER, kayitlar: [] });
const kbSimdi = () => { const d = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
const kbTelYaz = t => TELF(t);
const kbZamanYaz = iso => { if (!iso) return ''; const d = new Date(iso); return `${d.getDate()} ${AYLAR[d.getMonth()]} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function kbHafta(k) { return S.kayitlar.filter(x => x.k === k && x.o === 'kibris_sunum' && haftaKey(x.ts) === BU()).length; }

/* ── Kaydet › Kıbrıs sunumu ── */
function kbForm(k) {
  const V = kbVeri();
  setTimeout(kyDurum, 0);
  const adim1 = `<div class="etkisi"><label><span>Ad</span><input id="kbAd" required data-min="2" autocomplete="off" autocapitalize="words" placeholder="Ahmet"></label><label><span>Soyad</span><input id="kbSoyad" required data-min="2" autocomplete="off" autocapitalize="words" placeholder="Yılmaz"></label></div>
    <label class="ettel"><span>Cep telefonu</span><input id="kbTel" type="tel" inputmode="tel" required autocomplete="off" placeholder="0 ( 5xx ) xxx xx xx"></label>`;
  const adim2 = `<small class="kyalt">Birden fazla proje seçilebilir.</small><input id="kbProjeler" class="kbgizli" required data-min="1" tabindex="-1" aria-hidden="true" value="${esc([...KB.sec].join('|'))}">
    <div class="kycip kbcip" role="group" aria-label="Anlatılan proje">${V.projeler.map(p => `<button type="button" role="checkbox" aria-checked="${KB.sec.has(p)}" data-kbp="${esc(p)}">${esc(p)}</button>`).join('')}</div>`;
  const adim3 = `<input id="kbYer" class="kbgizli" required data-min="1" tabindex="-1" aria-hidden="true" value="${esc(KB.yer)}">
    <div class="kycip" role="radiogroup" aria-label="Sunumun yeri">${V.yerler.map(y => `<button type="button" role="radio" aria-checked="${KB.yer === y}" data-kbyer="${esc(y)}">${esc(y)}</button>`).join('')}</div>
    <label class="ettel kbzaman"><span>Ne zaman</span><input id="kbZaman" type="datetime-local" required value="${kbSimdi()}" max="${kbSimdi()}"></label>`;
  const form = `<form id="kibrisForm" class="kart form kyform" novalidate>
    <div class="kyust"><span class="kyik">🏝</span><div><h2>Kıbrıs sunumu</h2><small>Kime, hangi projeyi anlattığınızla kaydedilir; puan hemen yazılır.</small></div></div>
    ${kyAdim(1, 'Müşteri', adim1)}
    ${kyAdim(2, 'Anlatılan proje', adim2)}
    ${kyAdim(3, 'Sunumun yeri ve zamanı', adim3)}
    <button class="ana kykaydet" type="submit"><span>Kaydet</span><em>+8 puan</em></button>
    <p id="kbMesaj" class="mesaj" role="status"></p></form>`;
  const L = (V.kayitlar || []).slice(0, 6);
  const yan = `<aside class="kart kyyan"><div class="sb"><h2>Bu hafta</h2><b class="num">${kbHafta(k)}</b></div>
    <ul class="kykural"><li><b>👤 Kime anlatıldı</b><span>Müşterinin adı, soyadı ve cep telefonu olmadan Kıbrıs sunumu puan getirmez.</span></li><li><b>🔁 30 günde bir</b><span>Aynı müşteriye 30 gün içinde ikinci Kıbrıs sunumu kaydı açılmaz.</span></li><li><b>⏱ 24 saat</b><span>Kayıt, sunumdan sonraki 24 saat içinde girilmeli. Ofis ve danışman numaraları kabul edilmez.</span></li><li><b>🔒 Gizli</b><span>Müşteri bilgisi yalnız kaydeden danışmanda görünür; yönetim yalnız sayıyı ve kontrol sonucunu görür.</span></li></ul>
    <h2 class="etalt">Son Kıbrıs sunumları</h2>${L.length ? L.map(x => `<div class="etsatir"><span class="etbas" aria-hidden="true">${esc((x.ad || '?').charAt(0))}</span><div class="f"><b>${esc(x.ad)}</b><small>${esc(x.projeler)}</small></div><small class="etzaman">${esc(TRT(String(x.zaman || '').slice(0, 10)).slice(0, 5))}</small></div>`).join('') : '<p class="not">Son 30 günde kayıt yok.</p>'}</aside>`;
  return form + yan;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.kbp !== undefined) {
    if (KB.sec.has(d.kbp)) KB.sec.delete(d.kbp); else KB.sec.add(d.kbp);
    b.setAttribute('aria-checked', KB.sec.has(d.kbp)); const i = $('#kbProjeler'); if (i) i.value = [...KB.sec].join('|'); kyDurum(); return;
  }
  if (d.kbyer !== undefined) {
    KB.yer = d.kbyer; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b));
    const i = $('#kbYer'); if (i) i.value = KB.yer; kyDurum(); return;
  }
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
  const v = { ad: $('#kbAd').value.trim(), soyad: $('#kbSoyad').value.trim(), tel: $('#kbTel').value, projeler: [...KB.sec], yer: KB.yer, zaman: $('#kbZaman').value };
  if (v.ad.length < 2 || v.soyad.length < 2) return yaz('Müşterinin adı ve soyadı gerekli.');
  if (String(v.tel).replace(/\D/g, '').replace(/^90(?=\d{10}$)/, '').replace(/^0/, '').length !== 10) return yaz('Cep telefonu 10 haneli olmalı (0 ( 5xx ) xxx xx xx).');
  { const h = typeof kfTelHata === 'function' ? kfTelHata(v.tel, v.ad + ' ' + v.soyad) : ''; if (h) return yaz('Telefon: ' + h + '.'); }   // ortak kimlik filtresi (16.12)
  if (!v.projeler.length) return yaz('Anlatılan projeyi seçin.');
  if (!v.yer) return yaz('Sunumun nerede yapıldığını seçin.');
  const z = new Date(v.zaman); if (isNaN(z)) return yaz('Sunumun zamanını seçin.');
  KB.gonder = true; const btn = f.querySelector('button[type=submit]'); btn.disabled = true; yaz('Kaydediliyor…', 1);
  try {
    const r = await pfApi('cepKibris', { ...v, zaman: z.toISOString() });
    if (!r || !r.success) { yaz((r && r.error) || 'Kaydedilemedi.'); return; }
    const V = kbVeri(); V.kayitlar = [{ k: r.k, ad: r.ad + ' ' + v.soyad, tel: r.tel, projeler: r.projeler.join(', '), zaman: z.toISOString(), durum: 'onaylandı' }, ...(V.kayitlar || [])]; S.kibris = V;
    KB.sec.clear(); KB.yer = '';
    S.kayitlar.push({ id: 'kb_' + Date.now(), k: CO().id, t: 'kibris', o: 'kibris_sunum', ts: new Date().toISOString(), mulk: 'Kıbrıs: ' + v.ad + ' ' + v.soyad.charAt(0) + '.' });
    ciz(); yaz('✓ Kaydedildi, 8 puan hesabınıza yazıldı.', 1);
    veriAl().then(() => yaz('✓ Kaydedildi, 8 puan hesabınıza yazıldı.', 1)).catch(() => {});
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
    <div class="mthbas"><div><small>Kıbrıs · RE/MAX Doğuş</small><h1>Kıbrıs sunumları</h1><p class="mtnob">Danışmanların kayıtlı sunumları: hangi proje, nerede, bilgiler doğru mu</p></div>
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
