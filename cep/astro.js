/* Doğuş Cep · Astroloğum (Umut 16.12: "danışman koçu yanına bir de Astroloğum ekle; astroloji hakkında cevaplar versin,
   tüm danışmanların doğum tarihlerini ona öğret").
   Eğlence amaçlı astroloji sohbeti. Burç ofisin doğum günü kaydından (OfisTakvim) sunucuda hesaplanır.
   Yükselen ve Ay için doğum yılı/saati/ili yalnız bu telefonda saklanır, her istekte gönderilir, sunucuda tutulmaz.
   Sınırlar: iş kararı ve performans astrolojiye bağlanmaz (Danışman Koçu'na yönlendirir), moral konuları
   Psikoloğum'a; başkalarının yalnız burç adı konuşulur, tarih/yaş verilmez. Sohbet yalnız telefonda durur.
   Sunucu: dogus-whatsapp-service Astro.js (action astrogum). */
const AS_V = 'cep_astro_v1';
const AS = { formHata: '', m: null, t: 0, yuk: false, hata: '', kalan: null, h: null, hYuk: false, dogum: null, form: false };
const AS_BASLA = ['Bugün yıldızlar ne diyor?', 'Bu haftam nasıl geçecek?', 'Burcumun güçlü yönleri neler?', 'Yükselenim ne anlatıyor?', 'Ekipte hangi burçlar var, uyumum nasıl?', 'Bugün şanslı rengim ne?'];
const AS_SEMBOL = { 'Koç': '♈', 'Boğa': '♉', 'İkizler': '♊', 'Yengeç': '♋', 'Aslan': '♌', 'Başak': '♍', 'Terazi': '♎', 'Akrep': '♏', 'Yay': '♐', 'Oğlak': '♑', 'Kova': '♒', 'Balık': '♓' };
const AS_ELEMENT = { 'Koç': 'Ateş', 'Aslan': 'Ateş', 'Yay': 'Ateş', 'Boğa': 'Toprak', 'Başak': 'Toprak', 'Oğlak': 'Toprak', 'İkizler': 'Hava', 'Terazi': 'Hava', 'Kova': 'Hava', 'Yengeç': 'Su', 'Akrep': 'Su', 'Balık': 'Su' };
const AS_IL = ['İstanbul', 'Ankara', 'İzmir', 'Adana', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Antalya', 'Aydın', 'Balıkesir', 'Batman', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çorum', 'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzurum', 'Eskişehir', 'Gaziantep', 'Hatay', 'Isparta', 'Kahramanmaraş', 'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Mardin', 'Mersin', 'Muğla', 'Nevşehir', 'Niğde', 'Ordu', 'Rize', 'Sakarya', 'Samsun', 'Sinop', 'Sivas', 'Şanlıurfa', 'Tekirdağ', 'Tokat', 'Trabzon', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak', 'Lefkoşa', 'Girne', 'Gazimağusa'];
const AS_IK = {
  yildiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><path d="M17 3l.7 1.8L19.5 5.5l-1.8.7L17 8l-.7-1.8-1.8-.7 1.8-.7zM21 9l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4z"/></svg>',
  gonder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>',
  kilit: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  bilgi: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h0"/></svg>',
  dkoc: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M17.5 6.5L21 3M18 3h3v3"/></svg>',
  kalp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M12 13.2s-3-1.8-3-3.6A1.6 1.6 0 0 1 12 8.8a1.6 1.6 0 0 1 3 .8c0 1.8-3 3.6-3 3.6z"/></svg>'
};

function asOnbellek() {
  AS.m = [];
  try { const c = JSON.parse(localStorage.getItem(AS_V)); if (c && CO() && c.id === CO().id) { AS.m = c.m || []; AS.t = c.t || 0; AS.dogum = c.dogum || null; AS.h = c.h || null; } } catch (e) {}
}
function asSakla() { try { localStorage.setItem(AS_V, JSON.stringify({ id: CO().id, m: (AS.m || []).slice(-60), t: AS.t, dogum: AS.dogum, h: AS.h })); } catch (e) {} }

async function asApi(v) {
  const r = await fetch(TK_OFIS_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: 'astrogum', cep: CO().token, dogum: AS.dogum }, v)) });
  return r.json();
}
async function asHaritaYukle(zorla) {
  if (AS.hYuk || (AS.h && !zorla && Date.now() - (AS.h.t || 0) < 6 * 3600e3)) return;
  AS.hYuk = true;
  try { const r = await asApi({ islem: 'harita' }); if (r && r.ok) { AS.h = Object.assign(r.harita || {}, { t: Date.now() }); asSakla(); } } catch (e) {}
  AS.hYuk = false; if (S.sekme === 'astro') ciz();
}
async function asGonder(metin) {
  metin = String(metin || '').trim();
  if (AS.yuk || (!metin && AS.m.length)) return;
  if (metin) AS.m.push({ rol: 'ben', metin, ts: Date.now() });
  AS.t = Date.now(); AS.yuk = true; AS.hata = ''; asSakla(); asAkisYenile();
  try {
    const r = await asApi({ islem: 'sohbet', mesajlar: AS.m.map(x => ({ rol: x.rol, metin: x.metin })) });
    if (r && r.ok) { AS.m.push({ rol: 'astro', metin: r.metin, ts: Date.now(), koc: !!r.koc, psiko: !!r.psiko }); AS.kalan = r.kalan; if (r.harita) AS.h = Object.assign(r.harita, { t: Date.now() }); }
    else AS.hata = (r && r.error) || 'Şu an cevap gelmedi, rica etsem birazdan tekrar dener misiniz?';
  } catch (e) { AS.hata = navigator.onLine ? 'Bağlantı kurulamadı, birazdan tekrar deneyebilirsiniz.' : 'İnternet yok. Bağlantı gelince yeniden deneyebilirsiniz.'; }
  AS.yuk = false; AS.t = Date.now(); asSakla(); asAkisYenile();
}

/* ---- görünüm ---- */
const asParagraf = t => esc(t).split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
function asBalon(x, i, L) {
  if (x.rol !== 'astro') return `<div class="mkb ben"><div class="mkic">${asParagraf(x.metin)}</div></div>`;
  const son = i === L.length - 1;
  const yon = son && (x.koc || x.psiko) ? `<div class="mkyonlar">${x.koc ? `<button type="button" class="mkyon" data-ac="dkoc">${AS_IK.dkoc}<span><b>Danışman Koçu ile konuş</b><small>Plan, yapılacaklar, iş kararları</small></span></button>` : ''}${x.psiko ? `<button type="button" class="mkyon asyonp" data-ac="moral">${AS_IK.kalp}<span><b>Psikoloğum'u aç</b><small>Moral ve duygular için, gizli</small></span></button>` : ''}</div>` : '';
  return `<div class="mkb koc"><span class="mkav asav">${AS_IK.yildiz}</span><div class="mkic">${asParagraf(x.metin)}</div></div>${yon}`;
}
function asAkis() {
  const h = AS.h || {}, ilk = CO() && String(CO().name || '').split(/\s+/)[0];
  const burc = h.gunes ? `${h.gunes} burcu olarak` : '';
  const karsila = `<div class="mkb koc"><span class="mkav asav">${AS_IK.yildiz}</span><div class="mkic"><p>Merhaba${ilk ? ' ' + esc(ilk) : ''}! Ben Astroloğum. ${burc ? esc(burc) + ' yıldızlarınıza birlikte bakalım mı?' : 'Burcunuzu, yükseleninizi, haftanızı birlikte konuşalım mı?'}</p><p>Aklınıza takılan her şeyi sorabilirsiniz; tek ricam, büyük kararları yıldızlara değil kendinize bırakmanız.</p></div></div>`;
  const basla = !AS.m.length ? `<div class="mkbasla asbasla">${AS_BASLA.map(s => `<button type="button" data-asbasla="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : '';
  const yaziyor = AS.yuk ? `<div class="mkb koc"><span class="mkav asav">${AS_IK.yildiz}</span><div class="mkic mkyaz" aria-label="Yazıyor"><i></i><i></i><i></i></div></div>` : '';
  const hata = AS.hata ? `<p class="mkhata">${esc(AS.hata)} <button type="button" class="link" data-astekrar="1">Tekrar dene</button></p>` : '';
  return karsila + AS.m.map(asBalon).join('') + yaziyor + hata + basla;
}
function asAkisYenile() {
  const a = document.getElementById('asAkis'); if (!a) return;
  a.innerHTML = asAkis();
  const g = document.getElementById('asGit'); if (g) g.disabled = AS.yuk;
  sifirDugme('[data-astemiz]', AS.m.length, AS.yuk);
  const hk = document.getElementById('asHarita'); if (hk) hk.innerHTML = asHaritaIc();
  a.scrollTop = a.scrollHeight;
  if (window.innerWidth < 1100) { const y = document.getElementById('asYaz'); if (y && AS.m.length) y.scrollIntoView({ block: 'end', behavior: 'smooth' }); }
}
function asHaritaIc() {
  const h = AS.h;
  if (!h) return `<p class="asnot">${AS.hYuk ? 'Yıldız haritanız hazırlanıyor…' : 'Haritanız yükleniyor…'}</p>`;
  if (!h.gunes) return `<p class="asnot">Doğum gününüz ofis kaydında görünmüyor. Ofise iletirseniz burcunuz otomatik gelir; o zamana kadar sohbette burcunuzu yazabilirsiniz.</p>`;
  const satir = (et, b) => `<div class="ashk"><small>${et}</small>${b ? `<b><i>${AS_SEMBOL[b] || ''}\uFE0E</i>${esc(b)}</b><em>${AS_ELEMENT[b]}</em>` : '<b class="yok">Hesaplanmadı</b><em></em>'}</div>`;
  return `<div class="ashg">${satir('Güneş', h.gunes)}${satir('Yükselen', h.yukselen)}${satir('Ay', h.ayBurcu)}</div>${h.sinirda ? `<p class="asnot">${h.sinirda === 'yukselen' ? 'Yükselen' : 'Ay'} iki burcun sınırında; doğum saatinde birkaç dakikalık fark sonucu değiştirebilir.</p>` : ''}`;
}
function asForm() {
  const d = AS.dogum || {};
  if (!AS.form) return `<button type="button" class="link asformac" data-asform="1">${AS.dogum ? 'Doğum saati ve yerini düzenle' : 'Yükselenimi ve Ay burcumu hesapla'}</button>`;
  return `<form class="asform" id="asForm" autocomplete="off">
    <p>Doğum gününüz ofis kaydından geliyor. Yükselen ve Ay için yıl, saat ve doğduğunuz il gerekiyor. Bu bilgiler yalnız bu telefonda kalır.</p>
    <div class="asfs"><label><span>Doğum yılı</span><input id="asYil" type="number" inputmode="numeric" min="1930" max="2010" placeholder="1988" value="${esc(d.yil || '')}"></label>
    <label><span>Saat</span><input id="asSaat" type="time" value="${esc(d.saat || '')}"></label></div>
    <label><span>Doğum yeri</span><select id="asIl">${AS_IL.map(i => `<option${(d.il || 'İstanbul') === i ? ' selected' : ''}>${esc(i)}</option>`).join('')}</select></label>
    ${AS.formHata ? `<p class="mkhata ashata">${esc(AS.formHata)}</p>` : ''}<div class="asfb"><button type="submit" class="ana">Hesapla</button><button type="button" class="link" data-asform="0">Vazgeç</button>${AS.dogum ? '<button type="button" class="link" data-assil="1">Bilgileri sil</button>' : ''}</div>
  </form>`;
}
function vAstro() {
  const geri = `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>`;
  if (S.goz) return geri + `<header class="ust"><div><h1>Astroloğum</h1></div></header><section class="kart"><p class="not">Astroloğum sohbetleri kişiye özeldir; danışman gözüyle bakarken gösterilmez.</p></section>`;
  if (!AS.m) asOnbellek();
  asHaritaYukle();
  Promise.resolve().then(() => { const a = document.getElementById('asAkis'); if (a) a.scrollTop = a.scrollHeight; });
  const tanit = `<section class="kart bvip mktan astan">
      <span class="mktanik">${AS_IK.yildiz}</span>
      <div><h2>Yıldızlar ne diyor?</h2>
      <p>Burcunuz, yükseleniniz, haftanızın enerjisi ve burç uyumu. Keyifli bir mola için Astroloğum'a sorabilirsiniz.</p>
      <div id="asHarita">${asHaritaIc()}</div>
      ${asForm()}
      <ul class="mkgiz asgiz"><li>${AS_IK.bilgi}<span>Eğlence amaçlıdır. İş kararları, kapanış ve performans yıldızlara bağlanmaz; onlar için Danışman Koçu var.</span></li><li>${AS_IK.kilit}<span>Sohbet yalnız bu telefonda durur. Ekip arkadaşlarınızın yalnız burcu konuşulur, doğum tarihleri paylaşılmaz.</span></li></ul></div>
    </section>`;
  const sohbet = `<section class="kart mksoh assoh">
      <div class="mkust"><span class="mkav asav">${AS_IK.yildiz}</span><div><b>Astroloğum</b><small>Eğlence amaçlı astroloji sohbeti</small></div>${'<button type="button" class="mksifir" data-astemiz="1" aria-label="Sohbeti sıfırla"' + (AS.m.length ? '' : ' disabled title="Sohbet henüz boş"') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg><span>Sohbeti sıfırla</span></button>'}</div>
      <div class="mkakis asakis" id="asAkis" aria-live="polite">${asAkis()}</div>
      <form class="mkyaz" id="asYaz" autocomplete="off"><textarea id="asMetin" rows="1" placeholder="Yıldızlara sorun…" aria-label="Mesajınız" maxlength="1500"></textarea><button class="mkgit asgit" id="asGit" type="submit" aria-label="Gönder"${AS.yuk ? ' disabled' : ''}>${AS_IK.gonder}</button></form>
    </section>`;
  return geri + `<header class="ust"><div><div class="alt">Eğlence amaçlı</div><h1>Astroloğum</h1></div></header>
    <div class="mkduzen asduzen${AS.m.length ? ' dolu' : ''}"><div class="mksol">${tanit}</div><div class="mksag">${sohbet}</div></div>`;
}

/* ---- olaylar ---- */
document.addEventListener('click', e => {
  if (S.sekme !== 'astro') return;
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.asbasla) { asGonder(d.asbasla); return; }
  if (d.asform) { AS.form = d.asform === '1'; ciz(); return; }
  if (d.assil) { AS.dogum = null; AS.form = false; if (AS.h) { delete AS.h.yukselen; delete AS.h.ayBurcu; delete AS.h.sinirda; } asSakla(); ciz(); return; }
  if (d.astekrar) { AS.hata = ''; const son = AS.m[AS.m.length - 1]; if (son && son.rol === 'ben') { AS.m.pop(); asGonder(son.metin); } else asGonder(''); return; }
  if (d.astemiz) { if (AS.yuk || !confirm('Sohbet sıfırlansın mı? Mesajlar bu cihazdan silinir.')) return; AS.m = []; AS.hata = ''; asSakla(); ciz(); }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'asForm') {
    e.preventDefault(); e.stopImmediatePropagation();
    const yil = +document.getElementById('asYil').value, saat = document.getElementById('asSaat').value, il = document.getElementById('asIl').value;
    if (!(yil >= 1930 && yil <= 2010) || !/^\d{1,2}:\d{2}$/.test(saat)) { AS.formHata = 'Rica etsem doğum yılını (1930-2010) ve saatini yazar mısınız?'; ciz(); return; }
    AS.formHata = '';
    AS.dogum = { yil, saat, il }; AS.form = false; asSakla(); asHaritaYukle(true); ciz(); return;
  }
  if (e.target.id !== 'asYaz') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const t = document.getElementById('asMetin'); const v = t.value; if (!v.trim()) return;
  t.value = ''; t.style.height = ''; asGonder(v);
}, true);
document.addEventListener('keydown', e => {
  if (e.target.id !== 'asMetin' || e.key !== 'Enter' || e.shiftKey || e.isComposing || window.innerWidth < 700) return;
  e.preventDefault(); document.getElementById('asYaz').requestSubmit();
});
document.addEventListener('input', e => {
  if (e.target.id === 'asMetin') { const t = e.target; t.style.height = 'auto'; t.style.height = Math.min(160, t.scrollHeight) + 'px'; }
});
