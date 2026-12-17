/* Doğuş Cep · Danışman Koçu (Umut 16.12: "danışman koçunu da devreye al, gözüksün sayfada").
   Koç İŞ içindir: hafta planı, bugün yapılacaklar, kota ve yarış, süreç ve uygulama soruları, arama provası.
   Duygu, moral, ruh hâli → Psikoloğum (cep/moral.js). İkisi karışmaz (Umut 16.12); koç bu konularda Psikoloğum'a yönlendirir.
   Danışman yalnız kendi verisiyle konuşur (sunucu Cep oturumundaki kişiyi kullanır). Yönetici danışman seçip onun gözünden dener.
   Sunucu: dogus-whatsapp-service CepKoc.js (action cepKoc; Koc.js motoru). Sohbetler mevcut Koç gibi KocLog'a yazılır. */
const DK_V = 'cep_koc_v1';
const DK = { m: null, mod: 'performans', senaryo: '', hedef: '', yuk: false, hata: '', kalan: null, not: null, notYuk: false };
const DK_MOD = [['performans', 'Haftam', 'Plan ve yapılacaklar'], ['soru', 'Soru sor', 'Süreç, uygulama, belge'], ['prova', 'Prova', 'Arama ve itiraz provası']];
const DK_CIP = {
  performans: ['Bugün ne yapayım?', 'Kotamda ne eksik?', 'Bu haftaya plan çıkar', 'Yarışta nasıl öne geçerim?', 'Havuz hakkı için ne lazım?'],
  soru: ['1. ve 2. sunumu nasıl kaydederim?', 'Yetki nasıl alınır, kaç puan?', 'Kapora sürecinde sıra ne?', 'Kira Masası nasıl çalışır?', 'Tapuya hazırlıkta neler lazım?']
};
const DK_SEN = [['fsbo', 'Sahibinden ilan sahibi', '"Komisyon vermem, kendim satarım"'], ['yetki', 'Yetki sunumu', 'Fiyat yüksek, birden çok emlakçı'], ['alici', 'Kararsız alıcı', '"Düşünmem lazım, eşime soracağım"'], ['kiraci', 'Kiracı çift', 'Depozito ve kefil derdi'], ['kibris', 'Kıbrıs yatırımcısı', 'Tapu, güvenlik, kira getirisi'], ['dusuk', 'Fiyatta ısrarcı mal sahibi', '"Komşu daha pahalıya sattı"']];
const DK_IK = {
  koc: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="#fff"/><path d="M17.5 6.5L21 3M18 3h3v3"/></svg>',
  gonder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>',
  ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  kalp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M12 13.2s-3-1.8-3-3.6A1.6 1.6 0 0 1 12 8.8a1.6 1.6 0 0 1 3 .8c0 1.8-3 3.6-3 3.6z"/></svg>'
};
const dkYon = () => { const o = CO(); return !!(o && o.isAdmin && ['umut', 'makbule'].includes(o.id)); };
const dkKim = () => S.goz || (dkYon() ? DK.hedef : (CO() && CO().id)) || '';
const dkAnahtar = () => (CO() ? CO().id : '') + '|' + dkKim();

function dkOnbellek() {
  DK.m = { performans: [], soru: [], prova: [] };
  try {
    const c = JSON.parse(localStorage.getItem(DK_V));
    if (c && c.k === dkAnahtar() && Date.now() - (c.t || 0) < 3 * 864e5) { DK.m = Object.assign(DK.m, c.m || {}); DK.mod = c.mod || DK.mod; DK.senaryo = c.senaryo || ''; }
  } catch (e) {}
}
function dkSakla() { try { const m = {}; Object.keys(DK.m).forEach(k => m[k] = DK.m[k].slice(-60)); localStorage.setItem(DK_V, JSON.stringify({ k: dkAnahtar(), t: Date.now(), m, mod: DK.mod, senaryo: DK.senaryo })); } catch (e) {} }

/* Cep'teki bu haftanın özeti (yalnız rakam): koç kota/yarış sorularını 2027 kurallarıyla cevaplasın */
function dkOzet() {
  const k = dkKim(); if (!k || typeof ozet !== 'function') return null;
  try {
    const wk = BU(), o = ozet(k, wk), x = {
      hafta: haftaYaz(wk), kota: o.kota.map(q => ({ ad: q.ad, yapilan: q.v, hedef: q.h, tamam: q.ok })), ortakKotaTamam: o.ortakOk,
      uretimPuani: o.uretim, kapanis: o.kapanis, surec: o.surec, yetki: o.yetki, sunum: o.sunum, gosterim: o.n('gosterim'), eksikler: eksikler(o)
    };
    try { const s = sonuc(wk); x.yaristakiYer = {}; ['Islem', 'Portfoy', 'Uretim'].forEach(kat => { const i = s.L[kat].findIndex(z => z.k === k); x.yaristakiYer[KATAD[kat]] = i < 0 ? 'henüz yok' : (i + 1) + '. sıra'; }); x.havuzHakki = Object.keys(s.hak).filter(kat => s.hak[kat] === k).map(kat => KATAD[kat]); } catch (e) {}
    if (!S.goz && !dkYon() && typeof TK !== 'undefined' && TK.liste) {
      const b = typeof bugunYmd === 'function' ? bugunYmd() : new Date().toISOString().slice(0, 10), son = ekle(b, 7);
      x.takvim7Gun = TK.liste.filter(r => r.tarih >= b && r.tarih <= son && !r.bitti).slice(0, 10).map(r => (r.tarih + ' ' + (r.saat || '') + ' ' + (r.baslik || '')).trim().slice(0, 80));
    }
    return x;
  } catch (e) { return null; }
}

async function dkApi(v) {
  const r = await fetch(TK_OFIS_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: 'cepKoc', cep: CO().token, danisman: dkKim() }, v)) });
  return r.json();
}
async function dkGonder(metin) {
  metin = String(metin || '').trim();
  const L = DK.m[DK.mod];
  if (DK.yuk || !dkKim() || (!metin && L.length)) return;
  if (metin) L.push({ rol: 'ben', metin, ts: Date.now() });
  DK.yuk = true; DK.hata = ''; dkSakla(); dkAkisYenile();
  try {
    const r = await dkApi({ islem: 'sohbet', mod: DK.mod, senaryo: DK.senaryo, ozet: DK.mod === 'prova' ? null : dkOzet(), mesajlar: L.map(x => ({ rol: x.rol, metin: x.metin })) });
    if (r && r.ok) { L.push({ rol: 'koc', metin: r.metin, ts: Date.now(), psiko: !!r.psiko }); DK.kalan = r.kalan; }
    else DK.hata = (r && r.error) || 'Koç şu an cevap vermedi, rica etsem birazdan tekrar dener misiniz?';
  } catch (e) { DK.hata = navigator.onLine ? 'Bağlantı kurulamadı, birazdan tekrar deneyebilirsiniz.' : 'İnternet yok. Bağlantı gelince yeniden deneyebilirsiniz.'; }
  DK.yuk = false; dkSakla(); dkAkisYenile();
}
async function dkNotYukle() {
  if (DK.notYuk || DK.not || S.goz || dkYon()) return;
  DK.notYuk = true;
  try { const r = await dkApi({ islem: 'giris' }); if (r && r.ok && r.not) { DK.not = r.not; if (S.sekme === 'dkoc') ciz(); } } catch (e) {}
}

/* ---- görünüm ---- */
const dkParagraf = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
function dkBalon(x) {
  return x.rol === 'koc'
    ? `<div class="mkb koc"><span class="mkav dkav">${DK_IK.koc}</span><div class="mkic">${dkParagraf(x.metin)}${x.psiko ? `<button type="button" class="dkpsiac" data-ac="moral">${DK_IK.kalp}<span>Psikoloğum'u aç</span></button>` : ''}</div></div>`
    : `<div class="mkb ben"><div class="mkic">${dkParagraf(x.metin.replace(/^\[(DEĞERLENDİR|TEKRAR)\]$/, s => s === '[TEKRAR]' ? 'Baştan alalım' : 'Değerlendirir misiniz?'))}</div></div>`;
}
function dkKarsila() {
  const ad = KISA(dkKim()) || '';
  if (DK.mod === 'soru') return `<p>Merhaba${ad ? ' ' + esc(ad) : ''}. Süreç, belge, puan ya da Cep uygulamalarıyla ilgili her iş sorusunu sorabilirsiniz.</p>`;
  if (DK.mod === 'prova') return DK.senaryo ? '' : `<p>Bir senaryo seçin; ben müşteri olurum, siz konuşursunuz. Sonunda "Değerlendir" ile 10 üzerinden puan ve daha iyi cümle önerisi alırsınız.</p>`;
  return `<p>Merhaba${ad ? ' ' + esc(ad) : ''}. Bu haftanıza bakıp size kısa bir plan çıkarayım mı? Aşağıdan bir başlık seçebilir ya da doğrudan yazabilirsiniz.</p>`;
}
function dkAkis() {
  const L = DK.m[DK.mod] || [];
  const ilk = dkKarsila();
  const not = DK.mod === 'performans' && DK.not ? `<div class="mkb koc"><span class="mkav dkav">${DK_IK.koc}</span><div class="mkic dknot"><small>Haftalık notunuz · ${esc(DK.not.tarih)}</small><p>${esc(DK.not.metin)}</p></div></div>` : '';
  const karsila = not + (ilk ? `<div class="mkb koc"><span class="mkav dkav">${DK_IK.koc}</span><div class="mkic">${ilk}</div></div>` : '');
  let cip = '';
  if (DK.mod === 'prova' && !DK.senaryo) cip = `<div class="dksen">${DK_SEN.map(([id, ad, alt]) => `<button type="button" data-dksen="${id}"><b>${esc(ad)}</b><small>${esc(alt)}</small></button>`).join('')}</div>`;
  else if (DK.mod === 'prova' && L.length && !DK.yuk) cip = `<div class="mkbasla"><button type="button" data-dkcip="[DEĞERLENDİR]">Değerlendir</button><button type="button" data-dkcip="[TEKRAR]">Baştan al</button><button type="button" data-dksenyeni="1">Başka senaryo</button></div>`;
  else if (DK.mod !== 'prova' && !DK.yuk) cip = `<div class="mkbasla">${(DK_CIP[DK.mod] || []).filter(s => !L.some(x => x.metin === s)).slice(0, L.length ? 3 : 5).map(s => `<button type="button" data-dkcip="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
  const yaziyor = DK.yuk ? `<div class="mkb koc"><span class="mkav dkav">${DK_IK.koc}</span><div class="mkic mkyaz" aria-label="Yazıyor"><i></i><i></i><i></i></div></div>` : '';
  const hata = DK.hata ? `<p class="mkhata">${esc(DK.hata)} <button type="button" class="link" data-dktekrar="1">Tekrar dene</button></p>` : '';
  return karsila + L.map(dkBalon).join('') + yaziyor + hata + cip;
}
function dkAkisYenile() {
  const a = document.getElementById('dkAkis'); if (!a) return;
  a.innerHTML = dkAkis();
  const g = document.getElementById('dkGit'); if (g) g.disabled = DK.yuk;
  a.scrollTop = a.scrollHeight;
  if (window.innerWidth < 1100 && (DK.m[DK.mod] || []).length) { const y = document.getElementById('dkYaz'); if (y) y.scrollIntoView({ block: 'end', behavior: 'smooth' }); }
}
function dkHaftaKart() {
  const o = dkOzet(); if (!o) return '';
  const q = o.kota.map(z => `<li class="${z.tamam ? 'ok' : ''}"><span>${esc(z.ad)}</span><b>${z.yapilan}<small>/${z.hedef}</small></b>${z.tamam ? `<i>${DK_IK.ok}</i>` : ''}</li>`).join('');
  return `<div class="dkhafta"><div class="dkhb"><small>Bu hafta · ${esc(o.hafta)}</small><b>${o.ortakKotaTamam ? 'Ortak kota tamam' : (o.eksikler.length + ' kalem eksik')}</b></div><ul>${q}</ul></div>`;
}
function vKocum() {
  const geri = `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>`;
  if (!DK.m || DK._k !== dkAnahtar()) { dkOnbellek(); DK._k = dkAnahtar(); DK.hata = ''; }
  const yon = dkYon() && !S.goz;
  dkNotYukle();
  if (!yon || DK.hedef) Promise.resolve().then(() => { const a = document.getElementById('dkAkis'); if (a) a.scrollTop = a.scrollHeight; });
  const L = DK.m[DK.mod] || [];
  const secici = yon ? `<label class="dksec"><span>Hangi danışmanın gözünden denensin?</span><select id="dkHedef"><option value="">Danışman seçin</option>${IDS.map(k => `<option value="${esc(k)}"${DK.hedef === k ? ' selected' : ''}>${esc(KISI[k] || k)}</option>`).join('')}</select></label>` : '';
  const tanit = `<section class="kart bvip mktan dktan">
      <span class="mktanik">${DK_IK.koc}</span>
      <div><h2>İşinizi planlayan koç</h2>
      <p>Haftanızın rakamlarına bakar, bugün ne yapacağınızı söyler, süreç sorularınızı cevaplar, aramadan önce prova yaptırır.</p>
      ${secici}${dkHaftaKart()}</div>
    </section>`;
  const psiko = `<button type="button" class="pfkisa mkkisa dkpsi" data-ac="moral"><span class="mkr">${DK_IK.kalp}</span><b>Moral ve duygular için Psikoloğum</b><small>Koç işinizi konuşur; zor bir gün, isteksizlik, ruh hâli için Psikoloğum gizli ve ayrıdır.</small></button>`;
  const sekme = `<div class="dkmod" role="tablist">${DK_MOD.map(([id, ad, alt]) => `<button type="button" role="tab" aria-selected="${DK.mod === id}" class="${DK.mod === id ? 'ak' : ''}" data-dkmod="${id}"><b>${ad}</b><small>${alt}</small></button>`).join('')}</div>`;
  const kapali = yon && !DK.hedef;
  const sohbet = `<section class="kart mksoh dksoh">
      <div class="mkust"><span class="mkav dkav">${DK_IK.koc}</span><div><b>Danışman Koçu</b><small>${kapali ? 'Önce soldan danışman seçin' : DK.mod === 'prova' && DK.senaryo ? 'Prova: ' + esc((DK_SEN.find(s => s[0] === DK.senaryo) || [])[1] || '') : yon || S.goz ? esc(KISI[dkKim()] || '') + ' gözüyle deneme' : 'Yapay zekâ destekli iş koçu'}</small></div>${DK.kalan != null && DK.kalan < 15 ? `<em class="dkkalan">Bugün ${DK.kalan} mesaj kaldı</em>` : ''}${kapali ? '' : '<button type="button" class="mksifir" data-dktemiz="1" aria-label="Sohbeti sıfırla"' + (L.length ? '' : ' disabled title="Sohbet henüz boş"') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg><span>Sohbeti sıfırla</span></button>'}</div>
      ${sekme}
      <div class="mkakis" id="dkAkis" aria-live="polite">${kapali ? '<p class="not">Koçu bir danışmanın verisiyle denemek için soldan seçim yapabilirsiniz.</p>' : dkAkis()}</div>
      <form class="mkyaz" id="dkYaz" autocomplete="off"><textarea id="dkMetin" rows="1" placeholder="${DK.mod === 'prova' ? 'Müşteriye ne dersiniz?' : 'Koça yazın…'}" aria-label="Mesajınız" maxlength="2000"${kapali || (DK.mod === 'prova' && !DK.senaryo) ? ' disabled' : ''}></textarea><button class="mkgit" id="dkGit" type="submit" aria-label="Gönder"${DK.yuk || kapali ? ' disabled' : ''}>${DK_IK.gonder}</button></form>
    </section>`;
  return geri + `<header class="ust"><div><div class="alt">${yon || S.goz ? 'Danışman gözüyle deneme' : 'Plan, yapılacaklar, süreç'}</div><h1>Danışman Koçu</h1></div></header>
    <div class="mkduzen dkduzen${L.length ? ' dolu' : ''}"><div class="mksol">${tanit}${yon ? '' : psiko.replace('dkpsi', 'dkpsi dkpsi-d')}</div><div class="mksag">${sohbet}${yon ? '' : psiko.replace('dkpsi', 'dkpsi dkpsi-m')}</div></div>`;
}

/* ---- olaylar ---- */
document.addEventListener('click', e => {
  if (S.sekme !== 'dkoc') return;
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.dkmod) { DK.mod = d.dkmod; DK.hata = ''; dkSakla(); ciz(); return; }
  if (d.dkcip) { dkGonder(d.dkcip); return; }
  if (d.dksen) { DK.senaryo = d.dksen; DK.m.prova = []; dkSakla(); ciz(); dkGonder(''); return; }
  if (d.dksenyeni) { DK.senaryo = ''; DK.m.prova = []; dkSakla(); ciz(); return; }
  if (d.dktekrar) { DK.hata = ''; const L = DK.m[DK.mod], son = L[L.length - 1]; if (son && son.rol === 'ben') { L.pop(); dkGonder(son.metin); } else dkGonder(''); return; }
  if (d.dktemiz) { if (!confirm('Sohbet sıfırlansın mı? Bu sekmedeki mesajlar bu cihazdan silinir.')) return; DK.m[DK.mod] = []; if (DK.mod === 'prova') DK.senaryo = ''; DK.hata = ''; dkSakla(); ciz(); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'dkYaz') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const t = document.getElementById('dkMetin'); const v = t.value; if (!v.trim()) return;
  t.value = ''; t.style.height = ''; dkGonder(v);
}, true);
document.addEventListener('keydown', e => {
  if (e.target.id !== 'dkMetin' || e.key !== 'Enter' || e.shiftKey || e.isComposing || window.innerWidth < 700) return;
  e.preventDefault(); document.getElementById('dkYaz').requestSubmit();
});
document.addEventListener('input', e => {
  if (e.target.id === 'dkMetin') { const t = e.target; t.style.height = 'auto'; t.style.height = Math.min(160, t.scrollHeight) + 'px'; }
});
document.addEventListener('change', e => { if (e.target.id === 'dkHedef') { DK.hedef = e.target.value; DK._k = ''; DK.kalan = null; ciz(); } });
