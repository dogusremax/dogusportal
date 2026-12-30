/* Doğuş Cep · Kira yenileme (Umut 13.12): Kira Takip tablosundaki (kapanış formundan aktarılan) sözleşmeler.
   E-posta hatırlatmaları aynen sürer; burada yenilemeye 70 gün kala Bugün kartı, yeni kira hesabı ve
   kiracıya / ev sahibine hazır mesaj. Yasal artış: son 12 ayın TÜFE ortalaması; oranlar ofisin mevcut TÜFE otomasyonundan
   (kira-artis.html, .github/workflows/kira-artis.yml her ayın 3–6'sı EVDS'ten günceller). Yenileme ayının oranı henüz
   açıklanmadıysa son açıklanan oranla TAHMİNİ hesap gösterilir ve bu açıkça yazılır.
   Hiçbir mesaj otomatik gitmez. */
const KR = { liste: null, oranlar: null, acik: null, yuk: false, t: 0 };
const KR_API = 'https://script.google.com/macros/s/AKfycby3N2cq5LI99_UgjzlxIjZr7looJz88Rft-BJ9E5ZgP9-ZmUEmoXARoIm717JAmTGuD/exec?servis=kiratakip';
const KRV = 'cep_kira_v1';
try { const c = JSON.parse(localStorage.getItem(KRV)); if (c && Date.now() - c.t < 864e5) { KR.liste = c.v; KR.uid = c.id; } } catch (e) {}
async function krYukle() {
  if (!CO() || CO().isAdmin || S.goz || KR.yuk) return;
  if (KR.uid && KR.uid !== CO().id) KR.liste = null;
  if (KR.t && Date.now() - KR.t < 30 * 60e3) return;
  KR.yuk = true;
  try {
    const r = await (await fetch(KR_API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action: 'cepKira', token: CO().token }) })).json();
    if (r && r.success) { KR.liste = r.kayitlar || []; KR.uid = CO().id; try { localStorage.setItem(KRV, JSON.stringify({ id: CO().id, t: Date.now(), v: KR.liste })); } catch (e) {} }
  } catch (e) {}
  KR.t = Date.now(); KR.yuk = false;
  if (S.sekme === 'bugun') ciz();
}
const KR_AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
async function krOranYukle() {
  if (KR.oranlar) return;
  KR.oranlar = [];
  try {
    const h = await (await fetch('/kira-artis.html?t=' + Math.floor(Date.now() / 36e5))).text();
    const t = (h.match(/<textarea id="veri">([\s\S]*?)<\/textarea>/) || [])[1] || '';
    KR.oranlar = t.split('\n').map(x => x.match(/^\s*(\S+)\s+(\d{4})\s*=\s*([\d.,]+)/)).filter(Boolean)
      .map(m => ({ ay: m[1] + ' ' + m[2], sira: +m[2] * 12 + KR_AY.indexOf(m[1]), oran: Number(m[3].replace(',', '.')) }))
      .filter(x => x.oran > 0 && x.sira > 0).sort((a, b) => b.sira - a.sira);
  } catch (e) {}
  if (S.sekme === 'bugun') ciz();
}
/* Yenileme ayının oranı; yoksa son açıklanan (tahmini) */
function krOran(tarih) {
  const L = KR.oranlar || []; if (!L.length) return null;
  const sira = +tarih.slice(0, 4) * 12 + (+tarih.slice(5, 7) - 1), ay = KR_AY[+tarih.slice(5, 7) - 1] + ' ' + tarih.slice(0, 4);
  const k = L.find(x => x.sira === sira); if (k) return { ...k, kesin: true };
  return { ...L[0], kesin: false, hedefAy: ay };
}
const krPara = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
const krSayi = s => Number(String(s || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '')) || 0;
function krYenileme(k) {   // bugünden sonraki ilk yıl dönümü
  if (!/^\d{4}-\d{2}-\d{2}$/.test(k.baslangic || '')) return null;
  const b = k.baslangic, bug = bugunYmd(); let y = +bug.slice(0, 4);
  let t = y + b.slice(4); if (t < bug) t = (y + 1) + b.slice(4);
  return { tarih: t, gun: gunFark(t) * -1, yil: +t.slice(0, 4) - +b.slice(0, 4) };
}
function krYaklasan() {
  return (KR.liste || []).filter(k => k.durum === 'Aktif').map(k => ({ k, y: krYenileme(k) }))
    .filter(x => x.y && x.y.gun >= 0 && x.y.gun <= 70).sort((a, b) => a.y.gun - b.y.gun);
}
function krMesaj(k, y, kime) {
  const o = krOran(y.tarih), eski = krSayi(k.kira), yeni = o ? eski * (1 + o.oran / 100) : 0;
  const ad = String(kime === 'kiraci' ? k.kiraci : k.sahip).split(' ')[0];
  const yuz = o ? '%' + String(o.oran).replace('.', ',') : '';
  const hesap = !o || !eski ? '' : o.kesin ? `${o.ay} yasal artış oranı ${yuz} (son 12 ayın TÜFE ortalaması). Mevcut ${krPara(eski)} kira, ${pfGun(y.tarih)} itibarıyla ${krPara(yeni)} olur.`
    : `${o.hedefAy} oranı ayın 3'ünde açıklanacak. Son açıklanan oran (${o.ay}, ${yuz}) ile mevcut ${krPara(eski)} kira yaklaşık ${krPara(yeni)} olur; kesin rakamı oran açıklanınca ileteceğim.`;
  if (kime === 'kiraci') return `Merhaba ${ad}, ${pfKisaAdres(k.adres)} adresindeki kira sözleşmenizin ${y.yil}. yılı ${pfGun(y.tarih)} tarihinde doluyor. ${hesap} Sorunuz olursa buradayım. ${CO().name}, RE/MAX Doğuş`;
  if (k.taahhut && k.tahliye) return `Merhaba ${ad}, ${pfKisaAdres(k.adres)} adresindeki kiracınızın tahliye taahhüdü ${pfGun(k.tahliye)} tarihinde. Eviniz boşalmadan yeni kiracı arayışına başlayabiliriz; isterseniz evi bu hafta görüp güncel kira değerini birlikte belirleyelim. ${CO().name}, RE/MAX Doğuş`;
  return `Merhaba ${ad}, ${pfKisaAdres(k.adres)} adresindeki kira sözleşmenizin ${y.yil}. yılı ${pfGun(y.tarih)} tarihinde doluyor. ${hesap} Kiracınıza bildirimi birlikte yapabiliriz. Ayrıca bölgedeki güncel kira değerini merak ederseniz ücretsiz rapor hazırlarım. ${CO().name}, RE/MAX Doğuş`;
}
function bugunKiraKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  if (!KR.oranlar) krOranYukle();
  krYukle();
  if (KR.uid !== CO().id) return '';
  const L = krYaklasan(); if (!L.length) return '';
  const son = (KR.oranlar || [])[0];
  return `<section class="kart krkart"><div class="sb"><h2>🔑 Kira yenilemesi yaklaşıyor</h2><b class="num">${L.length}</b></div>
    ${son ? `<p class="not">Son açıklanan: ${esc(son.ay)} <b>%${String(son.oran).replace('.', ',')}</b> (12 aylık TÜFE ortalaması). Her ayın oranı o ayın 3'ünde açıklanır.</p>` : ''}
    ${L.slice(0, 4).map(({ k, y }) => { const o = krOran(y.tarih), eski = krSayi(k.kira), yeni = o && eski ? eski * (1 + o.oran / 100) : 0; return `<div class="krsatir">
      <div class="f"><b>${esc(pfKisaAdres(k.adres))}</b><small>Kiracı ${esc(k.kiraci || '-')} · Ev sahibi ${esc(k.sahip || '-')}</small>
        <span class="krtarih">${esc(pfGun(y.tarih))} · ${y.gun} gün kaldı · ${y.yil}. yıl${k.taahhut && k.tahliye ? ' · <em>tahliye taahhüdü var</em>' : ''}</span>
        ${eski ? `<span class="fdfiyat"><s>${krPara(eski)}</s> → <b>${yeni ? (o.kesin ? '' : '≈ ') + krPara(yeni) : '?'}</b>${o && !o.kesin ? ` <em class="krtahmin">tahmini</em>` : o ? ' <em class="krkesin">kesin</em>' : ''}</span>` : ''}</div>
      <div class="fdbtn">${k.kiraciTel ? `<button class="ana" type="button" data-krmesaj="${esc(k.id)}|kiraci">Kiracıya mesaj</button>` : ''}${k.sahipTel ? `<button class="ana ikincil" type="button" data-krmesaj="${esc(k.id)}|sahip">Ev sahibine mesaj</button>` : ''}</div></div>`; }).join('')}
    <p class="not kucuk">Aynı hatırlatma 70 ve 7 gün kala e-postana da gelir.</p></section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !b.dataset.krmesaj) return;
  const [id, kime] = b.dataset.krmesaj.split('|'), k = (KR.liste || []).find(x => x.id === id); if (!k) return;
  const y = krYenileme(k);
  hmAc({ ad: String(kime === 'kiraci' ? k.kiraci : k.sahip).split(' ')[0], tel: kime === 'kiraci' ? k.kiraciTel : k.sahipTel }, 'bugun');
  HM.sec = 'kira'; HM.metin = krMesaj(k, y, kime); ciz();
});
/* Kişi detayı: kiracı ya da ev sahibi olduğu sözleşme */
function krKisiAlan(m) {
  if (!CO() || CO().isAdmin || S.goz || !KR.liste || KR.uid !== CO().id) return '';
  const t = String(m.tel || '').replace(/\D/g, '').slice(-10); if (t.length < 10) return '';
  const L = KR.liste.filter(k => [k.kiraciTel, k.sahipTel].some(x => String(x || '').replace(/\D/g, '').slice(-10) === t));
  return L.map(k => { const y = krYenileme(k); if (!y) return ''; const rol = String(k.kiraciTel || '').replace(/\D/g, '').slice(-10) === t ? 'Kiracı' : 'Ev sahibi';
    return `<div class="ogalan"><span>🔑 ${rol} · ${esc(pfKisaAdres(k.adres))} · kira yenileme <b>${esc(pfGun(y.tarih))}</b> (${y.gun} gün)</span></div>`; }).join('');
}
