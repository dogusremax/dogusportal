/* Doğuş Cep · Kira yenileme (Umut 13.12): Kira Takip tablosundaki (kapanış formundan aktarılan) sözleşmeler.
   E-posta hatırlatmaları aynen sürer; burada yenilemeye 70 gün kala Bugün kartı, yeni kira hesabı ve
   kiracıya / ev sahibine hazır mesaj. Yasal artış: son 12 ayın TÜFE ortalaması (data/kira-oran.json, aylık).
   Hiçbir mesaj otomatik gitmez. */
const KR = { liste: null, oran: null, acik: null };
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
  const o = KR.oran, eski = krSayi(k.kira), yeni = o ? eski * (1 + o.oran / 100) : 0;
  const ad = String(kime === 'kiraci' ? k.kiraci : k.sahip).split(' ')[0];
  const hesap = o && eski ? `${o.ay} ayı yasal artış oranı %${String(o.oran).replace('.', ',')} (son 12 ayın TÜFE ortalaması). Mevcut ${krPara(eski)} kira, ${pfGun(y.tarih)} itibarıyla ${krPara(yeni)} olur.` : '';
  if (kime === 'kiraci') return `Merhaba ${ad}, ${pfKisaAdres(k.adres)} adresindeki kira sözleşmenizin ${y.yil}. yılı ${pfGun(y.tarih)} tarihinde doluyor. ${hesap} Sorunuz olursa buradayım. ${CO().name}, RE/MAX Doğuş`;
  if (k.taahhut && k.tahliye) return `Merhaba ${ad}, ${pfKisaAdres(k.adres)} adresindeki kiracınızın tahliye taahhüdü ${pfGun(k.tahliye)} tarihinde. Eviniz boşalmadan yeni kiracı arayışına başlayabiliriz; isterseniz evi bu hafta görüp güncel kira değerini birlikte belirleyelim. ${CO().name}, RE/MAX Doğuş`;
  return `Merhaba ${ad}, ${pfKisaAdres(k.adres)} adresindeki kira sözleşmenizin ${y.yil}. yılı ${pfGun(y.tarih)} tarihinde doluyor. ${hesap} Kiracınıza bildirimi birlikte yapabiliriz. Ayrıca bölgedeki güncel kira değerini merak ederseniz ücretsiz rapor hazırlarım. ${CO().name}, RE/MAX Doğuş`;
}
function bugunKiraKart() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  const L = krYaklasan(); if (!L.length) return '';
  return `<section class="kart krkart"><div class="sb"><h2>🔑 Kira yenilemesi yaklaşıyor</h2><b class="num">${L.length}</b></div>
    ${KR.oran ? `<p class="not">${esc(KR.oran.ay)} yasal artış: <b>%${String(KR.oran.oran).replace('.', ',')}</b> (12 aylık TÜFE ortalaması)</p>` : ''}
    ${L.slice(0, 4).map(({ k, y }) => { const eski = krSayi(k.kira), yeni = KR.oran && eski ? eski * (1 + KR.oran.oran / 100) : 0; return `<div class="krsatir">
      <div class="f"><b>${esc(pfKisaAdres(k.adres))}</b><small>Kiracı ${esc(k.kiraci || '-')} · Ev sahibi ${esc(k.sahip || '-')}</small>
        <span class="krtarih">${esc(pfGun(y.tarih))} · ${y.gun} gün kaldı · ${y.yil}. yıl${k.taahhut && k.tahliye ? ' · <em>tahliye taahhüdü var</em>' : ''}</span>
        ${eski ? `<span class="fdfiyat"><s>${krPara(eski)}</s> → <b>${yeni ? krPara(yeni) : '?'}</b></span>` : ''}</div>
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
