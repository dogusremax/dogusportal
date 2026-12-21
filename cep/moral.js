/* Doğuş Cep · Moral Koçu (Umut 16.12: "danışman morali bozuk olduğunda, ofise gitmek istemediğinde, iş yapamadığında
   ya da motivasyonu düştüğünde açıp sohbet edip motive olacağı bir yapı, danışman koç uygulaması gibi").
   Gizlilik (Umut 16.12 kararı): sohbet yalnız danışmanın telefonunda durur; sunucu içeriği hiçbir yere yazmaz.
   Ofise yalnız isimsiz eğilim gider (gün, konu, ruh hâli). Yönetici (Umut/Makbule) o eğilimi görür ve koçu dener.
   Sunucu: dogus-whatsapp-service MoralKoc.js (action moralKoc). */
const MK_V = 'cep_moral_v1';
/* Sohbeti sıfırla düğmesi: mesaj gidip gelince yalnız akış yenilendiği için düğme ilk çizimdeki (boş = kapalı) hâlinde kalıyordu.
   Psikoloğum, Danışman/İçerik Koçu, Sosyal Medya Uzmanım ve Astroloğum akışı yenilerken bunu çağırır. Cevap beklenirken kapalı. */
function sifirDugme(sec, n, yuk) {
  const b = document.querySelector('.mksifir' + sec); if (!b) return;
  b.disabled = !n || !!yuk; if (n && !yuk) b.removeAttribute('title'); else b.title = yuk ? 'Cevap bekleniyor' : 'Sohbet henüz boş';
}
const MK = { m: null, oturum: '', t: 0, veri: false, yuk: false, hata: '', destek: false, kalan: null, eg: null, egYuk: false, egHata: '' };
const MK_BASLA = ['Moralim bozuk', 'FSBO araması yapamıyorum, moralim çok bozuk', 'Reddedilmekten yoruldum', 'Bugün ofise gelmek istemiyorum', 'Uzun süredir işlem çıkmıyor', 'Sadece biraz dertleşmek istiyorum'];
const MK_KONU = { motivasyon: 'Motivasyon düşüklüğü', yorgunluk: 'Yorgunluk, tükenmişlik', 'kapanis-yok': 'Uzun süre işlem çıkmaması', musteri: 'Müşteri kaynaklı stres', 'ofis-ekip': 'Ofis ve ekip', 'ozel-hayat': 'Özel hayat', para: 'Maddi kaygı', ozguven: 'Özgüven', diger: 'Diğer' };
const MK_IK = {
  gonder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>',
  kilit: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  koc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M12 13.2s-3-1.8-3-3.6A1.6 1.6 0 0 1 12 8.8a1.6 1.6 0 0 1 3 .8c0 1.8-3 3.6-3 3.6z"/></svg>',
  dkoc: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M17.5 6.5L21 3M18 3h3v3"/></svg>',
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
    const r = await mkApi({ islem: 'sohbet', oturum: MK.oturum, veri: MK.veri, mesajlar: MK.m.map(x => ({ rol: x.rol, metin: x.metin })) });
    if (r && r.ok) { MK.m.push({ rol: 'koc', metin: r.metin, ts: Date.now(), destek: !!r.destek, kocY: !!r.koc }); if (r.destek) MK.destek = true; MK.kalan = r.kalan; }
    else MK.hata = (r && r.error) || 'Şu an cevap gelmedi, rica etsem birazdan tekrar dener misiniz?';
  } catch (e) { MK.hata = navigator.onLine ? 'Bağlantı kurulamadı, birazdan tekrar deneyebilirsiniz.' : 'İnternet yok. Bağlantı gelince yeniden deneyebilirsiniz.'; }
  MK.yuk = false; MK.t = Date.now(); mkSakla(); mkAkisYenile();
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
/* İş/görev konusu açılınca Danışman Koçu'na yönlendirme (Umut 16.12: roller karışmasın; insanla randevu yok) */
function mkBalon(x, i, L) {
  if (x.rol !== 'koc') return `<div class="mkb ben"><div class="mkic">${mkParagraf(x.metin)}</div></div>`;
  const yon = x.kocY && i === L.length - 1
    ? `<div class="mkyonlar"><button type="button" class="mkyon" data-mkkoc="1">${MK_IK.dkoc}<span><b>Danışman Koçu ile konuş</b><small>Plan, yapılacaklar, arama metni, prova</small></span></button></div>` : '';
  return `<div class="mkb koc"><span class="mkav">${MK_IK.koc}</span><div class="mkic">${mkParagraf(x.metin)}</div></div>${yon}`;
}
function mkKocAc() {
  if (typeof uygAc === 'function' && typeof vKocum === 'function') { uygAc('dkoc'); return; }
  const f = $('#cIf'); $('#cBaslik').textContent = 'Danışman Koçu'; f.dataset.ayni = '1'; f.dataset.uyg = 'koc'; f.src = ayniSrc('/koc.html');
  $('#cerceve').classList.add('acik', 'yukle'); history.pushState({ uyg: 'koc' }, '');
}
function mkAkis() {
  const ilk = CO() && String(CO().name || '').split(/\s+/)[0];
  const karsila = `<div class="mkb koc"><span class="mkav">${MK_IK.koc}</span><div class="mkic"><p>Merhaba${ilk ? ' ' + esc(ilk) : ''}. Burası sizin alanınız; ne hissediyorsanız rahatça yazabilirsiniz. Ne konuştuğumuzu kimse görmez.</p><p>Bugün nasılsınız?</p></div></div>`;
  const basla = !MK.m.length ? `<div class="mkbasla">${MK_BASLA.map(s => `<button type="button" data-mkbasla="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : '';
  const yaziyor = MK.yuk ? `<div class="mkb koc"><span class="mkav">${MK_IK.koc}</span><div class="mkic mkyaz" aria-label="Yazıyor"><i></i><i></i><i></i></div></div>` : '';
  const hata = MK.hata ? `<p class="mkhata">${esc(MK.hata)} <button type="button" class="link" data-mktekrar="1">Tekrar dene</button></p>` : '';
  return karsila + MK.m.map(mkBalon).join('') + yaziyor + hata + basla;
}
function mkDestekKart() {
  return `<section class="kart mkdestek" role="note"><h2>Yalnız değilsiniz</h2><p>Kendinizi şu an çok zor bir yerde hissediyorsanız, güvendiğiniz birine hemen ulaşmanız çok iyi gelir. Acil bir durumda 112'yi arayabilirsiniz. Bir psikolog ya da psikiyatristten destek almak da güçlü bir adımdır.</p><a class="ana mkara" href="tel:112">${MK_IK.tel} 112'yi ara</a></section>`;
}
function mkAkisYenile() {
  const a = document.getElementById('mkAkis'); if (!a) return;
  a.innerHTML = mkAkis();
  const d = document.getElementById('mkDestek'); if (d) d.innerHTML = MK.destek ? mkDestekKart() : '';
  const g = document.getElementById('mkGit'); if (g) g.disabled = MK.yuk;
  sifirDugme('[data-mktemiz]', MK.m.length, MK.yuk);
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
  Promise.resolve().then(() => { const a = document.getElementById('mkAkis'); if (a) a.scrollTop = a.scrollHeight; });
  const tanit = `<section class="kart bvip mktan">
      <span class="mktanik">${MK_IK.koc}</span>
      <div><h2>Zor bir günde konuşmak için</h2>
      <p>Morali bozuk bir gün, telefonu elinize alamadığınız bir sabah ya da hiçbir şeyin yolunda gitmediği bir hafta. Psikoloğum sizi dinler, yargılamaz; işin içinizdeki tarafını, korkuyu ve motivasyonu birlikte konuşursunuz.</p>
      <ul class="mkgiz"><li>${MK_IK.kilit}<span>Sohbet yalnız bu telefonda durur. Ofis müdürü dahil kimse göremez.</span></li><li>${MK_IK.dkoc}<span>Plan, görev ve işin tekniği için Danışman Koçu'na yönlendirir.</span></li><li>${MK_IK.kilit}<span>Yapay zekâ destekli bir sohbettir; gerçek bir psikolog değildir, tanı koymaz. Gerekirse uzman desteğine yönlendirir.</span></li></ul>
      ${yon ? '' : `<label class="mkveri"><input type="checkbox" id="mkVeri"${MK.veri ? ' checked' : ''}><span><b>Haftalık rakamlarıma bakabilir</b><small>Kapalıyken iş verinize bakılmaz.</small></span></label>`}</div>
    </section>`;
  const sohbet = `<section class="kart mksoh">
      <div class="mkust"><span class="mkav">${MK_IK.koc}</span><div><b>Psikoloğum</b><small>${yon ? 'Danışman gibi deneyebilirsiniz' : 'Gizli sohbet'}</small></div>${'<button type="button" class="mksifir" data-mktemiz="1" aria-label="Sohbeti sıfırla"' + (MK.m.length ? '' : ' disabled title="Sohbet henüz boş"') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg><span>Sohbeti sıfırla</span></button>'}</div>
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
  if (d.mktekrar) { MK.hata = ''; const son = MK.m[MK.m.length - 1]; if (son && son.rol === 'ben') { MK.m.pop(); mkGonder(son.metin); } else mkGonder(''); return; }
  if (d.mktemiz) { if (MK.yuk || !confirm('Sohbet sıfırlansın mı? Mesajlar bu cihazdan silinir.')) return; MK.m = []; MK.destek = false; MK.hata = ''; MK.oturum = mkYeniOturum(); mkSakla(); ciz(); }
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
