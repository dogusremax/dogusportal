/* Doğuş Cep · Alıcı hesaplayıcı (Umut 13.12 → 3): gösterimde müşterinin yanında açılır.
   Masraf: tapu harcı (alıcı %2 + satıcı %2, 492 sayılı Harçlar Kanunu), hizmet bedeli + KDV, döner sermaye (elle).
   Kredi: eşit taksit (konut kredisinde BSMV/KKDF yok). Bütçe: gelirin en fazla %50'si taksit kabulüyle.
   Faiz ve oranlar elle değişir; sonuçlar yaklaşıktır, bankanın onayına bağlıdır. Hiçbir şey kaydedilmez. */
const HS = { seg: 'masraf', v: { fiyat: '', hizmet: '2', doner: '', kredi: '', vade: '120', faiz: '2.49', gelir: '', pesinat: '', oran: '50' } };
const hsSayi = s => { const n = Number(String(s || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; };
const hsOran = s => { const n = Number(String(s || '').replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; };
const hsTL = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
function hsTaksit(P, ay, faiz) { const r = faiz / 100; return !P || !ay ? 0 : r ? P * r / (1 - Math.pow(1 + r, -ay)) : P / ay; }
function hsAnapara(T, ay, faiz) { const r = faiz / 100; return !T || !ay ? 0 : r ? T * (1 - Math.pow(1 + r, -ay)) / r : T * ay; }

function hsSonuc() {
  const v = HS.v, F = hsSayi(v.fiyat), hz = hsOran(v.hizmet), dn = hsSayi(v.doner), ay = hsSayi(v.vade), fz = hsOran(v.faiz);
  if (HS.seg === 'masraf') {
    if (!F) return { satir: [], ozet: '' };
    const tapu = F * 0.02, hizmet = F * hz / 100 * 1.2;
    const al = [['Tapu harcı (alıcı %2)', tapu], [`Hizmet bedeli (%${hz} + KDV)`, hizmet]].concat(dn ? [['Döner sermaye', dn]] : []);
    const top = F + al.reduce((a, x) => a + x[1], 0), satici = F - tapu - hizmet;
    return { satir: al.map(([a, b]) => [a, hsTL(b)]).concat([['Alıcının toplam ödeyeceği', hsTL(top), 1], ['Satıcının eline geçen (tahmini)', hsTL(satici)]]),
      ozet: `Ev fiyatı: ${hsTL(F)}\n${al.map(([a, b]) => a + ': ' + hsTL(b)).join('\n')}\nToplam: ${hsTL(top)}` };
  }
  if (HS.seg === 'kredi') {
    const P = hsSayi(v.kredi); if (!P || !ay) return { satir: [], ozet: '' };
    const t = hsTaksit(P, ay, fz);
    return { satir: [['Aylık taksit', hsTL(t), 1], ['Toplam geri ödeme', hsTL(t * ay)], ['Toplam faiz', hsTL(t * ay - P)], ['Gereken aylık gelir (taksit ≤ %50)', hsTL(t * 2)]],
      ozet: `Kredi: ${hsTL(P)}, ${ay} ay, aylık %${v.faiz}\nAylık taksit: ${hsTL(t)}\nToplam geri ödeme: ${hsTL(t * ay)}` };
  }
  const G = hsSayi(v.gelir), PS = hsSayi(v.pesinat), oran = hsOran(v.oran) || 50; if (!G || !ay) return { satir: [], ozet: '' };
  const T = G * oran / 100, P = hsAnapara(T, ay, fz), ev = (P + PS) / (1 + 0.02 + hz / 100 * 1.2);
  return { satir: [['Ödeyebileceği aylık taksit', hsTL(T)], ['Çekebileceği kredi (yaklaşık)', hsTL(P)], ['Bakabileceği ev fiyatı', hsTL(ev), 1]],
    ozet: `Aylık gelir: ${hsTL(G)}, peşinat: ${hsTL(PS)}\n${ay} ay, aylık %${v.faiz} faizle\nBakabileceğiniz ev fiyatı: yaklaşık ${hsTL(ev)} (masraflar düşülmüş)` };
}

const hsAlan = (id, ad, ipucu, mod) => `<label>${ad}${ipucu ? ` <span class="ipucu">${ipucu}</span>` : ''}<input data-hs="${id}" inputmode="${mod || 'numeric'}" autocomplete="off" value="${esc(HS.v[id])}"></label>`;
function hsSonucHtml() {
  const s = hsSonuc();
  if (!s.satir.length) return '<p class="not">Rakamları girince sonuç burada görünür.</p>';
  return `<dl class="hssonuc">${s.satir.map(([a, b, vur]) => `<div class="${vur ? 'vur' : ''}"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    <button class="ana ikincil hspay" type="button" data-hspay="1">Müşteriye WhatsApp'la gönder</button>`;
}
function vHesap() {
  const seg = [['masraf', 'Masraflar'], ['kredi', 'Kredi taksiti'], ['butce', 'Ne kadarlık ev?']];
  const form = HS.seg === 'masraf' ? hsAlan('fiyat', 'Ev fiyatı (TL)') + hsAlan('hizmet', 'Hizmet bedeli %', 'taraf başına, KDV hariç', 'decimal') + hsAlan('doner', 'Döner sermaye (TL)', 'isteğe bağlı, tapuda öğren')
    : HS.seg === 'kredi' ? hsAlan('kredi', 'Kredi tutarı (TL)') + hsAlan('vade', 'Vade (ay)') + hsAlan('faiz', 'Aylık faiz %', 'bankadan güncel oranı yaz', 'decimal')
    : hsAlan('gelir', 'Aylık net gelir (TL)', 'hane toplamı') + hsAlan('pesinat', 'Elindeki peşinat (TL)') + hsAlan('vade', 'Vade (ay)') + hsAlan('faiz', 'Aylık faiz %', '', 'decimal') + hsAlan('oran', 'Gelirin en fazla yüzde kaçı taksit?', '', 'decimal');
  return `<div class="kgeri"><button class="link" data-git="uyg">‹ Uygulamalar</button></div>
  <header class="ust"><div><div class="alt">Gösterimde müşterinin yanında</div><h1>Alıcı hesaplayıcı</h1></div></header>
  <div class="kseg">${seg.map(([id, ad]) => `<button data-hsseg="${id}" aria-selected="${HS.seg === id}">${ad}</button>`).join('')}</div>
  <section class="kart hsform">${form}</section>
  <section class="kart" id="hsSonuc">${hsSonucHtml()}</section>
  <p class="not hsnot">Yaklaşık hesaptır. Tapu harcı beyan edilen değer üzerinden alınır; kredi oranı ve tutarı bankanın onayına bağlıdır.</p>`;
}
document.addEventListener('input', e => {
  const id = e.target.dataset && e.target.dataset.hs; if (!id) return;
  HS.v[id] = e.target.value; const k = $('#hsSonuc'); if (k) k.innerHTML = hsSonucHtml();
});
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.hsseg) { HS.seg = d.hsseg; ciz(); return; }
  if (d.hspay) { const s = hsSonuc(); window.open('https://wa.me/?text=' + encodeURIComponent(s.ozet + '\n\nYaklaşık hesaptır.\n' + HM_IMZA()), '_blank', 'noopener'); }
});
