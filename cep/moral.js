/* Doğuş Cep · Moral Koçu (Umut 16.12: "danışman morali bozuk olduğunda, ofise gitmek istemediğinde, iş yapamadığında
   ya da motivasyonu düştüğünde açıp sohbet edip motive olacağı bir yapı, danışman koç uygulaması gibi").
   Gizlilik (Umut 16.12 kararı): sohbet yalnız danışmanın telefonunda durur; sunucu içeriği hiçbir yere yazmaz.
   Ofise yalnız isimsiz eğilim gider (gün, konu, ruh hâli). Yönetici (Umut/Makbule) o eğilimi görür ve koçu dener.
   Sunucu: dogus-whatsapp-service MoralKoc.js (action moralKoc). */
const MK_V = 'cep_moral_v1';
const MK = { rnd: null, rndZaman: 'yarin', rndKime: '', rndYuk: false, rndHata: '', ayar: null, m: null, oturum: '', t: 0, veri: false, yuk: false, hata: '', destek: false, kalan: null, eg: null, egYuk: false, egHata: '' };
const MK_BASLA = ['Moralim bozuk', 'FSBO araması yapamıyorum, moralim çok bozuk', 'Reddedilmekten yoruldum', 'Bugün ofise gelmek istemiyorum', 'Uzun süredir işlem çıkmıyor', 'Sadece biraz dertleşmek istiyorum'];
const MK_ZAMAN = [['bugun', 'Bugün'], ['yarin', 'Yarın'], ['hafta', 'Bu hafta']];
const MK_KONU = { motivasyon: 'Motivasyon düşüklüğü', yorgunluk: 'Yorgunluk, tükenmişlik', 'kapanis-yok': 'Uzun süre işlem çıkmaması', musteri: 'Müşteri kaynaklı stres', 'ofis-ekip': 'Ofis ve ekip', 'ozel-hayat': 'Özel hayat', para: 'Maddi kaygı', ozguven: 'Özgüven', diger: 'Diğer' };
const MK_IK = {
  gonder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>',
  kilit: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  koc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M12 13.2s-3-1.8-3-3.6A1.6 1.6 0 0 1 12 8.8a1.6 1.6 0 0 1 3 .8c0 1.8-3 3.6-3 3.6z"/></svg>',
  takvim: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/></svg>'
};
const mkAdmin = () => { const o = CO(); return !!(o && o.isAdmin && ['umut', 'makbule'].includes(o.id)); };
const mkYeniOturum = () => 'mk' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function mkOnbellek() {
  MK.m = [];
  try { const c = JSON.parse(localStorage.getItem(MK_V)); if (c && CO() && c.id === CO().id) { MK.m = c.m || []; MK.oturum = c.oturum || ''; MK.t = c.t || 0; MK.veri = !!c.veri; } } catch (e) {}
  if (!MK.oturum || Date.now() - MK.t > 6 * 3600e3) MK.oturum = mkYeniOturum();   // 6 saat ara verilirse yeni sohbet sayılır (eğilimde ayrı satır)
}
function mkSakla() { try { localStorage.setItem(MK_V, JSON.stringify({ id: CO().id, m: (MK.m || []).slice(-80), oturum: MK.oturum, t: MK.t, veri: MK.veri })); } catch (e) {} }

async function mkApi(v) {
  const r = await fetch(TK_OFIS_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: 'moralKoc', cep: CO().token }, v)) });
  return r.json();
}
async function mkGonder(metin) {
  metin = String(metin || '').trim();
  if (MK.yuk || (!metin && MK.m.length)) return;
  if (metin) MK.m.push({ rol: 'ben', metin, ts: Date.now() });
  MK.t = Date.now(); MK.yuk = true; MK.hata = ''; mkSakla(); mkAkisYenile();
  try {
    const r = await mkApi({ islem: 'sohbet', oturum: MK.oturum, veri: MK.veri, mesajlar: MK.m.filter(x => x.rol !== 'sistem').map(x => ({ rol: x.rol, metin: x.metin })) });
    if (r && r.ok) { MK.m.push({ rol: 'koc', metin: r.metin, ts: Date.now(), destek: !!r.destek, kocY: !!r.koc, rndT: !!r.randevu }); if (r.destek) MK.destek = true; MK.kalan = r.kalan; }
    else MK.hata = (r && r.error) || 'Şu an cevap gelmedi, rica etsem birazdan tekrar dener misiniz?';
  } catch (e) { MK.hata = navigator.onLine ? 'Bağlantı kurulamadı, birazdan tekrar deneyebilirsiniz.' : 'İnternet yok. Bağlantı gelince yeniden deneyebilirsiniz.'; }
  MK.yuk = false; MK.t = Date.now(); mkSakla(); mkAkisYenile();
}
async function mkAyarYukle() {
  if (MK.ayar || MK.ayarYuk) return;
  MK.ayarYuk = true;
  try { const r = await mkApi({ islem: 'ayar' }); if (r && r.ok) { MK.ayar = r.koc; mkAkisYenile(); } } catch (e) {}
  MK.ayarYuk = false;
}
const mkKocAd = ad => ad === 'Makbule Tokkuş' ? 'Makbule Hanım' : 'Umut Bey';
/* Danışman Koçu ile görüşme: yalnız danışmanın onayıyla, yalnız "görüşme talebi var" bilgisi gider (Umut 16.12) */
async function mkRandevuGonder() {
  if (MK.rndYuk) return;
  MK.rndYuk = true; MK.rndHata = ''; mkAkisYenile();
  try {
    const r = await mkApi({ islem: 'randevu', zaman: MK.rndZaman, kime: MK.rndKime });
    if (r && r.ok) { MK.rnd = 'tamam'; MK.m.push({ rol: 'sistem', metin: `Görüşme talebiniz ${mkKocAd(r.kime)}'e iletildi (${(MK_ZAMAN.find(z => z[0] === MK.rndZaman) || [, ''])[1].toLowerCase()}). Size kendisi ulaşacak. Burada konuştuklarımız iletilmedi.`, ts: Date.now() }); mkSakla(); }
    else MK.rndHata = (r && r.error) || 'Talep gönderilemedi, birazdan tekrar deneyebilirsiniz.';
  } catch (e) { MK.rndHata = 'Bağlantı kurulamadı, birazdan tekrar deneyebilirsiniz.'; }
  MK.rndYuk = false; mkAkisYenile();
}
/* İş/görev soruları yapay zekâ Danışman Koçu'na (koc.html) */
function mkKocAc() {
  const src = ayniSrc('/koc.html');
  $('#cBaslik').textContent = 'Danışman Koçu';
  const f = $('#cIf'); f.dataset.ayni = '1'; f.dataset.uyg = 'koc'; f.src = src;
  $('#cerceve').classList.add('acik', 'yukle'); history.pushState({ uyg: 'koc' }, '');
}
async function mkEgilimYukle() {
  if (MK.egYuk || (MK.eg && Date.now() - MK.eg.t < 10 * 60000)) return;
  MK.egYuk = true;
  try { const r = await mkApi({ islem: 'egilim' }); if (r && r.ok) { MK.eg = Object.assign(r, { t: Date.now() }); MK.egHata = ''; } else MK.egHata = (r && r.error) || 'Eğilim alınamadı.'; }
  catch (e) { MK.egHata = 'Eğilim alınamadı.'; }
  MK.egYuk = false; if (S.sekme === 'moral') ciz();
}

/* ---- görünüm ---- */
const mkParagraf = t => esc(t).split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
function mkBalon(x, i, L) {
  if (x.rol === 'sistem') return `<div class="mksis">${MK_IK.ok}<span>${esc(x.metin)}</span></div>`;
  if (x.rol !== 'koc') return `<div class="mkb ben"><div class="mkic">${mkParagraf(x.metin)}</div></div>`;
  const son = i === L.length - 1, ai = !MK.ayar || MK.ayar.yapayZeka;
  let ek = '';
  if (son && x.kocY && ai) ek += `<button type="button" class="mkyon koc" data-mkkoc="1">${MK_IK.koc}<span><b>Danışman Koçu'na sor</b><small>İşin tekniği, arama metni, plan</small></span></button>`;
  if (son && (x.rndT || (x.kocY && !ai)) && !MK.rnd) ek += `<button type="button" class="mkyon" data-mkrnd="ac">${MK_IK.takvim}<span><b>Koçumla görüşmek istiyorum</b><small>Yalnız talep gider, sohbet gitmez</small></span></button>`;
  return `<div class="mkb koc"><span class="mkav">${MK_IK.koc}</span><div class="mkic">${mkParagraf(x.metin)}</div></div>${ek ? `<div class="mkyonlar">${ek}</div>` : ''}`;
}
function mkRandevuKart() {
  if (MK.rnd !== 'form') return '';
  const A = MK.ayar || { kisiler: ['Umut Tokkuş'], secim: false };
  if (!MK.rndKime || !A.kisiler.includes(MK.rndKime)) MK.rndKime = A.kisiler[0];
  return `<div class="mkrnd" role="group" aria-label="Danışman Koçu ile görüşme">
    <div class="mkrndb">${MK_IK.takvim}<b>Danışman Koçu ile görüşme</b></div>
    ${A.secim ? `<div class="mkrndk">${A.kisiler.map(k => `<button type="button" class="${MK.rndKime === k ? 'on' : ''}" data-mkkime="${esc(k)}">${esc(mkKocAd(k))}</button>`).join('')}</div>` : `<p class="mkrndkim">Koçunuz: <b>${esc(mkKocAd(A.kisiler[0]))}</b></p>`}
    <small class="mkrndl">Ne zaman uygun?</small>
    <div class="mkrndk">${MK_ZAMAN.map(([k, a]) => `<button type="button" class="${MK.rndZaman === k ? 'on' : ''}" data-mkzaman="${k}">${a}</button>`).join('')}</div>
    <p class="mkrndgiz">${MK_IK.kilit}<span>Koçunuza yalnız adınız ve "görüşmek istiyor" bilgisi gider. Burada konuştuklarımız gitmez.</span></p>
    ${MK.rndHata ? `<p class="mkhata" style="padding:0">${esc(MK.rndHata)}</p>` : ''}
    <div class="mkrndal"><button type="button" class="link" data-mkrnd="vazgec">Vazgeç</button><button type="button" class="ana" data-mkrnd="gonder"${MK.rndYuk ? ' disabled' : ''}>${MK.rndYuk ? 'Gönderiliyor…' : 'Talep gönder'}</button></div>
  </div>`;
}
function mkAkis() {
  const ilk = CO() && String(CO().name || '').split(/\s+/)[0];
  const karsila = `<div class="mkb koc"><span class="mkav">${MK_IK.koc}</span><div class="mkic"><p>Merhaba${ilk ? ' ' + esc(ilk) : ''}. Burası sizin alanınız; ne hissediyorsanız rahatça yazabilirsiniz. Ne konuştuğumuzu kimse görmez.</p><p>Bugün nasılsınız?</p></div></div>`;
  const basla = !MK.m.length ? `<div class="mkbasla">${MK_BASLA.map(s => `<button type="button" data-mkbasla="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : '';
  const yaziyor = MK.yuk ? `<div class="mkb koc"><span class="mkav">${MK_IK.koc}</span><div class="mkic mkyaz" aria-label="Yazıyor"><i></i><i></i><i></i></div></div>` : '';
  const hata = MK.hata ? `<p class="mkhata">${esc(MK.hata)} <button type="button" class="link" data-mktekrar="1">Tekrar dene</button></p>` : '';
  return karsila + MK.m.map(mkBalon).join('') + mkRandevuKart() + yaziyor + hata + basla;
}
function mkDestekKart() {
  return `<section class="kart mkdestek" role="note"><h2>Yalnız değilsiniz</h2><p>Kendinizi şu an çok zor bir yerde hissediyorsanız, güvendiğiniz birine hemen ulaşmanız çok iyi gelir. Acil bir durumda 112'yi arayabilirsiniz. Bir psikolog ya da psikiyatristten destek almak da güçlü bir adımdır.</p><a class="ana mkara" href="tel:112">${MK_IK.tel} 112'yi ara</a></section>`;
}
function mkAkisYenile() {
  const a = document.getElementById('mkAkis'); if (!a) return;
  a.innerHTML = mkAkis();
  const d = document.getElementById('mkDestek'); if (d) d.innerHTML = MK.destek ? mkDestekKart() : '';
  const g = document.getElementById('mkGit'); if (g) g.disabled = MK.yuk;
  a.scrollTop = a.scrollHeight;
  if (window.innerWidth < 1100) { const y = document.getElementById('mkYaz'); if (y && MK.m.length) y.scrollIntoView({ block: 'end', behavior: 'smooth' }); }
}
function mkEgilimKart() {
  if (!MK.eg) return `<section class="kart mkeg"><h2>Ekibin moral eğilimi</h2><p class="not">${MK.egHata ? esc(MK.egHata) : 'Yükleniyor…'}</p></section>`;
  const H = MK.eg.haftalar || [], enCok = Math.max(1, ...H.map(h => h.sohbet));
  const ay = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const etk = s => { const d = new Date(s + 'T12:00:00'); return d.getDate() + ' ' + ay[d.getMonth()]; };
  const bu = H[H.length - 1] || { sohbet: 0, zor: 0, destek: 0 };
  const top = Math.max(1, ...Object.values(MK.eg.konular || {}));
  const konu = Object.entries(MK.eg.konular || {}).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([k, n]) => `<li><span>${esc(MK_KONU[k] || k)}</span><i><b style="width:${Math.round(n / Math.max(1, top) * 100)}%"></b></i><em>${n}</em></li>`).join('');
  return `<section class="kart bvip mkeg">
    <div class="sb"><h2>Ekibin moral eğilimi</h2><small>Son 8 hafta · isimsiz</small></div>
    <div class="mkegk"><div><small>Bu hafta sohbet</small><b>${bu.sohbet}</b></div><div><small>Zor anda açılan</small><b>${bu.zor}</b></div><div><small>Destek önerilen</small><b>${bu.destek}</b></div></div>
    <div class="mkegg">${H.map((h, i) => `<div class="mkegs${i === H.length - 1 ? ' bu' : ''}" title="${etk(h.bas)} haftası: ${h.sohbet} sohbet, ${h.zor} zor"><i><b style="height:${h.sohbet ? Math.max(8, Math.round(h.sohbet / enCok * 100)) : 0}%"><u style="height:${h.sohbet ? Math.round(h.zor / h.sohbet * 100) : 0}%"></u></b></i><span>${h.sohbet || ''}</span><small>${etk(h.bas)}</small></div>`).join('')}</div>
    <p class="mkegnot"><i class="a"></i>Sohbet <i class="z"></i>Zor anda açılan</p>
    ${konu ? `<h3>En sık konular</h3><ul class="mkegl">${konu}</ul>` : '<p class="mkegnot">Henüz sohbet yok.</p>'}
    <p class="mkegnot mkegkilit">${MK_IK.kilit}<span>Sohbet içerikleri saklanmaz; kimin konuştuğu bilinmez. Bu tablo yalnız Umut Bey ve Makbule Hanım'a görünür.</span></p>
  </section>`;
}
function vMoral() {
  const geri = `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>`;
  if (S.goz) return geri + `<header class="ust"><div><h1>Psikoloğum</h1></div></header><section class="kart"><p class="not">Psikoloğum sohbetleri kişiye özeldir; danışman gözüyle bakarken gösterilmez.</p></section>`;
  if (!MK.m) mkOnbellek();
  const yon = mkAdmin();
  if (yon) mkEgilimYukle();
  mkAyarYukle();
  Promise.resolve().then(() => { const a = document.getElementById('mkAkis'); if (a) a.scrollTop = a.scrollHeight; });
  const tanit = `<section class="kart bvip mktan">
      <span class="mktanik">${MK_IK.koc}</span>
      <div><h2>Zor bir günde konuşmak için</h2>
      <p>Morali bozuk bir gün, telefonu elinize alamadığınız bir sabah ya da hiçbir şeyin yolunda gitmediği bir hafta. Psikoloğum sizi dinler, yargılamaz; işin içinizdeki tarafını, korkuyu ve motivasyonu birlikte konuşursunuz.</p>
      <ul class="mkgiz"><li>${MK_IK.kilit}<span>Sohbet yalnız bu telefonda durur. Ofis müdürü dahil kimse göremez.</span></li><li>${MK_IK.koc}<span>İşin tekniği, plan ve görevler için Danışman Koçu'na yönlendirir; isterseniz koçunuzla görüşme talebi iletir.</span></li><li>${MK_IK.kilit}<span>Yapay zekâ destekli bir sohbettir; gerçek bir psikolog değildir, tanı koymaz. Gerekirse uzman desteğine yönlendirir.</span></li></ul>
      ${yon ? '' : `<label class="mkveri"><input type="checkbox" id="mkVeri"${MK.veri ? ' checked' : ''}><span><b>Haftalık rakamlarıma bakabilir</b><small>Kapalıyken iş verinize bakılmaz.</small></span></label>`}
      ${!yon && MK.rnd !== 'tamam' ? `<button type="button" class="mkrndac" data-mkrnd="ac">${MK_IK.takvim} Koçumla görüşmek istiyorum</button>` : ''}
      ${MK.m.length ? '<button type="button" class="link mktemiz" data-mktemiz="1">Sohbeti temizle</button>' : ''}</div>
    </section>`;
  const sohbet = `<section class="kart mksoh">
      <div class="mkust"><span class="mkav">${MK_IK.koc}</span><div><b>Psikoloğum</b><small>${yon ? 'Danışman gibi deneyebilirsiniz' : 'Gizli sohbet'}</small></div></div>
      <div class="mkakis" id="mkAkis" aria-live="polite">${mkAkis()}</div>
      <form class="mkyaz" id="mkYaz" autocomplete="off"><textarea id="mkMetin" rows="1" placeholder="Mesajınız…" aria-label="Mesajınız" maxlength="2000"></textarea><button class="mkgit" id="mkGit" type="submit" aria-label="Gönder"${MK.yuk ? ' disabled' : ''}>${MK_IK.gonder}</button></form>
    </section>`;
  return geri + `<header class="ust"><div><div class="alt">${yon ? 'İsimsiz eğilim · deneme' : 'Yalnız siz görürsünüz'}</div><h1>Psikoloğum</h1></div></header>
    <div class="mkduzen${MK.m.length ? ' dolu' : ''}"><div class="mksol">${yon ? mkEgilimKart() : ''}${tanit}</div><div class="mksag"><div id="mkDestek">${MK.destek ? mkDestekKart() : ''}</div>${sohbet}</div></div>`;
}

/* ---- olaylar ---- */
document.addEventListener('click', e => {
  if (S.sekme !== 'moral') return;
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.mkbasla) { mkGonder(d.mkbasla); return; }
  if (d.mkkoc) { mkKocAc(); return; }
  if (d.mkrnd === 'ac') { MK.rnd = 'form'; MK.rndHata = ''; if (S.sekme === 'moral') { ciz(); const k = document.querySelector('.mkrnd'); if (k) k.scrollIntoView({ block: 'center', behavior: 'smooth' }); } return; }
  if (d.mkrnd === 'vazgec') { MK.rnd = null; mkAkisYenile(); return; }
  if (d.mkrnd === 'gonder') { mkRandevuGonder(); return; }
  if (d.mkzaman) { MK.rndZaman = d.mkzaman; mkAkisYenile(); return; }
  if (d.mkkime) { MK.rndKime = d.mkkime; mkAkisYenile(); return; }
  if (d.mktekrar) { MK.hata = ''; const son = MK.m[MK.m.length - 1]; if (son && son.rol === 'ben') { MK.m.pop(); mkGonder(son.metin); } else mkGonder(''); return; }
  if (d.mktemiz) { if (!confirm('Bu telefondaki sohbet silinsin mi?')) return; MK.m = []; MK.destek = false; MK.rnd = null; MK.hata = ''; MK.oturum = mkYeniOturum(); mkSakla(); ciz(); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'mkYaz') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const t = document.getElementById('mkMetin'); const v = t.value; if (!v.trim()) return;
  t.value = ''; t.style.height = ''; mkGonder(v);
}, true);
document.addEventListener('keydown', e => {
  if (e.target.id !== 'mkMetin' || e.key !== 'Enter' || e.shiftKey || e.isComposing || window.innerWidth < 700) return;   // bilgisayarda Enter gönderir, Shift+Enter satır
  e.preventDefault(); document.getElementById('mkYaz').requestSubmit();
});
document.addEventListener('input', e => {
  if (e.target.id === 'mkMetin') { const t = e.target; t.style.height = 'auto'; t.style.height = Math.min(160, t.scrollHeight) + 'px'; }
});
document.addEventListener('change', e => { if (e.target.id === 'mkVeri') { MK.veri = e.target.checked; mkSakla(); } });
