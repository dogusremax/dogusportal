/* Doğuş Cep · Danışman Koçu (Umut 16.12: "danışman koçunu da devreye al, gözüksün sayfada").
   Koç İŞ içindir: hafta planı, bugün yapılacaklar, kota ve yarış, süreç ve uygulama soruları, arama provası.
   Duygu, moral, ruh hâli → Psikoloğum (cep/moral.js). İkisi karışmaz (Umut 16.12); koç bu konularda Psikoloğum'a yönlendirir.
   Danışman yalnız kendi verisiyle konuşur (sunucu Cep oturumundaki kişiyi kullanır). Yönetici danışman seçip onun gözünden dener.
   Sunucu: dogus-whatsapp-service CepKoc.js (action cepKoc; Koc.js motoru). Sohbetler mevcut Koç gibi KocLog'a yazılır.
   İçerik Koçu (Umut 20.12 "danışmanların bir eksiği de içerik bulamamak"): aynı ekran, sekme 'icoc', mod 'icerik'.
   Story/Reels/gönderi fikri + hazır açıklama metni + etiket; kendi portföyü ve story/içerik kotası özetle gider.
   Sosyal Medya Uzmanım (Umut 20.12 "sosyal medya ile alakalı a'dan z'ye güncel bilgiler olsun"): aynı ekran, sekme 'smu', mod 'sosyal'.
   Hesap kurulumu/ayarları, profil, çekim (ışık, ses, telefon), portföy fotoğrafı ve yapay zekâ düzenleme promptları; bilgi havuzu sunucuda SosyalBilgi.js.
   Günlük içerik fikri İçerik Koçu'nda kalır: iki ekran birbirine düğmeyle yönlendirir (icerik / sosyal bayrakları).
   İtirazlar (Umut 20.12 "itirazlara cevap kartını danışman koçunun içine koyalım"): 4. sekme 'itiraz'. Rehber (eklentiler.js ITIRAZ)
   koçun içinde açılır; her itirazda "Bana uyarla" (Soru sor'a rehber cevabıyla gider) ve "Prova et" (uygun senaryo) var.
   Eski 'itiraz' ekranı (Uygulamalar kartı, kısayol, arama) artık bu sekmeyi açar.
   Gelişim verisi (Umut 20.12): sunucu koça danışmanın KENDİ Gelişim planım rakamlarını verir (arama→randevu, sunum→yetki,
   yetki→gösterim, takip). Koç prova önerirse cevapta "Provayı başlat" düğmesi çıkar (r.prova = senaryo id). */
const DK_V = 'cep_koc_v1';
const DK = { m: null, dkMod: 'performans', mod: 'performans', senaryo: '', hedef: '', yuk: false, hata: '', kalan: null, not: null, notYuk: false };
const DK_MOD = [['performans', 'Haftam', 'Plan ve yapılacaklar'], ['soru', 'Soru sor', 'Süreç, uygulama, belge'], ['prova', 'Prova', 'Arama ve itiraz provası'], ['itiraz', 'İtirazlar', 'Hazır cevaplar']];
/* İtiraz → en yakın prova senaryosu (DK_SEN id'leri; sunucu Koc.js senaryoları) */
const DK_ITSEN = { 'Komisyon çok yüksek': 'fsbo', 'Kendim satarım': 'fsbo', 'Başka emlakçılara da verdim': 'yetki', 'Fiyatım bu, indirmem': 'dusuk', 'Acelem yok, bekleyeyim': 'hakSahibi', 'Yetki sözleşmesi imzalamak istemiyorum': 'yetki',
  'Komisyonu neden ben ödüyorum?': 'alici', 'Daha ucuzunu sahibinden buluyorum': 'alici', 'Düşünüp döneceğim': 'alici', 'Kredi çıkar mı bilmiyorum': 'alici', 'Fiyatı çok yüksek': 'alici', 'Sadece fiyat soracaktım': 'alici', 'Emlakçıyla çalışmıyorum': 'fsbo' };
const dkItSen = s => DK_ITSEN[String(s).replace(/^"|"$/g, '').replace(/\.$/, '')] || 'fsbo';
const dkItL = () => (typeof ITIRAZ !== 'undefined' ? ITIRAZ : []).flatMap(([g, l]) => l.map(([s, c]) => ({ g, s, c })));
function dkItiraz(kapali) {
  let i = 0;
  return `<div class="dkit"><p class="dkitnot">Ezberlemeyin, kendi cümlelerinizle söyleyin. Önce dinleyin, itirazı tekrar edin ("Yani hizmet bedelini yüksek buluyorsunuz"), sonra cevap verin ve bir sonraki adımı sorun.</p>
    ${(typeof ITIRAZ !== 'undefined' ? ITIRAZ : []).map(([g, l]) => `<div class="dkitg"><h3>${esc(g)}</h3>${l.map(([s, c]) => { const n = i++; return `<details class="itz"><summary>${esc(s)}</summary><p>${esc(c)}</p><div class="dkitbtn"><button type="button" data-dkuyarla="${n}"${kapali ? ' disabled' : ''}>${DK_IK.koc}<span>Bana uyarla</span></button><button type="button" data-dkprova="${n}"${kapali ? ' disabled' : ''}>${DK_IK.gonder}<span>Prova et</span></button></div></details>`; }).join('')}</div>`).join('')}
    ${kapali ? '<p class="not">"Bana uyarla" ve "Prova et" için soldan danışman seçin.</p>' : ''}</div>`;
}
const DK_CIP = {
  performans: ['Bugün ne yapayım?', 'Nerede gelişebilirim?', 'Kotamda ne eksik?', 'Bu haftaya plan çıkar', 'Sıralamada nasıl öne geçerim?', 'Havuz hakkı için ne lazım?'],
  icerik: ['Bugün ne paylaşayım?', 'Portföyümden bir Reels senaryosu yaz', 'Bu haftanın içerik planını çıkar', 'FSBO sahiplerine yönelik içerik', 'Yüzümü göstermeden ne çekebilirim?', 'Bölge bilgisi içeriği öner'],
  sosyal: ['Instagram hesabımı sıfırdan nasıl kurarım?', 'Bio\'m nasıl olmalı?', 'Portföy fotoğrafını ChatGPT\'de nasıl düzenlerim?', 'Telefonumun kamera ayarları nasıl olmalı?', 'Hangi mikrofonu ve ışığı almalıyım?', 'Haftada kaç story ve Reels atmalıyım?', 'Sosyal medyada ilan paylaşırken kural ne?'],
  soru: ['1. ve 2. sunumu nasıl kaydederim?', 'Yetki nasıl alınır, kaç puan?', 'Emlak Konut devrinde hangi belgeler lazım?', 'Satışta masraf ve vergi ne çıkar?', 'Kapora sürecinde sıra ne?', 'Kira Masası nasıl çalışır?', 'Tapuya hazırlıkta neler lazım?']
};
const DK_SEN = [['fsbo', 'Sahibinden ilan sahibi', '"Komisyon vermem, kendim satarım"'], ['yetki', 'Yetki sunumu', 'Fiyat yüksek, birden çok emlakçı'], ['alici', 'Kararsız alıcı', '"Düşünmem lazım, eşime soracağım"'], ['kiraci', 'Kiracı çift', 'Depozito ve kefil derdi'], ['kibris', 'Kıbrıs yatırımcısı', 'Tapu, güvenlik, kira getirisi'], ['dusuk', 'Fiyatta ısrarcı mal sahibi', '"Komşu daha pahalıya sattı"'], ['hakSahibi', 'Yeni anahtar alan hak sahibi', '"Kiraya mı vereyim, satayım mı?"'], ['etki', 'Eski müşteri, tanıdık', 'Etki çevresi araması']];
const DK_IK = {
  koc: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="#fff"/><path d="M17.5 6.5L21 3M18 3h3v3"/></svg>',
  gonder: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>',
  ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  icerik: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3"/><path d="M8 9.5l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L5 11.8l2-.3z"/></svg>',
  sosyal: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="5.8" r="2.6"/><circle cx="18" cy="18.2" r="2.6"/><path d="M8.3 10.8l7.4-3.7M8.3 13.2l7.4 3.7"/></svg>',
  kopya: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  kalp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M12 13.2s-3-1.8-3-3.6A1.6 1.6 0 0 1 12 8.8a1.6 1.6 0 0 1 3 .8c0 1.8-3 3.6-3 3.6z"/></svg>'
};
const dkYon = () => { const o = CO(); return !!(o && o.isAdmin && ['umut', 'makbule'].includes(o.id)); };
const dkKim = () => S.goz || (dkYon() ? DK.hedef : (CO() && CO().id)) || '';
const dkIc = () => S.sekme === 'icoc';
const dkSm = () => S.sekme === 'smu';   // Sosyal Medya Uzmanım
const dkIkon = () => DK_IK[dkIc() ? 'icerik' : dkSm() ? 'sosyal' : 'koc'];
const dkAyri = m => m === 'icerik' || m === 'sosyal';   // kendi ekranı olan modlar (Danışman Koçu sekmesine karışmaz)
const dkAnahtar = () => (CO() ? CO().id : '') + '|' + dkKim();

function dkOnbellek() {
  DK.m = { performans: [], soru: [], prova: [], icerik: [], sosyal: [], itiraz: [] };
  try {
    const c = JSON.parse(localStorage.getItem(DK_V));
    if (c && c.k === dkAnahtar() && Date.now() - (c.t || 0) < 3 * 864e5) { DK.m = Object.assign(DK.m, c.m || {}); DK.dkMod = c.mod && !dkAyri(c.mod) ? c.mod : DK.dkMod; DK.senaryo = c.senaryo || ''; }
  } catch (e) {}
}
function dkSakla() { try { const m = {}; Object.keys(DK.m).forEach(k => m[k] = DK.m[k].slice(-60)); localStorage.setItem(DK_V, JSON.stringify({ k: dkAnahtar(), t: Date.now(), m, mod: DK.dkMod, senaryo: DK.senaryo })); } catch (e) {} }

/* Cep'teki bu haftanın özeti (yalnız rakam): koç kota/yarış sorularını 2027 kurallarıyla cevaplasın */
function dkOzet() {
  const k = dkKim(); if (!k || typeof ozet !== 'function') return null;
  try {
    const wk = BU(), o = ozet(k, wk), x = {
      hafta: haftaYaz(wk), kota: o.kota.map(q => ({ id: q.id, ad: q.ad, yapilan: q.v, hedef: q.h, tamam: q.ok })), ortakKotaTamam: o.ortakOk,
      uretimPuani: o.uretim, kapanis: o.kapanis, surec: o.surec, yetki: o.yetki, sunum: o.sunum, gosterim: o.n('gosterim'), eksikler: eksikler(o)
    };
    try { const s = sonuc(wk); x.yaristakiYer = {}; ['Islem', 'Portfoy', 'Uretim'].forEach(kat => { const i = s.L[kat].findIndex(z => z.k === k); x.yaristakiYer[KATAD[kat]] = i < 0 ? 'henüz yok' : (i + 1) + '. sıra'; }); x.havuzHakki = Object.keys(s.hak).filter(kat => s.hak[kat].includes(k)).map(kat => KATAD[kat]); } catch (e) {}
    if (!S.goz && !dkYon() && typeof TK !== 'undefined' && TK.liste) {
      const b = typeof bugunYmd === 'function' ? bugunYmd() : new Date().toISOString().slice(0, 10), son = ekle(b, 7);
      x.takvim7Gun = TK.liste.filter(r => r.tarih >= b && r.tarih <= son && !r.bitti).slice(0, 10).map(r => (r.tarih + ' ' + (r.saat || '') + ' ' + (r.baslik || '')).trim().slice(0, 80));
    }
    if (dkIc()) {   // İçerik Koçu: kendi yayındaki portföyü (mal sahibi adı/telefonu ve tam adres gitmez)
      if (typeof PF !== 'undefined' && !PF.liste && typeof pfYukle === 'function') pfYukle();
      const P = (typeof PF !== 'undefined' && PF.liste) || [];
      x.portfoy = P.filter(p => p.durum === 'Yayında' || p.durum === 'Opsiyonlu').slice(0, 8).map(p => { const k = p.ilanKart || {}; return {
        tur: p.tur || '', bolge: String((typeof pfAdres === 'function' ? pfAdres(p.adres) : p.adres) || '').split(/[,/]/).slice(0, 2).join(',').replace(/\b(no|daire|d)\s*[:.]?\s*\d+\w*/gi, '').trim().slice(0, 50),
        baslik: String(k.baslik || '').slice(0, 80), oda: k.oda || '', m2: k.m2 || '', kat: k.kat || '', fiyat: k.fiyat || p.bedel || '', gosterim: (p.gosterim || []).length }; });
      x.icerikKota = o.kota.filter(q => q.id === 'story' || q.id === 'icerik').map(q => ({ ad: q.ad, yapilan: q.v, hedef: q.h, kalan: Math.max(0, q.h - q.v) }));
    }
    return x;
  } catch (e) { return null; }
}

async function dkApi(v) {
  const r = await fetch(TK_OFIS_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: 'cepKoc', cep: CO().token, danisman: dkKim() }, v)) });
  return r.json();
}
async function dkGonder(metin, goster) {
  metin = String(metin || '').trim();
  const L = DK.m[DK.mod];
  if (DK.yuk || !dkKim() || (!metin && L.length)) return;
  if (metin) L.push(goster ? { rol: 'ben', metin, goster, ts: Date.now() } : { rol: 'ben', metin, ts: Date.now() });
  DK.yuk = true; DK.hata = ''; dkSakla(); dkAkisYenile();
  try {
    const r = await dkApi({ islem: 'sohbet', mod: DK.mod, senaryo: DK.senaryo, ozet: DK.mod === 'prova' ? null : dkOzet(), mesajlar: L.map(x => ({ rol: x.rol, metin: x.metin })) });
    if (r && r.ok) { L.push({ rol: 'koc', metin: r.metin, ts: Date.now(), psiko: !!r.psiko, icerik: !!r.icerik, sosyal: !!r.sosyal, prova: r.prova || '' }); DK.kalan = r.kalan; }   // eski sohbetler kopyalanabilsin diye sıra L'de
    else DK.hata = (r && r.error) || 'Koç şu an cevap vermedi, rica etsem birazdan tekrar dener misiniz?';
  } catch (e) { DK.hata = navigator.onLine ? 'Bağlantı kurulamadı, birazdan tekrar deneyebilirsiniz.' : 'İnternet yok. Bağlantı gelince yeniden deneyebilirsiniz.'; }
  DK.yuk = false; dkSakla(); dkAkisYenile();
}
/* Hız (Umut 22.12): ekran açılınca sunucu danışmanın verisini, takvimi ve rehberi önden hazırlar; ilk cevap bunları beklemez.
   Yapay zekâ çağrısı yapmaz, cevabı beklenmez; aynı kişi için 5 dakikada bir. */
function dkHazirla() {
  const k = dkKim(), t = Date.now(); if (!k || (DK.hzKim === k && t - DK.hzT < 3e5)) return;
  DK.hzKim = k; DK.hzT = t; dkApi({ islem: 'hazirla' }).catch(() => {});
}
async function dkNotYukle() {
  if (DK.notYuk || DK.not || S.goz || dkYon()) return;
  DK.notYuk = true;
  try { const r = await dkApi({ islem: 'giris' }); if (r && r.ok && r.not) { DK.not = r.not; if (S.sekme === 'dkoc' || S.sekme === 'icoc' || S.sekme === 'smu') ciz(); } } catch (e) {}
}

/* ---- görünüm ---- */
const dkParagraf = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
function dkBalon(x, i) {
  return x.rol === 'koc'
    ? `<div class="mkb koc"><span class="mkav dkav">${dkIkon()}</span><div class="mkic">${dkParagraf(x.metin)}${(dkIc() || dkSm()) && i != null ? `<button type="button" class="dkkopya" data-dkkopya="${i}">${DK_IK.kopya}<span>Metni kopyala</span></button>` : ''}${x.prova && DK_SEN.some(z => z[0] === x.prova) ? `<button type="button" class="dkpsiac dkprovaac" data-dkprovasen="${esc(x.prova)}">${DK_IK.koc}<span>Provayı başlat · ${esc(DK_SEN.find(z => z[0] === x.prova)[1])}</span></button>` : ''}${x.psiko ? `<button type="button" class="dkpsiac" data-ac="moral">${DK_IK.kalp}<span>Psikoloğum'u aç</span></button>` : ''}${x.icerik && dkSm() ? `<button type="button" class="dkpsiac dkyonic" data-ac="icoc">${DK_IK.icerik}<span>İçerik Koçu'nu aç</span></button>` : ''}${x.sosyal && dkIc() ? `<button type="button" class="dkpsiac dkyonsm" data-ac="smu">${DK_IK.sosyal}<span>Sosyal Medya Uzmanım'ı aç</span></button>` : ''}</div></div>`
    : `<div class="mkb ben"><div class="mkic">${dkParagraf((x.goster || x.metin).replace(/^\[(DEĞERLENDİR|TEKRAR)\]$/, s => s === '[TEKRAR]' ? 'Baştan alalım' : 'Değerlendirir misiniz?'))}</div></div>`;
}
function dkKarsila() {
  const ad = KISA(dkKim()) || '';
  if (DK.mod === 'icerik') return `<p>Merhaba${ad ? ' ' + esc(ad) : ''}. Bugün ne paylaşacağınızı birlikte bulalım. Portföyünüze ve bu haftaki story/içerik kotanıza bakıp story, Reels ya da gönderi fikrini hazır açıklama metni ve etiketleriyle veririm.</p>`;
  if (DK.mod === 'sosyal') return `<p>Merhaba${ad ? ' ' + esc(ad) : ''}. Instagram, Facebook, LinkedIn, TikTok ve YouTube hesap kurulumu, profiliniz, çekim (ışık, ses, telefon ayarı), portföy fotoğrafı ve yapay zekâ ile düzenleme konusunda her şeyi sorabilirsiniz. Sosyal medyada yeni mi başlıyorsunuz, yoksa hesaplarınız hazır mı?</p>`;
  if (DK.mod === 'soru') return `<p>Merhaba${ad ? ' ' + esc(ad) : ''}. Süreç, belge, puan ya da Cep uygulamalarıyla ilgili her iş sorusunu sorabilirsiniz.</p>`;
  if (DK.mod === 'prova') return DK.senaryo ? '' : `<p>Bir senaryo seçin; ben müşteri olurum, siz konuşursunuz. Sonunda "Değerlendir" ile 10 üzerinden puan ve daha iyi cümle önerisi alırsınız.</p>`;
  return `<p>Merhaba${ad ? ' ' + esc(ad) : ''}. Bu haftanıza bakıp size kısa bir plan çıkarayım mı? Aşağıdan bir başlık seçebilir ya da doğrudan yazabilirsiniz.</p>`;
}
function dkAkis() {
  const L = DK.m[DK.mod] || [];
  const ilk = dkKarsila();
  const not = DK.mod === 'performans' && DK.not ? `<div class="mkb koc"><span class="mkav dkav">${dkIkon()}</span><div class="mkic dknot"><small>Haftalık notunuz · ${esc(DK.not.tarih)}</small><p>${esc(DK.not.metin)}</p></div></div>` : '';
  const karsila = not + (ilk ? `<div class="mkb koc"><span class="mkav dkav">${dkIkon()}</span><div class="mkic">${ilk}</div></div>` : '');
  let cip = '';
  if (DK.mod === 'prova' && !DK.senaryo) cip = `<div class="dksen">${DK_SEN.map(([id, ad, alt]) => `<button type="button" data-dksen="${id}"><b>${esc(ad)}</b><small>${esc(alt)}</small></button>`).join('')}</div>`;
  else if (DK.mod === 'prova' && L.length && !DK.yuk) cip = `<div class="mkbasla"><button type="button" data-dkcip="[DEĞERLENDİR]">Değerlendir</button><button type="button" data-dkcip="[TEKRAR]">Baştan al</button><button type="button" data-dksenyeni="1">Başka senaryo</button></div>`;
  else if (DK.mod !== 'prova' && !DK.yuk) cip = `<div class="mkbasla">${(DK_CIP[DK.mod] || []).filter(s => !L.some(x => x.metin === s)).slice(0, L.length ? 3 : 5).map(s => `<button type="button" data-dkcip="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
  const yaziyor = DK.yuk ? `<div class="mkb koc"><span class="mkav dkav">${dkIkon()}</span><div class="mkic mkyaz" aria-label="Yazıyor"><i></i><i></i><i></i></div></div>` : '';
  const hata = DK.hata ? `<p class="mkhata">${esc(DK.hata)} <button type="button" class="link" data-dktekrar="1">Tekrar dene</button></p>` : '';
  return karsila + L.map((x, i) => dkBalon(x, i)).join('') + yaziyor + hata + cip;
}
function dkAkisYenile() {
  const a = document.getElementById('dkAkis'); if (!a) return;
  a.innerHTML = dkAkis();
  const g = document.getElementById('dkGit'); if (g) g.disabled = DK.yuk;
  sifirDugme('[data-dktemiz]', (DK.m[DK.mod] || []).length, DK.yuk);   // Umut 20.12: mesajdan sonra da sıfırlanabilsin (önceden yalnız sayfa yenilenince açılıyordu)
  a.scrollTop = a.scrollHeight;
  if (window.innerWidth < 1100 && (DK.m[DK.mod] || []).length) { const y = document.getElementById('dkYaz'); if (y) y.scrollIntoView({ block: 'end', behavior: 'smooth' }); }
}
/* Sosyal Medya Uzmanım: platform ve konu kısayolları (dokununca soru olarak gider) */
const SM_KONU = [['Instagram', 'Instagram hesabımı profesyonel hesaba nasıl çeviririm, hangi ayarları yapmalıyım?'], ['Facebook', 'Facebook sayfası ve Meta Business Suite kurulumunu adım adım anlatır mısınız?'], ['LinkedIn', 'LinkedIn profilimi gayrimenkul danışmanı olarak nasıl düzenlemeliyim?'], ['TikTok', 'TikTok\'ta işletme hesabı mı kişisel hesap mı açmalıyım, nasıl kurarım?'], ['YouTube', 'YouTube kanalımı nasıl açarım, ne tür video koymalıyım?'], ['Fotoğraf', 'Portföy fotoğrafını nasıl çekerim ve ChatGPT\'de hangi promptla düzenlerim?'], ['Çekim', 'Video çekerken ışık, ses ve telefon ayarları nasıl olmalı?'], ['Yapay zekâ', 'Sosyal medya için hangi yapay zekâ uygulamalarını kullanmalıyım?']];
const dkKonuKapali = () => dkYon() && !S.goz && !DK.hedef;
function smKonuKart() {
  return `<div class="smkonu"><small>Bir konuya dokunun</small><div>${SM_KONU.map(([ad, soru]) => `<button type="button" data-dkcip="${esc(soru)}">${esc(ad)}</button>`).join('')}</div><p class="dkicnot">Bilgiler Aralık 2026 itibarıyla kontrol edildi. Platform menüleri değişebilir; günlük içerik fikri için İçerik Koçu'nu kullanabilirsiniz.</p></div>`;
}
function dkHaftaKart() {
  if (dkSm()) return dkKonuKapali() ? '' : smKonuKart();
  const o = dkOzet(); if (!o) return '';
  if (dkIc()) {
    const iq = o.kota.filter(z => z.id === 'story' || z.id === 'icerik'), kal = iq.reduce((t, z) => t + Math.max(0, z.hedef - z.yapilan), 0);
    return `<div class="dkhafta"><div class="dkhb"><small>Bu hafta · ${esc(o.hafta)}</small><b>${kal ? kal + ' paylaşım kaldı' : 'Story ve içerik tamam'}</b></div><ul>${iq.map(z => `<li class="${z.tamam ? 'ok' : ''}"><span>${esc(z.ad)}</span><b>${z.yapilan}<small>/${z.hedef}</small></b>${z.tamam ? `<i>${DK_IK.ok}</i>` : ''}</li>`).join('')}</ul><p class="dkicnot">@remaxdogus etiketlediğiniz paylaşım Cep'e kendiliğinden düşer. Story'de bahsetme etiketi, Reels ve gönderide kişi etiketi ya da ortak gönderi gerekir.</p></div>`;
  }
  const q = o.kota.map(z => `<li class="${z.tamam ? 'ok' : ''}"><span>${esc(z.ad)}</span><b>${z.yapilan}<small>/${z.hedef}</small></b>${z.tamam ? `<i>${DK_IK.ok}</i>` : ''}</li>`).join('');
  return `<div class="dkhafta"><div class="dkhb"><small>Bu hafta · ${esc(o.hafta)}</small><b>${o.ortakKotaTamam ? 'Ortak kota tamam' : (o.eksikler.length + ' kalem eksik')}</b></div><ul>${q}</ul></div>`;
}
function vKocum() {
  const geri = `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>`;
  if (!DK.m || DK._k !== dkAnahtar()) { dkOnbellek(); DK._k = dkAnahtar(); DK.hata = ''; }
  if (DK.itAc) { DK.itAc = false; DK.dkMod = 'itiraz'; }
  const ic = dkIc(), sm = dkSm(), ayri = ic || sm, hedefMod = ic ? 'icerik' : sm ? 'sosyal' : (DK.dkMod || 'performans');
  if (DK.mod !== hedefMod) DK.hata = ''; DK.mod = hedefMod;
  if (!DK.m[DK.mod]) DK.m[DK.mod] = [];
  const yon = dkYon() && !S.goz;
  dkNotYukle(); dkHazirla();
  if (!yon || DK.hedef) Promise.resolve().then(() => { const a = document.getElementById('dkAkis'); if (a) a.scrollTop = a.scrollHeight; });
  const L = DK.m[DK.mod] || [];
  const secici = yon ? `<label class="dksec"><span>Hangi danışmanın gözünden denensin?</span><select id="dkHedef"><option value="">Danışman seçin</option>${IDS.map(k => `<option value="${esc(k)}"${DK.hedef === k ? ' selected' : ''}>${esc(KISI[k] || k)}</option>`).join('')}</select></label>` : '';
  const tanit = sm ? `<section class="kart bvip mktan dktan smtan">
      <span class="mktanik">${DK_IK.sosyal}</span>
      <div><h2>Sosyal medyanızın uzmanı</h2>
      <p>Hesap kurulumu ve ayarları, profiliniz, ne sıklıkta paylaşacağınız, çekimde ışık, ses ve telefon ayarı, portföy fotoğrafını yapay zekâyla düzenleme promptları. Yeni başlayana da tecrübeliye de.</p>
      ${secici}${dkHaftaKart()}</div>
    </section>` : ic ? `<section class="kart bvip mktan dktan ictan">
      <span class="mktanik">${DK_IK.icerik}</span>
      <div><h2>Bugün ne paylaşacağınızı bulan koç</h2>
      <p>Portföyünüze, bölgenize ve güne bakar; story, Reels ya da gönderi fikrini hazır açıklama metni ve etiketleriyle verir. Kopyalayıp paylaşmanız yeter.</p>
      ${secici}${dkHaftaKart()}</div>
    </section>` : `<section class="kart bvip mktan dktan">
      <span class="mktanik">${DK_IK.koc}</span>
      <div><h2>İşinizi planlayan koç</h2>
      <p>Haftanızın rakamlarına bakar, bugün ne yapacağınızı söyler, süreç sorularınızı cevaplar, itirazlara hazır cevap verir, aramadan önce prova yaptırır.</p>
      ${secici}${dkHaftaKart()}</div>
    </section>`;
  const psiko = `<button type="button" class="pfkisa mkkisa dkpsi" data-ac="moral"><span class="mkr">${DK_IK.kalp}</span><b>Moral ve duygular için Psikoloğum</b><small>Koç işinizi konuşur; zor bir gün, isteksizlik, ruh hâli için Psikoloğum gizli ve ayrıdır.</small></button>`;
  const sekme = ayri ? '' : `<div class="dkmod" role="tablist">${DK_MOD.map(([id, ad, alt]) => `<button type="button" role="tab" aria-selected="${DK.mod === id}" class="${DK.mod === id ? 'ak' : ''}" data-dkmod="${id}"><b>${ad}</b><small>${alt}</small></button>`).join('')}</div>`;
  const kapali = yon && !DK.hedef, itm = !ayri && DK.mod === 'itiraz';
  const sohbet = `<section class="kart mksoh dksoh${ic ? ' icsoh' : sm ? ' smsoh' : ''}">
      <div class="mkust"><span class="mkav dkav">${dkIkon()}</span><div><b>${ic ? 'İçerik Koçu' : sm ? 'Sosyal Medya Uzmanım' : 'Danışman Koçu'}</b><small>${itm ? 'İtirazlara hazır cevaplar' : kapali ? 'Önce soldan danışman seçin' : DK.mod === 'prova' && DK.senaryo ? 'Prova: ' + esc((DK_SEN.find(s => s[0] === DK.senaryo) || [])[1] || '') : yon || S.goz ? esc(KISI[dkKim()] || '') + ' gözüyle deneme' : ic ? 'Story, Reels, gönderi fikri ve hazır metin' : sm ? 'Kurulum, profil, çekim, yapay zekâ' : 'Yapay zekâ destekli iş koçu'}</small></div>${DK.kalan != null && DK.kalan < 15 ? `<em class="dkkalan">Bugün ${DK.kalan} mesaj kaldı</em>` : ''}${kapali || itm ? '' : '<button type="button" class="mksifir" data-dktemiz="1" aria-label="Sohbeti sıfırla"' + (L.length ? '' : ' disabled title="Sohbet henüz boş"') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg><span>Sohbeti sıfırla</span></button>'}</div>
      ${sekme}
      ${itm ? `<div class="mkakis dkitakis">${dkItiraz(kapali)}</div>` : `<div class="mkakis" id="dkAkis" aria-live="polite">${kapali ? '<p class="not">Koçu bir danışmanın verisiyle denemek için soldan seçim yapabilirsiniz.</p>' : dkAkis()}</div>
      <form class="mkyaz" id="dkYaz" autocomplete="off"><textarea id="dkMetin" rows="1" placeholder="${DK.mod === 'prova' ? 'Müşteriye ne dersiniz?' : ic ? 'Ne paylaşmak istersiniz? Örn. Fikirtepe 2+1 için Reels' : sm ? 'Sorunuzu yazın. Örn. Instagram bio\'mu nasıl yazarım?' : 'Koça yazın…'}" aria-label="Mesajınız" maxlength="2000"${kapali || (DK.mod === 'prova' && !DK.senaryo) ? ' disabled' : ''}></textarea><button class="mkgit" id="dkGit" type="submit" aria-label="Gönder"${DK.yuk || kapali ? ' disabled' : ''}>${DK_IK.gonder}</button></form>`}
    </section>`;
  return geri + `<header class="ust"><div><div class="alt">${yon || S.goz ? 'Danışman gözüyle deneme' : ic ? 'Story, Reels, gönderi' : sm ? 'Kurulum, profil, çekim, yapay zekâ' : 'Plan, yapılacaklar, süreç, itirazlar'}</div><h1>${ic ? 'İçerik Koçu' : sm ? 'Sosyal Medya Uzmanım' : 'Danışman Koçu'}</h1></div></header>
    <div class="mkduzen dkduzen${L.length || itm ? ' dolu' : ''}"><div class="mksol">${tanit}${yon ? '' : psiko.replace('dkpsi', 'dkpsi dkpsi-d')}</div><div class="mksag">${sohbet}${yon ? '' : psiko.replace('dkpsi', 'dkpsi dkpsi-m')}</div></div>`;
}

/* ---- olaylar ---- */
document.addEventListener('click', e => {
  if (S.sekme !== 'dkoc' && S.sekme !== 'icoc' && S.sekme !== 'smu') return;
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.dkkopya) { const x = (DK.m[DK.mod] || [])[+d.dkkopya]; if (!x) return; const ok = () => { b.classList.add('ok'); b.querySelector('span').textContent = 'Kopyalandı'; setTimeout(() => { b.classList.remove('ok'); b.querySelector('span').textContent = 'Metni kopyala'; }, 1800); };
    const t = x.metin.replace(/\*\*(.+?)\*\*/g, '$1'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, () => {}); else { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (er) {} a.remove(); } return; }
  if (d.dkmod) { DK.mod = DK.dkMod = d.dkmod; DK.hata = ''; dkSakla(); ciz(); return; }
  if (d.dkcip) { dkGonder(d.dkcip); return; }
  if (d.dkuyarla || d.dkprova) {
    const x = dkItL()[+(d.dkuyarla || d.dkprova)]; if (!x || !dkKim()) return;
    if (d.dkuyarla) { DK.mod = DK.dkMod = 'soru'; DK.hata = ''; dkSakla(); ciz(); window.scrollTo(0, 0);
      dkGonder(`${x.g} itirazı: ${x.s.replace(/^"|"$/g, '')}\nOfis rehberindeki cevap: ${x.c}\nBu cevabı bana uyarlar mısınız? Müşteriye söyleyebileceğim kısa, doğal 2-3 cümle ve sonunda soracağım bir sonraki adım sorusu.`, `“${x.s.replace(/^"|"$/g, '')}” itirazına cevabı bana uyarlar mısınız?`); }
    else { DK.mod = DK.dkMod = 'prova'; DK.senaryo = dkItSen(x.s); DK.m.prova = []; DK.hata = ''; dkSakla(); ciz(); window.scrollTo(0, 0); dkGonder(''); }
    return;
  }
  if (d.dkprovasen) { if (!dkKim() || DK.yuk) return; DK.mod = DK.dkMod = 'prova'; DK.senaryo = d.dkprovasen; DK.m.prova = []; DK.hata = ''; dkSakla(); ciz(); window.scrollTo(0, 0); dkGonder(''); return; }   // Gelişim odağından prova (Umut 20.12)
  if (d.dksen) { DK.senaryo = d.dksen; DK.m.prova = []; dkSakla(); ciz(); dkGonder(''); return; }
  if (d.dksenyeni) { DK.senaryo = ''; DK.m.prova = []; dkSakla(); ciz(); return; }
  if (d.dktekrar) { DK.hata = ''; const L = DK.m[DK.mod], son = L[L.length - 1]; if (son && son.rol === 'ben') { L.pop(); dkGonder(son.metin, son.goster); } else dkGonder(''); return; }
  if (d.dktemiz) { if (DK.yuk || !confirm('Sohbet sıfırlansın mı? Bu sekmedeki mesajlar bu cihazdan silinir.')) return; DK.m[DK.mod] = []; if (DK.mod === 'prova') DK.senaryo = ''; DK.hata = ''; dkSakla(); ciz(); }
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
