/* Doğuş Cep · Sahibinden Kartım (Umut 20.12): danışmanın sahibinden ilan açıklamasına koyduğu kartı, görsel adresi,
   Emlak Konut Yeni Fikirtepe kiralık/satılık kategori linkleri ve kendi kendine oynayan 6 adımlık tarif.
   Kart dosyaları /assets/sahibinden-kart/<id>.png (portal sayfası sahibinden-kartim.html ile aynı). Yönetici danışman seçer. */
const SK = { kim: '', kop: '' };
const SK_SURUM = '7', SK_KAMU = 'https://dogusportal.com/assets/sahibinden-kart/';
const SK_KISI = ['ozlem_varol', 'gamze', 'irem', 'aysegul_alpay', 'aysun', 'orhan', 'evsen', 'gizem', 'ismet'];
const SK_AD = { ozlem_varol: 'Özlem', gamze: 'Gamze', irem: 'İrem', aysegul_alpay: 'Ayşegül', aysun: 'Aysun', orhan: 'Orhan', evsen: 'Evşen', gizem: 'Gizem', ismet: 'İsmet' };
const SK_LINK = [['kir', 'Kiralık ilan için', 'https://remaxdogus.sahibinden.com/?storeCategory=356296'], ['sat', 'Satılık ilan için', 'https://remaxdogus.sahibinden.com/?storeCategory=356297']];
const SK_ADIM = [
  'Bu ekranda <b>Adresi kopyala</b>\'ya basın.',
  'sahibinden\'de <b>İlanı Düzenle</b>, açıklamanın en altına geçin. <b>Görsel ekle</b> simgesine basın, adresi yapıştırın, <b>Tamam</b>.',
  'Kart açıklamaya gelir.',
  'Kartı seçin: kartın hemen <b>sağına</b> tıklayın, sonra <b>Shift + sol ok</b>\'a basın. Kart mavi seçili olur.',
  'Bu ekranda ilana uyan linki kopyalayın (<b>kiralık</b> ya da <b>satılık</b>). <b>Bağlantı ekle</b> simgesine basın, yapıştırın, <b>Tamam</b>.',
  'İlanı kaydedin. Müşteri karta dokununca ilgili Emlak Konut ilanlarına gider.'
];
const SK_ZINCIR = '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>';
(function () {
  if (document.getElementById('skStil')) return;
  const s = document.createElement('style'); s.id = 'skStil';
  s.textContent = `
.skkart{align-items:center}.skkart img.kartg{display:block;width:100%;max-width:300px;height:auto;border-radius:6px;box-shadow:0 6px 18px rgba(14,27,51,.12);background:#EEF2F9}
.skadr{display:flex;flex-direction:column;gap:8px;width:100%}
.skadr code{display:block;background:#F0F3F9;border:1px solid #DCE3EF;border-radius:12px;padding:10px 12px;font:500 12px ui-monospace,Menlo,monospace;color:#0E1B33;word-break:break-all}
.skadr .ana{width:100%}.skadr .ana.tamam,.sklink .ana.tamam{background:#1F7A4D!important;box-shadow:none}
.skadr a.indir{font-size:13px;font-weight:700;color:var(--mavi);text-decoration:none;align-self:center}
.sklink{display:flex;flex-direction:column;gap:6px;padding-top:10px;border-top:1px solid #E7ECF4}.sklink:first-of-type{border-top:0;padding-top:0}
.sklink b{font-size:14px}.sklink .ana{width:100%}
.sksec{display:flex;gap:8px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none}.sksec::-webkit-scrollbar{display:none}
.sksec button{flex:none;display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;padding:0;font:600 11px var(--font,Inter);color:#53607A;cursor:pointer;width:62px}
.sksec button .foto,.sksec button img{width:48px;height:48px;border-radius:50%;object-fit:cover;outline:2px solid transparent;outline-offset:2px}
.sksec button[aria-pressed="true"]{color:var(--mavi)}.sksec button[aria-pressed="true"] img{outline-color:var(--mavi)}
.sksahne{position:relative;border-radius:16px;overflow:hidden;background:#EEF2F9;height:300px;user-select:none}
.sked{position:absolute;inset:10px;background:#fff;border:1px solid #DCE3EF;border-radius:10px;display:flex;flex-direction:column;overflow:hidden}
.sked .arac{display:flex;gap:3px;padding:6px 8px;border-bottom:1px solid #E7ECF4;background:#F7F9FC;align-items:center}
.sked .arac i{font-style:normal;width:28px;height:26px;border-radius:6px;display:flex;align-items:center;justify-content:center;font:800 12px Inter,sans-serif;color:#3A4356;transition:background .2s,box-shadow .2s}
.sked .arac i svg{width:17px;height:17px;fill:none;stroke:#3A4356;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.sked .arac i.yan{background:#E6EDFD;box-shadow:0 0 0 2px var(--mavi)}
.sked .arac em{margin-left:auto;font:700 10px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#8A94A8;font-style:normal}
.sked .gv{flex:1;padding:9px 11px;font-size:11.5px;line-height:1.5;color:#3A4356}
.sked .cz{height:6px;background:#E7ECF4;border-radius:4px;margin:5px 0}
.skdk{display:inline-block;position:relative;vertical-align:bottom;margin-top:3px;opacity:0;transform:scale(.92);transition:opacity .4s,transform .4s;outline:2px solid transparent;outline-offset:2px}
.skdk img{display:block;height:128px;width:auto;border-radius:3px;background:#E7ECF4}
.skdk.var{opacity:1;transform:none}.skdk.sec{outline-color:var(--mavi);background:rgba(22,82,217,.18)}
.skdk .zn{position:absolute;right:-8px;top:-8px;width:22px;height:22px;border-radius:50%;background:var(--mavi);display:none;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.skdk .zn svg{width:12px;height:12px;stroke:#fff;fill:none;stroke-width:2.2;stroke-linecap:round}.skdk.linkli .zn{display:flex}
.skim{display:inline-block;width:1.5px;height:16px;background:#0E1B33;vertical-align:bottom;margin-left:2px;opacity:0}.skim.var{animation:skyan 1s steps(1) infinite}
@keyframes skyan{0%{opacity:1}50%{opacity:0}}
.skpn,.sksn{position:absolute;inset:10px;background:#fff;border:1px solid #DCE3EF;border-radius:10px;opacity:0;transition:opacity .3s;pointer-events:none}
.skpn{padding:14px;display:flex;flex-direction:column;justify-content:center;gap:8px}.skpn.var,.sksn.var{opacity:1}
.skpn small{font:700 10px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#53607A}
.skpn .st{display:flex;gap:6px}.skpn .st span{flex:1;background:#F0F3F9;border-radius:9px;padding:8px;font:500 10.5px ui-monospace,monospace;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.skpn .st em{font-style:normal;background:var(--mavi);color:#fff;border-radius:9px;padding:8px 10px;font:700 11px Inter,sans-serif;white-space:nowrap;transition:background .2s}.skpn .st em.tamam{background:#1F7A4D}
.skpe{position:absolute;inset:0;background:rgba(14,27,51,.35);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s;pointer-events:none}.skpe.acik{opacity:1}
.skpe div{background:#fff;border-radius:12px;width:86%;padding:12px;box-shadow:0 10px 30px rgba(0,0,0,.2)}
.skpe b{display:block;font-size:12.5px;margin-bottom:7px}.skpe p{border:1px solid #DCE3EF;border-radius:8px;padding:7px;font:500 11px ui-monospace,monospace;min-height:30px;word-break:break-all;margin:0;background:#F7F9FC}
.skpe span{display:block;width:max-content;margin:9px 0 0 auto;background:var(--mavi);color:#fff;border-radius:8px;padding:6px 14px;font:700 11.5px Inter,sans-serif;transition:transform .15s}.skpe span.bas{transform:scale(.92)}
.sktus{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;gap:6px;opacity:0;transition:opacity .25s}.sktus.var{opacity:1}
.sktus span{background:#0E1B33;color:#fff;border-radius:8px;padding:6px 12px;font:800 13px Inter,sans-serif;box-shadow:0 3px 0 #000;transition:transform .12s}.sktus span.bas{transform:translateY(2px);box-shadow:0 1px 0 #000}
.sksn{display:flex;align-items:center;justify-content:center;gap:14px;padding:12px}.sksn img{height:128px;width:auto}
.sksn div{font-size:12.5px;line-height:1.45;max-width:170px}.sksn div b{display:block;font-size:15px;color:var(--mavi);margin-bottom:3px}
.skok{position:absolute;left:0;top:0;width:22px;height:22px;transition:transform .7s cubic-bezier(.4,.1,.2,1);z-index:5;pointer-events:none}
.skok svg{width:22px;height:22px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}
.skok::after{content:"";position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;background:rgba(22,82,217,.4);transform:scale(0);opacity:0}.skok.tik::after{animation:sktik .45s}
@keyframes sktik{0%{transform:scale(.2);opacity:1}100%{transform:scale(1.8);opacity:0}}
.skyazi{display:flex;gap:10px;align-items:flex-start}.skyazi .no{flex:none;width:28px;height:28px;border-radius:50%;background:var(--mavi);color:#fff;font:800 13px/28px Inter,sans-serif;text-align:center}
.skyazi p{margin:0;font-size:14.5px;line-height:1.45;min-height:42px}
.skkon{display:flex;align-items:center;gap:6px}.skkon button.n{width:28px;height:28px;border-radius:50%;border:1px solid #DCE3EF;background:#fff;font:700 12px Inter,sans-serif;color:#53607A;cursor:pointer;padding:0}
.skkon button.n[aria-current="true"]{background:var(--mavi);color:#fff;border-color:var(--mavi)}
.skkon .link{margin-left:auto}
@media (prefers-reduced-motion:reduce){.skok,.skdk,.skpe,.skpn,.sksn{transition:none}}`;
  document.head.appendChild(s);
})();
function skKim() { const o = CO(); if (!o) return ''; if (o.isAdmin && !S.goz) return SK.kim; return S.goz || o.id; }
const skDosya = id => '/assets/sahibinden-kart/' + id + '.png?v=' + SK_SURUM;
function vSkart() {
  const o = CO(), yon = o && o.isAdmin && !S.goz, id = skKim(), var_ = id && SK_KISI.includes(id);
  if (yon && !SK.kim) SK.kim = SK_KISI[0];
  const kid = yon ? SK.kim : id;
  const sec = yon ? `<div class="sksec" role="group" aria-label="Danışman seç">${SK_KISI.map(k => `<button type="button" data-sksec="${k}" aria-pressed="${k === SK.kim}"><img src="/assets/ekip/kucuk/${k}.webp" alt="">${esc(SK_AD[k])}</button>`).join('')}</div>` : '';
  if (!yon && !var_) return `<header class="ust"><div><div class="alt">İlan açıklaması için</div><h1>Sahibinden Kartım</h1></div></header><section class="kart"><p class="not">Kartınız henüz hazır değil. Fotoğrafınızı ve bilgilerinizi ofise gönderin, kartınız burada açılsın.</p></section>`;
  const adr = SK_KAMU + kid + '.png?v=' + SK_SURUM;
  setTimeout(skTarif, 0);
  return `<header class="ust"><div><div class="alt">İlan açıklaması için</div><h1>Sahibinden Kartım</h1></div></header>
  ${yon ? `<section class="kart">${sec}</section>` : ''}
  <section class="kart skkart"><img class="kartg" src="${skDosya(kid)}" srcset="${skDosya(kid)} 1x, /assets/sahibinden-kart/${kid}@2x.png?v=${SK_SURUM} 2x" width="390" height="497" alt="Sahibinden kartı">
    <p class="not">sahibinden'de bu boyutta görünür. Karekod Instagram hesabınıza gider.</p>
    <div class="skadr"><code>${esc(adr)}</code><button class="ana ${SK.kop === 'adr' ? 'tamam' : ''}" type="button" data-skkop="adr" data-deger="${esc(adr)}">${SK.kop === 'adr' ? 'Kopyalandı ✓' : 'Adresi kopyala'}</button>
    <a class="indir" href="/assets/sahibinden-kart/${kid}@2x.png?v=${SK_SURUM}" download="sahibinden-kart-${kid}.png">Kartı yüksek çözünürlükte indir</a></div></section>
  <section class="kart"><h2>Kartın bağlantısı</h2><p class="not">Emlak Konut Yeni Fikirtepe ilanlarında karta tıklayan müşteri, ilan kiralıksa ofisin kiralık, satılıksa satılık Emlak Konut ilanlarına gider.</p>
    ${SK_LINK.map(([k, ad, u]) => `<div class="sklink"><b>${ad}</b><code style="display:block;background:#F0F3F9;border-radius:12px;padding:9px 12px;font:500 12px ui-monospace,monospace;word-break:break-all">${esc(u)}</code><button class="ana ${SK.kop === k ? 'tamam' : ''}" type="button" data-skkop="${k}" data-deger="${esc(u)}">${SK.kop === k ? 'Kopyalandı ✓' : (k === 'kir' ? 'Kiralık linki kopyala' : 'Satılık linki kopyala')}</button></div>`).join('')}
    <p class="not">sahibinden açıklamada yalnızca sahibinden.com adreslerine bağlantı veriyor.</p></section>
  <section class="kart"><h2>Nasıl eklenir? · izleyin</h2>
    <div class="sksahne" id="skSahne">
      <div class="sked"><div class="arac"><i>B</i><i style="font-style:italic">I</i><i>U</i><i id="skGor"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/></svg></i><i id="skLnk"><svg viewBox="0 0 24 24">${SK_ZINCIR}</svg></i><em>İlan açıklaması</em></div>
        <div class="gv"><b>Yeni Fikirtepe 11. Etap, 3+1</b><div class="cz" style="width:90%"></div><div class="cz" style="width:72%"></div><div style="margin-top:6px">Bilgi için aşağıdaki karttaki bilgilerimden bana ulaşabilirsiniz.</div>
          <span class="skdk" id="skDk"><img src="${skDosya(kid)}" alt=""><span class="zn"><svg viewBox="0 0 24 24">${SK_ZINCIR}</svg></span></span><span class="skim" id="skIm"></span></div></div>
      <div class="skpn" id="skPn"><small>Sahibinden Kartım · görsel adresiniz</small><div class="st"><span>dogusportal.com/…/${esc(kid)}.png</span><em id="skK1">Adresi kopyala</em></div>
        <small style="margin-top:6px">Kartın bağlantısı</small><div class="st"><span>…storeCategory=356296</span><em id="skK2">Kiralık linki kopyala</em></div><div class="st"><span>…storeCategory=356297</span><em id="skK3">Satılık linki kopyala</em></div></div>
      <div class="skpe" id="skPe"><div><b id="skPeB">Görsel ekle · URL</b><p id="skPeA"></p><span id="skPeT">Tamam</span></div></div>
      <div class="sktus" id="skTus"><span id="skSh">Shift</span><span id="skSol">←</span></div>
      <div class="sksn" id="skSn"><img src="${skDosya(kid)}" alt="" id="skSnI"><div><b>Kaydedin, bitti.</b>Müşteri karta dokununca kiralık (satılık ilanda satılık) Emlak Konut ilanlarına gider.</div></div>
      <div class="skok" id="skOk"><svg viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.6L16 20l-3 1.4-3.4-7.4L4 18z" fill="#fff" stroke="#0E1B33" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
    </div>
    <div class="skyazi"><span class="no" id="skNo">1</span><p id="skYz">${SK_ADIM[0]}</p></div>
    <div class="skkon">${SK_ADIM.map((_, i) => `<button type="button" class="n" data-skadim="${i}" aria-label="Adım ${i + 1}">${i + 1}</button>`).join('')}<button type="button" class="link" data-skdur="1">${SKT.oyn ? 'Durdur' : 'Oynat'}</button></div>
  </section>`;
}
/* Tarif motoru: ekran yeniden çizilse de kaldığı adımdan sürer; ekrandan çıkınca durur. */
const SKT = { el: null, n: 0, oyn: true, z: [] };
function skT(ms, f) { SKT.z.push(setTimeout(() => { if (SKT.el && document.body.contains(SKT.el)) f(); }, ms)); }
function skTemizle() { SKT.z.forEach(clearTimeout); SKT.z = []; }
function skTarif() { const el = $('#skSahne'); if (!el) { skTemizle(); SKT.el = null; return; } if (el === SKT.el) return; SKT.el = el; skOyna(SKT.n); }
function skOyna(n) {
  skTemizle(); SKT.n = n; const g = i => document.getElementById(i), ok = g('skOk'), dk = g('skDk'), pe = g('skPe'), ekr = SKT.el; if (!ekr) return;
  const git = (el, dx, dy, tik) => { const e = ekr.getBoundingClientRect(), r = el.getBoundingClientRect(); ok.style.transform = `translate(${r.left - e.left + (dx == null ? r.width / 2 : dx)}px,${r.top - e.top + (dy == null ? r.height / 2 : dy)}px)`; if (tik) skT(720, () => { ok.classList.remove('tik'); void ok.offsetWidth; ok.classList.add('tik'); }); };
  const yaz = (m, ms, son) => { const a = g('skPeA'); a.textContent = ''; let i = 0; const ad = Math.max(1, Math.round(m.length / 20)); (function d() { i = Math.min(m.length, i + ad); a.textContent = m.slice(0, i); if (i < m.length) skT(ms / 20, d); else if (son) son(); })(); };
  const tamam = () => { git(g('skPeT'), null, null, true); skT(900, () => { g('skPeT').classList.add('bas'); skT(160, () => g('skPeT').classList.remove('bas')); }); };
  const kop = id => { const e = g(id); e.classList.add('tamam'); e.textContent = 'Kopyalandı'; };
  g('skPn').classList.toggle('var', n === 0 || n === 4); g('skSn').classList.toggle('var', n === 5); pe.classList.remove('acik'); g('skTus').classList.remove('var');
  dk.classList.toggle('var', n >= 2); dk.classList.toggle('sec', n === 4); dk.classList.toggle('linkli', n >= 5); g('skIm').classList.toggle('var', n === 3);
  g('skGor').classList.remove('yan'); g('skLnk').classList.remove('yan');
  g('skNo').textContent = n + 1; g('skYz').innerHTML = SK_ADIM[n];
  document.querySelectorAll('[data-skadim]').forEach((b, i) => b.setAttribute('aria-current', i === n ? 'true' : 'false'));
  let sure = 4200;
  if (n === 0) { git(g('skK1'), null, null, true); skT(900, () => kop('skK1')); }
  if (n === 1) { git(g('skGor'), null, null, true); skT(800, () => { g('skGor').classList.add('yan'); g('skPeB').textContent = 'Görsel ekle · URL'; pe.classList.add('acik'); }); skT(1300, () => yaz(SK_KAMU + '…png', 1100, tamam)); sure = 5200; }
  if (n === 2) git(dk, 40, 50);
  if (n === 3) { git(dk, dk.getBoundingClientRect().width + 6, 100, true); skT(1100, () => g('skTus').classList.add('var')); skT(1700, () => g('skSh').classList.add('bas')); skT(2100, () => { g('skSol').classList.add('bas'); dk.classList.add('sec'); g('skIm').classList.remove('var'); }); skT(2500, () => { g('skSh').classList.remove('bas'); g('skSol').classList.remove('bas'); }); sure = 4600; }
  if (n === 4) { git(g('skK2'), null, null, true); skT(900, () => kop('skK2')); skT(1700, () => { g('skPn').classList.remove('var'); git(g('skLnk'), null, null, true); }); skT(2500, () => { g('skLnk').classList.add('yan'); g('skPeB').textContent = 'Bağlantı ekle · URL'; pe.classList.add('acik'); }); skT(2900, () => yaz(SK_LINK[0][2], 1000, tamam)); sure = 6600; }
  if (n === 5) { git(g('skSnI'), null, null, true); sure = 4400; }
  if (SKT.oyn) skT(sure, () => skOyna((n + 1) % SK_ADIM.length));
}
function skKopyala(deger, kim) {
  const bitti = () => { SK.kop = kim; ciz(); clearTimeout(SK.kz); SK.kz = setTimeout(() => { SK.kop = ''; if (S.sekme === 'skart') ciz(); }, 2500); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(deger).then(bitti, () => { const t = document.createElement('textarea'); t.value = deger; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); bitti(); });
  else bitti();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-skkop],[data-sksec],[data-skadim],[data-skdur]'); if (!b) return; const d = b.dataset;
  if (d.skkop) { skKopyala(d.deger, d.skkop); return; }
  if (d.sksec) { SK.kim = d.sksec; SK.kop = ''; SKT.el = null; ciz(); return; }
  if (d.skadim) { SKT.oyn = true; skOyna(+d.skadim); const t = document.querySelector('[data-skdur]'); if (t) t.textContent = 'Durdur'; return; }
  if (d.skdur) { SKT.oyn = !SKT.oyn; b.textContent = SKT.oyn ? 'Durdur' : 'Oynat'; if (SKT.oyn) skOyna(SKT.n); else skTemizle(); }
});
