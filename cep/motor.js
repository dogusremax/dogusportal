/* Doğuş Cep 2027 kural motoru (rehber: 1 Ocak–31 Mart 2027 sabit). */
let S;
let KISI = {}, IDS = [];
const KISA = id => (KISI[id] || 'Yönetim').split(' ')[0];
let ESIK = 40;   // havuz eşiği; sunucudaki tek kaynaktan (CEP_KURAL.esik) güncellenir
/* danışman fotoğrafı (yuvarlak). Fotoğrafı olmayanda (Umut, yeni gelen) baş harf gösterilir */
const FOTOLU = new Set(['aysegul_alpay', 'aysun', 'evsen', 'gamze', 'gizem', 'irem', 'ismet', 'orhan', 'ozlem_varol', 'umut', 'makbule']);
const FOTO = (k, ad, cls = '') => FOTOLU.has(k) ? `<img class="av ${cls}" src="/assets/ekip/cep/${k}.webp?v=2" alt="" width="288" height="288" loading="lazy" decoding="async">` : `<span class="av bh ${cls}" aria-hidden="true">${esc(String(ad || KISI[k] || k || '?').trim().charAt(0).toLocaleUpperCase('tr'))}</span>`;
/* Puan kuralları TEK KAYNAKTAN gelir (Umut 20.12): Danışman Takip CepPuanKural.js → cepVeri "kural".
   Aşağıdakiler yalnız yedek (sunucuya ulaşılamazsa); sunucudakiyle aynı tutulur. */
let PUAN = { sunum1: 10, sunum2: 10, kibris: 8, gosterim: 5, kapora: 20, kapora_ortak: 10, egitim: 4 };
let KOTA = { musteri: 5, story: 5, icerik: 3, fsbo: 10, gun: 5 };
let ISLEM_AG = { satilik: 2, kiralik: 1 };
const KURAL_YEDEK = { surum: '2027-1', uretim: { ...PUAN }, esik: ESIK, kota: { ...KOTA }, islem: { ...ISLEM_AG } };
let KURAL = null;   // sunucudan gelen tablo (yoksa yedek kullanılıyor)
function kuralUygula(k) {
  if (!k || !k.uretim) return;
  KURAL = k; PUAN = { ...k.uretim };
  if (k.esik != null) ESIK = k.esik;
  if (k.kota) KOTA = { ...KOTA, ...k.kota };
  if (k.islem) ISLEM_AG = { ...ISLEM_AG, ...k.islem };
}   // egitim: Cep › Eğitimlerim'de tamamlanan eğitim (Umut 17.12)
/* Emlak Konut nöbeti (Umut 20.12 "ölçülemiyor, süistimale açık"): yalnız kayda geçer; puan, kota, aktif gün ve havuz hakkı getirmez. */
const KAYIT_YALNIZ = new Set(['nobet']);
const AD = { sunum1: '1. sunum', sunum2: '2. sunum', kibris: 'Kıbrıs sunumu', gosterim: 'İmzalı gösterim', nobet: 'Emlak Konut nöbeti', kapora: 'Kapora (banka)', kapora_ortak: 'Ortak kapora', yetki: 'Yetki', kapanis: 'Kapanış', kapora_iste: 'Kapora İste linki', kira_masasi: 'Kira Masası dosyası', musteri: 'Müşteri takip', story: 'Story / post', icerik: 'Sosyal medya içerik', fsbo: 'FSBO araması', etki: 'Etki araması', yorum: 'Google yorumu', egitim: 'Eğitim' };
const KANITLI = new Set(['sunum1', 'sunum2', 'kibris', 'gosterim', 'yetki']);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Fiyatlar her yerde 1.000.000 TL biçiminde (Umut 15.12): sayı olarak okunamayan metin olduğu gibi kalır. */
const TLF = v => { if (v == null || v === '') return ''; const s = String(v).trim(), m = s.replace(/\s*(TL|₺)\s*$/i, '').replace(/^₺\s*/, '').trim(); if (!/^[\d.,\s]+$/.test(m)) return s; const n = Number(m.replace(/,\d{1,2}$/, '').replace(/[^\d]/g, '')); return n ? n.toLocaleString('tr-TR') + ' TL' : s; };
const $ = s => document.querySelector(s);
/* Türkçe tarih (Umut 15.12): 2026-06-07 → 07.06.2026, saat varsa 07.06.2026 14:30 */
const TRT = v => String(v == null ? '' : v).replace(/\b(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?\b/g, (m, y, a, g, s, d) => { if (s && /Z|[+-]\d{2}:?\d{2}$/.test(m)) { const t = new Date(m); if (!isNaN(t)) { const x = new Date(t.getTime() + 3 * 3600e3).toISOString(); [y, a, g, s, d] = [x.slice(0, 4), x.slice(5, 7), x.slice(8, 10), x.slice(11, 13), x.slice(14, 16)]; } } return `${g}.${a}.${y}${s ? ` ${s}:${d}` : ''}`; });
/* Ekran güvenlik ağı (Umut 15.12 "1.000.000 TL formatı uygulamanın her yerinde"): ekrana düşen her metinde
   "150000 TL" / "₺150000" → 150.000 TL, 2026-06-07 → 07.06.2026. Kutular, kod ve data-ham işaretli alanlar dokunulmaz. */
const RAKAM_RE = /(₺\s*)?\b(\d{4,}(?:,\d{1,2})?)(\s*(?:TL|₺)\b|\s*₺)?/g, TARIH_RE = /\d{4}-\d{2}-\d{2}/;
function rakamDuzenMetin(t) {
  let y = TARIH_RE.test(t) ? TRT(t) : t;
  if (/TL|₺/.test(y)) y = y.replace(RAKAM_RE, (m, on, n, son) => (on || son) ? TLF(n) : m);
  return y;
}
function rakamDuzen(kok) {
  if (!kok) return;
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT, { acceptNode: n => (!/\d{4}/.test(n.nodeValue) || n.parentNode.closest('script,style,code,pre,textarea,[data-ham],[contenteditable]')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const L = []; while (w.nextNode()) L.push(w.currentNode);
  L.forEach(n => { const y = rakamDuzenMetin(n.nodeValue); if (y !== n.nodeValue) n.nodeValue = y; });
}
let RAKAM_BEK = 0;
const rakamGozcu = new MutationObserver(() => { if (RAKAM_BEK) return; RAKAM_BEK = requestAnimationFrame(() => { RAKAM_BEK = 0; rakamDuzen(document.body); }); });
document.addEventListener('DOMContentLoaded', () => { rakamDuzen(document.body); rakamGozcu.observe(document.body, { childList: true, subtree: true, characterData: true }); });

const yerel = ts => new Date(new Date(ts).getTime() + 3 * 3600e3);
const gunKey = ts => yerel(ts).toISOString().slice(0, 10);
const haftaKey = ts => { const d = yerel(ts); const g = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - g); return d.toISOString().slice(0, 10); };
const ekle = (key, n) => { const d = new Date(key + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const tarihYaz = key => { const d = new Date(key + 'T00:00:00Z'); return d.getUTCDate() + ' ' + AYLAR[d.getUTCMonth()]; };
const haftaYaz = wk => tarihYaz(wk).split(' ')[0] + '–' + tarihYaz(ekle(wk, 6));
const saatYaz = ts => { const d = yerel(ts); return ['Pzt', 'Sal', 'Çrş', 'Prş', 'Cum', 'Cmt', 'Paz'][(d.getUTCDay() + 6) % 7] + ' ' + d.toISOString().slice(11, 16); };
const sayi = n => Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ',');
const simdi = () => new Date().toISOString();
const BU = () => haftaKey(simdi());
/* Sosyal medya standardı (Umut 20.12, 1 Ocak 2027'den): story/post günde en çok 2, içerik (reels, karusel, video) günde en çok 1 sayılır.
   Aynı dakikada atılan story'lerle haftalık kotayı doldurmak sayılmaz; fazlası kayıtta kalır ama kotaya girmez. */
const SM_GUNLUK = { story: 2, icerik: 1 }, SM_BAS = '2027-01-01';
function gecerli(k, wk) {
  const r = S.kayitlar.filter(x => x.k === k && haftaKey(x.ts) === wk && x.durum !== 'red' && x.durum !== 'bekliyor').sort((a, b) => a.ts.localeCompare(b.ts));
  const son = {}, gunluk = {}, out = [];
  for (const x of r) {
    const t = new Date(x.ts).getTime();
    // Matbu'da birden çok ev için imzalanan yer gösterme belgesi her eve ayrı satır yazar (saniyeler arayla): bunlar ayrı gösterimdir (14.12 denetim)
    if (x.o !== 'gosterim_imza' && son[x.t] != null && t - son[x.t] < 5000) continue;
    son[x.t] = t;
    if (x.t === 'kapora_iste' || x.t === 'kira_masasi') { const g = x.t + gunKey(x.ts); gunluk[g] = (gunluk[g] || 0) + 1; if (gunluk[g] > 2) continue; }
    if (SM_GUNLUK[x.t] && gunKey(x.ts) >= SM_BAS) { const g = x.t + gunKey(x.ts); gunluk[g] = (gunluk[g] || 0) + 1; if (gunluk[g] > SM_GUNLUK[x.t]) continue; }
    out.push(x);
  }
  return out;
}
function fsboHedef(k) { const n = (S.fsboAranabilir || {})[k]; return Math.min(KOTA.fsbo, n == null ? KOTA.fsbo : n); }
function ozet(k, wk) {
  const r = gecerli(k, wk), c = {};
  for (const x of r) c[x.t] = (c[x.t] || 0) + 1;
  const n = t => c[t] || 0;
  let uretim = 0;
  for (const x of r) if (PUAN[x.t] && !((x.t === 'kapora' || x.t === 'kapora_ortak') && S.iade[x.id])) uretim += PUAN[x.t];
  const kapanis = r.filter(x => x.t === 'kapanis').reduce((s, x) => s + (x.tur === 'Satılık' ? ISLEM_AG.satilik : ISLEM_AG.kiralik) * (x.pay || 1), 0);
  const surec = n('kapora_iste') + n('kira_masasi');
  const yetkiler = r.filter(x => x.t === 'yetki');
  const fsboSet = new Set(r.filter(x => x.t === 'fsbo').map(x => x.ilan || x.id));
  const gunler = new Set(r.filter(x => x.t !== 'etki' && x.t !== 'yorum' && !KAYIT_YALNIZ.has(x.t)).map(x => gunKey(x.ts)));
  const fh = fsboHedef(k);
  const kota = [
    { id: 'musteri', ad: 'Müşteri takip', kisa: 'Müşteri', v: n('musteri'), h: KOTA.musteri, renk: '#4F8BFF' },
    { id: 'story', ad: 'Story & post', kisa: 'Story', v: n('story'), h: KOTA.story, renk: '#FF5A6E' },
    { id: 'icerik', ad: 'İçerik', kisa: 'İçerik', v: n('icerik'), h: KOTA.icerik, renk: '#FFB547' },
    { id: 'fsbo', ad: 'FSBO araması', kisa: 'FSBO', v: fsboSet.size, h: fh, renk: '#3DD68C' },
    { id: 'gun', ad: 'Aktif gün', kisa: 'Gün', v: gunler.size, h: KOTA.gun, renk: '#B18CFF' }
  ];
  kota.forEach(q => q.ok = q.v >= q.h);
  const ortakOk = kota.every(q => q.ok);
  const sunum = n('sunum1') + n('sunum2') + n('kibris');
  const kat = { Islem: kapanis > 0 || surec > 0, Portfoy: yetkiler.length >= 1, Uretim: sunum >= 1 && n('gosterim') >= 1 };
  return { k, r, c, n, uretim, kapanis, surec, yetki: yetkiler.length, ilkYetki: yetkiler[0]?.ts || '9', kota, ortakOk, kat, sunum };
}
function sonuc(wk) {
  const O = IDS.map(k => ozet(k, wk));
  const L = {
    Islem: O.filter(o => o.kapanis > 0 || o.surec > 0).sort((a, b) => b.kapanis - a.kapanis || b.surec - a.surec),
    Portfoy: O.filter(o => o.yetki > 0).sort((a, b) => b.yetki - a.yetki || a.ilkYetki.localeCompare(b.ilkYetki)),
    Uretim: O.filter(o => o.uretim > 0).sort((a, b) => b.uretim - a.uretim)
  };
  const unvan = {
    Islem: L.Islem[0] && !(L.Islem[1] && L.Islem[1].kapanis === L.Islem[0].kapanis && L.Islem[1].surec === L.Islem[0].surec) ? [L.Islem[0].k] : L.Islem.filter(o => L.Islem[0] && o.kapanis === L.Islem[0].kapanis && o.surec === L.Islem[0].surec).map(o => o.k),
    Portfoy: L.Portfoy[0] ? [L.Portfoy[0].k] : [],
    Uretim: L.Uretim[0] && L.Uretim[0].uretim >= ESIK ? L.Uretim.filter(o => o.uretim === L.Uretim[0].uretim).map(o => o.k) : []
  };
  /* Havuz hakkı (Umut 20.12): eşit birincilerin hepsi hak alır (kotası tamam olanlar); hak[kat] dizi.
     Sıra İşlem → Portföy → Üretim, bir kişi haftada bir hak. Portföy eşitliği ilk yetkiyle çözülür (tek kişi). */
  const esit = { Islem: (a, b) => a.kapanis === b.kapanis && a.surec === b.surec, Portfoy: (a, b) => a.k === b.k, Uretim: (a, b) => a.uretim === b.uretim };
  const hak = {}, alan = new Set();
  for (const kat of ['Islem', 'Portfoy', 'Uretim']) {
    hak[kat] = [];
    const uygun = o => !alan.has(o.k) && o.ortakOk && o.kat[kat] && !(kat === 'Uretim' && o.uretim < ESIK);
    const ilk = L[kat].find(o => !(kat === 'Uretim' && o.uretim < ESIK) && uygun(o));
    if (ilk) hak[kat] = L[kat].filter(o => uygun(o) && esit[kat](o, ilk)).map(o => o.k);
    hak[kat].forEach(k => alan.add(k));
  }
  return { O, L, unvan, hak };
}
const KATAD = { Islem: 'İşlem', Portfoy: 'Portföy', Uretim: 'Üretim' };
/* Umut 21.12: İşlem sıralaması 'değer' toplar (satılık 2, kiralık 1); Kapora İste / Kira Masası yalnız eşitlikte öne geçirir */
const deger = (kat, o) => kat === 'Islem' ? sayi(o.kapanis) + ' değer' + (o.surec ? '<br>+' + o.surec + ' Kapora/Kira' : '') : kat === 'Portfoy' ? o.yetki + ' yetki' : o.uretim + ' puan';

function halka(q, koyu) {
  const C = 2 * Math.PI * 22, oran = q.h === 0 ? 1 : Math.min(1, q.v / q.h);
  return `<div class="halka"><svg viewBox="0 0 56 56" role="img" aria-label="${esc(q.ad)} ${q.v} / ${q.h}"><circle cx="28" cy="28" r="22" fill="none" stroke="#E3E9F4" stroke-width="6"/><circle cx="28" cy="28" r="22" fill="none" stroke="${q.ok ? '#16A34A' : '#1652D9'}" stroke-width="6" stroke-linecap="round" stroke-opacity="${oran ? 1 : 0}" stroke-dasharray="${(oran * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 28 28)"/><text x="28" y="33" text-anchor="middle">${q.v}</text></svg><div class="hk">${esc(q.kisa)}<br><span>/${q.h}${q.ok ? ' ✓' : ''}</span></div></div>`;
}
const KOTA_RENK = { musteri: '#3B82F6', story: '#EC4899', icerik: '#8B5CF6', fsbo: '#F59E0B', gun: '#14B8A6' };
const EK_AD = { musteri: 'müşteri takip', story: 'story / post', icerik: 'içerik', fsbo: 'FSBO araması', gun: 'aktif gün' };
function halkaRenk(q) {
  const C = 2 * Math.PI * 22, oran = q.h === 0 ? 1 : Math.min(1, q.v / q.h), r = q.ok ? '#22C55E' : (KOTA_RENK[q.id] || '#5B9BFF');
  return `<div class="halka bvh${q.ok ? ' ok' : ''}" style="--c:${r}"><svg viewBox="0 0 56 56" role="img" aria-label="${esc(q.ad)} ${q.v} / ${q.h}"><circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/><circle cx="28" cy="28" r="22" fill="none" stroke="${r}" stroke-width="6" stroke-linecap="round" stroke-opacity="${oran ? 1 : 0}" stroke-dasharray="${(oran * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 28 28)"/><text x="28" y="33" text-anchor="middle">${q.v}</text></svg>${q.ok ? '<i class="bvok">✓</i>' : ''}<div class="hk">${esc(q.kisa)}<br><span>/${q.h}</span></div></div>`;
}
function eksikler(o) {
  const EK = { musteri: 'müşteri takip', story: 'story / post', icerik: 'içerik', fsbo: 'FSBO araması', gun: 'aktif gün' };
  const e = o.kota.filter(q => !q.ok).map(q => `${q.h - q.v} ${EK[q.id]}`);
  return e;
}
const BT_T0 = Date.now();
/* Bu haftaki kayıtların şeridi ve kotanın tamamı Performans'ta; Bugün'de kotanın kısası durur (Umut 27.12 "Büyük dörtlü":
   ana sayfada önce en çok kullanılanlar, sonra günün planı). Kota, puan ve sıralama hesabı aynı. */
function haftaSeridi(k) {
  const o = ozet(k, BU());
  /* Bu haftaki kayıtlar skorbord gibi kayan şerit (Umut 15.12 "skorbord gibi kaysa, hareket olur") */
  const tumK = [...o.r].reverse().slice(0, 24);
  const kEt = x => PUAN[x.t] ? '+' + PUAN[x.t] : x.t === 'yetki' ? 'Portföy' : (x.t === 'kapanis' || x.t === 'kapora_iste' || x.t === 'kira_masasi') ? 'İşlem' : KAYIT_YALNIZ.has(x.t) ? 'kayıt' : 'kota';
  const kParca = tumK.map(x => `<span class="btoge${PUAN[x.t] ? ' puan' : ''}"><b>${esc(AD[x.t])}</b><em>${kEt(x)}</em><small>${saatYaz(x.ts)}</small></span><i class="btay" aria-hidden="true">◆</i>`).join('');
  /* akıcı ve kesintisiz: iki eş yarım, ekran yenilense de şerit kaldığı yerden devam eder (ortak başlangıç saatine göre gecikme) */
  const btSure = Math.max(20, tumK.length * 4), btGec = -(((Date.now() - BT_T0) / 1000) % btSure).toFixed(2);
  return `<section class="kart bticker" aria-label="Bu haftaki kayıtların">
    <div class="btbas"><span class="btcanli"><i></i>CANLI</span><b>Bu haftaki kayıtların</b><span class="btsay">${o.r.length} kayıt · <b>${o.uretim}</b> puan</span></div>
    ${tumK.length ? `<div class="btserit"><div class="btiz" style="animation-duration:${btSure}s;animation-delay:${btGec}s"><div class="btyarim">${kParca}</div><div class="btyarim" aria-hidden="true">${kParca}</div></div></div>` : '<p class="btbos">Bu hafta henüz kayıt yok. İlk kaydınla şerit hareketlenir.</p>'}
  </section>`;
}
function kotaKarti(k, kisa) {
  const wk = BU(), o = ozet(k, wk);
  const tamam = o.kota.filter(q => q.ok).length;
  const e = eksikler(o);
  const uOran = Math.min(100, Math.round(o.uretim / ESIK * 100));
  const topH = o.kota.reduce((a, q) => a + q.h, 0), topV = o.kota.reduce((a, q) => a + Math.min(q.v, q.h), 0);
  const toplamYuzde = topH ? Math.round(topV / topH * 100) : 0;
  const kalanGun = 6 - ((new Date().getDay() + 6) % 7);
  const motivasyon = toplamYuzde >= 100 ? 'Harika hafta! Kotan tamam, şimdi kategoride öne geç.' : toplamYuzde >= 70 ? 'Bitişe çok az kaldı, bu hafta senin.' : toplamYuzde >= 40 ? 'Yarıyı geçtin, ritmi bozma.' : toplamYuzde > 0 ? 'İyi başladın, her gün küçük bir adım yeter.' : 'Hafta yeni başladı, ilk adımı bugün at.';
  return `<section class="kart bozet bvip${kisa ? ' bkisa' : ''}">
    <div class="bozk">
      <div class="bvbas">
        <div class="halka bvtop" style="--c:${toplamYuzde >= 100 ? '#22C55E' : '#5B9BFF'}"><svg viewBox="0 0 120 120" role="img" aria-label="Haftalık kota yüzde ${toplamYuzde}"><circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="11"/><circle cx="60" cy="60" r="50" fill="none" stroke="url(#bvgrad)" stroke-width="11" stroke-linecap="round" stroke-opacity="${toplamYuzde ? 1 : 0}" stroke-dasharray="${(toplamYuzde / 100 * 314.16).toFixed(1)} 314.16" transform="rotate(-90 60 60)"/><defs><linearGradient id="bvgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7DD3FC"/><stop offset="1" stop-color="${toplamYuzde >= 100 ? '#22C55E' : '#3B82F6'}"/></linearGradient></defs><text x="60" y="68" text-anchor="middle">${toplamYuzde}</text></svg><span class="bvyuz">%</span></div>
        <div class="bvmetin">
          <small>${haftaYaz(wk)} · ${kalanGun ? kalanGun + ' gün kaldı' : 'bugün son gün'}</small>
          <h2>Disiplin kotası <b>${tamam}/5</b></h2>
          ${kisa ? '<button class="link" data-git="yaris">Kalanlar ve sıralama ›</button>' : `<p>${esc(motivasyon)}</p>`}
        </div>
      </div>
      <div class="halkalar bvhalkalar">${o.kota.map(q => halkaRenk(q)).join('')}</div>
      ${kisa ? '' : e.length ? `<div class="bvcip"><small>Kalan işler</small>${o.kota.filter(q => !q.ok).map(q => `<button data-git="kaydet"><i style="background:${KOTA_RENK[q.id] || '#5B9BFF'}"></i>${q.h - q.v} ${esc(EK_AD[q.id] || q.ad)}</button>`).join('')}</div>` : '<div class="bvcip tamam">✓ Ortak kota tamam. Kategori şartını da tutturursan havuz hakkı senin.</div>'}
    </div>
    ${kisa ? '' : `<div class="bozy">
      <div class="bvesik"><div class="bar"><i style="width:${uOran}%"></i></div><span class="bvbayrak" title="Havuz hakkı eşiği">🏁 ${ESIK}</span></div>
      <p class="not">${o.uretim >= ESIK ? 'Üretim eşiğini geçtin, havuz hakkına adaysın.' : 'Üretim eşiğine ' + (ESIK - o.uretim) + ' puan: ' + Math.ceil((ESIK - o.uretim) / PUAN.sunum1) + ' sunum yeter.'}</p>
    </div>`}
  </section>`;
}
function vBugun(k) {
  const wk = BU();
  const bekleyen = S.kayitlar.filter(x => x.k === k && x.durum === 'bekliyor');
  const f = n => typeof window[n] === 'function' ? window[n]() || '' : '';
  /* Takvim, konuşulacaklar ve süren işlemler kendi ekranlarında; verileri yine burada istenir (günün planı ve büyük düğmeler okur) */
  ['tkYukle', 'kisiYukle', 'isYukle'].forEach(n => { if (!S.goz && typeof window[n] === 'function') window[n](); });
  const firsat = ['bugunVitrinKart', 'bugunGbKart', 'bugunAliciUyari', 'bugunFsboDusus', 'bugunFsboUygun', 'bugunOrtakKart', 'bugunYetkiUzat', 'bugunKiraKart', 'bugunOzelGunKart', 'bugunRefKart'].map(f).filter(Boolean);
  const ozetK = [f('bugunHaftaKart'), f('bugunPortfoyKart')].filter(Boolean);
  const basliklar = L => [...new Set(L.map(h => { const m = /<h2>([^<]*)/.exec(h); return m ? m[1].replace(/\$\{.*?\}/g, '').trim() : ''; }).filter(Boolean))];
  const grup = (id, ad, ikon, L, alt) => L.length ? `<details class="bgrup" data-bgrup="${id}"${bgAcik(id) ? ' open' : ''}><summary><span class="bgik">${ikon}</span><span class="f"><b>${ad} <em>${L.length}</em></b><small>${esc(alt || basliklar(L).slice(0, 3).join(' · '))}</small></span><i class="bgok" aria-hidden="true"></i></summary><div class="bgic">${L.join('')}</div></details>` : '';
  return `
  <header class="ust"><div class="kim">${FOTO(k, KISI[k], "buyuk")}<div><div class="alt">${haftaYaz(wk)} haftası</div><h1>Merhaba, ${esc(KISA(k))}</h1></div></div></header>
  ${f('kisayolKart')}${f('kyBugunKart')}${f('bugunDuyuruKart')}
  <div class="bkol bsol">
    ${f('bugunPlanKart')}
    ${bekleyen.length ? `<section class="kart uyari"><h2>Kontrol bekleyen ${bekleyen.length} kayıt</h2><p class="not">Belge kontrolü bitince puanın yazılır. ${bekleyen.map(x => esc(AD[x.t])).join(', ')}</p></section>` : ''}
    ${kotaKarti(k, true)}
  </div>
  <div class="bkol bsag">
    ${firsat.length || ozetK.length ? '<h3 class="bbas">Fırsatlar ve özet</h3>' : ''}
    ${grup('firsat', 'Fırsatlar ve uyarılar', '🔔', firsat)}
    ${grup('ozet', 'Haftam ve portföyüm', '📊', ozetK, 'Haftalık özet · Portföyüm')}
  </div>`;
}
/* Bugün ekranındaki açılır başlıklar: telefonda kapalı, bilgisayarda açık başlar; kişinin seçimi hatırlanır */
const BG_ACIK = {};
function bgAcik(id) { return id in BG_ACIK ? BG_ACIK[id] : window.innerWidth >= 1100; }
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details.bgrup')) BG_ACIK[d.dataset.bgrup] = d.open; }, true);
let YR_SON = '', YR_T = 0;
function vYaris(k) {
  const wk = BU(), s = sonuc(wk), kat = S.ysekme;
  /* giriş animasyonu yalnız sekme değişince ya da sayfaya dönünce; veri tazelenince tekrar oynamaz */
  const anim = kat !== YR_SON || Date.now() - YR_T > 6000; YR_SON = kat; YR_T = Date.now();
  const L = s.L[kat], i = L.findIndex(o => o.k === k);
  const kalanGun = 6 - ((new Date().getDay() + 6) % 7);
  const KATIK = { Islem: '🤝', Portfoy: '🏠', Uretim: '⚡' };
  /* sekmeler: her kategoride kendi sıran */
  const sekme = ['Islem', 'Portfoy', 'Uretim'].map(x => { const n = s.L[x].findIndex(o => o.k === k) + 1; return `<button role="tab" class="ysk${x === kat ? ' sec' : ''}" aria-selected="${x === kat}" data-ysek="${x}"><span class="yskik">${KATIK[x]}</span><span class="f"><b>${KATAD[x]}</b><small>${n ? n + '. sıradasın' : 'sırada değilsin'}</small></span>${n && n <= 3 ? `<i>${['🥇', '🥈', '🥉'][n - 1]}</i>` : ''}</button>`; }).join('');
  /* kürsü: ilk üç (2-1-3 dizilişi), altında senin satırın */
  const kursu = [1, 0, 2].map(j => { const o = L[j]; if (!o) return `<div class="ykb bos y${j + 1}"><div class="ykbas"></div><div class="ykblok"><b>${j + 1}</b></div></div>`; const ben = o.k === k; return `<div class="ykb y${j + 1}${ben ? ' ben' : ''}"><div class="ykbas"><span class="ykfoto">${FOTO(o.k)}<span class="ykmad">${['🥇', '🥈', '🥉'][j]}</span></span><b>${ben ? 'Sen' : esc(KISA(o.k))}</b><small>${deger(kat, o)}</small></div><div class="ykblok"><b>${j + 1}</b></div></div>`; }).join('');
  const benSatir = i >= 3 ? `<div class="ybenn"><span class="ysira">${i + 1}</span>${FOTO(k)}<div class="f"><b>Sen</b><small>${deger(kat, L[i])}</small></div><em>${i + 1 - 3} sıra sonra ilk üçtesin</em></div>` : i < 0 ? `<div class="ybenn yok"><span class="ysira">–</span>${FOTO(k)}<div class="f"><b>Sen</b><small>Bu kategoride henüz kaydın yok</small></div><em>İlk kayıtla sıraya gir</em></div>` : '';
  const gecen = sonuc(ekle(wk, -7)), kendi = ozet(k, wk);
  /* Umut 28.12 sadeleştirme: önce kişinin kendi haftası; sıralama, kayıtlar ve kurallar kapalı başlıkta. Hesap aynı. */
  const siraOzet = ['Islem', 'Portfoy', 'Uretim'].map(x => { const n = s.L[x].findIndex(o => o.k === k) + 1; return KATAD[x] + ' ' + (n ? n + '.' : '–'); }).join(' · ');
  const ygrup = (id, ikon, ad, alt, ic) => `<details class="bgrup" data-bgrup="${id}"${BG_ACIK[id] ? ' open' : ''}><summary><span class="bgik">${ikon}</span><span class="f"><b>${ad}</b><small>${esc(alt)}</small></span><i class="bgok" aria-hidden="true"></i></summary><div class="bgic">${ic}</div></details>`;
  return `
  <header class="ust"><div><div class="alt">${haftaYaz(wk)} · Pazar 23:59'da kapanır</div><h1>Bu hafta</h1></div></header>
  ${kotaKarti(k)}
  ${ygrup('ysira', '🏆', 'Sıralama', siraOzet, `<div class="ysizg">
  <div class="ysekme" role="tablist">${sekme}</div>
  <section class="kart ykursu${anim ? ' ygir' : ''}"><i class="ypar" aria-hidden="true">${'<b></b>'.repeat(14)}</i>
    <div class="sb"><h2>${KATIK[kat]} ${KATAD[kat]} sıralaması</h2><span class="ygeri">⏳ ${kalanGun ? kalanGun + ' gün kaldı' : 'bugün kapanıyor'}</span></div>
    ${L.length ? `<div class="ykurs">${kursu}</div>` : '<p class="ybos">Bu kategoride henüz kayıt yok. İlk kaydı yapan ilk sıraya geçer.</p>'}
    ${benSatir}
  </section>
  <div class="ysag">
    <section class="kart yeski"><h2>🏆 Geçen haftanın birincileri <small>${haftaYaz(ekle(wk, -7))}</small></h2>
      ${['Islem', 'Portfoy', 'Uretim'].map(x => { const u = gecen.unvan[x], h = gecen.hak[x]; return `<div class="yesk"><span class="yskik">${KATIK[x]}</span><div class="f"><small>${KATAD[x]}</small><b>${u.length ? esc(u.map(KISA).join(' / ')) : x === 'Uretim' ? 'Eşiği geçen yok' : 'Kayıt yok'}</b></div><span class="pill ${h.length ? 'yesil' : ''}">${h.length ? 'Hak: ' + esc(h.map(KISA).join(' / ')) : 'hak yok'}</span></div>`; }).join('')}
    </section>
  </div></div>`)}
  ${ygrup('ykayit', '🗓', 'Bu haftaki kayıtlarınız', kendi.r.length ? `${kendi.r.length} kayıt · ${kendi.uretim} puan` : 'Henüz kayıt yok', haftaSeridi(k))}
  ${ygrup('ykural', '📘', 'Nasıl hesaplanır', 'Havuz hakkı, puan ve değer', `
    <section class="kart yhavuz"><h2>Havuz hakkı nasıl kazanılır</h2>
      <ol><li><b>Kategorinde birinci ol</b><span>Birincinin kotası eksikse hak sıradakine geçer. Eşit birincilerin hepsi hak alır.</span></li><li><b>Ortak kotayı tamamla</b><span>${KOTA.musteri} müşteri takip, ${KOTA.story} story, ${KOTA.icerik} içerik, FSBO, ${KOTA.gun} aktif gün.</span></li><li><b>Kategori şartı</b><span>İşlem: kapanış ya da Kapora İste / Kira Masası kaydı. Portföy: 1 yetki. Üretim: ${ESIK} puan, 1 sunum ve 1 imzalı gösterim. Sıra İşlem → Portföy → Üretim; bir kişi haftada bir hak alır.</span></li></ol>
    </section>
    <section class="kart ykur"><h2>Sıralamalar neyi sayar</h2>
      <p class="not"><b>İşlem sıralaması:</b> kapanışlarınız puan değil "değer" toplar. Bir satılık kapanış ${ISLEM_AG.satilik} değer, bir kiralık kapanış ${ISLEM_AG.kiralik} değerdir. Hedef ya da zorunluluk yoktur; ne kadar çok kapanış, o kadar yüksek değer. Ortak işlemde yalnızca payınız kadarı yazılır. Kapora İste ve Kira Masası kayıtları değer getirmez, yalnızca eşitlikte sizi öne geçirir. Örnek: 1 satılık + 2 kiralık = ${ISLEM_AG.satilik + 2 * ISLEM_AG.kiralik} değer.</p>
      <p class="not"><b>Üretim:</b> havuz hakkı için en az ${ESIK} puan gerekir.${s.unvan.Uretim.length ? '' : ' Şu an eşiği geçen yok.'}</p>
      <p class="not"><b>Portföy:</b> yetki sayısı; eşitlikte ilk yetkiyi alan öndedir.</p></section>`)}`;
}
function unvanListe(s) {
  return ['Islem', 'Portfoy', 'Uretim'].map(kat => `<div class="satir"><div class="f"><b>${KATAD[kat]}</b><small>${s.unvan[kat].length ? esc(s.unvan[kat].map(KISA).join(' / ')) : kat === 'Uretim' ? 'eşiği geçen yok' : 'kayıt yok'}</small></div><span class="pill ${s.hak[kat].length ? 'yesil' : ''}">${s.hak[kat].length ? 'Hak: ' + esc(s.hak[kat].map(KISA).join(' / ')) : 'hak yok'}</span></div>`).join('');}
