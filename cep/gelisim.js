/* Doğuş Cep · Gelişim planım (danışmanın kendi planı; Umut 20.12 "danışman kendi gelişim planını bana bir göster").
   Yönetimdeki "Nerede tıkanıyor" teşhisinin danışmana dönük, destekleyici hâli: oran, ofis karşılaştırması,
   başka danışman adı ve yönetici notu YOK. Puan getirmez. Sekme 'gpl', uygulama 'gelisim'.
   Veri: cepTikanma (danışmana yalnız kendi satırı + ofis toplamı döner). */
const GP_ODAK = {
  iletisim: { bas: 'Aramaları randevuya çevirmek', cumle: 'Telefonda emek veriyorsunuz. Bu ay odak, o emeğin daha çoğunu yüz yüze görüşmeye taşımak.' },
  ikna: { bas: 'Sunumu yetkiye çevirmek', cumle: 'Mal sahipleriyle masaya oturabiliyorsunuz. Bu ay odak, sunumun sonunda güveni yetkiye dönüştürmek.' },
  pazarlama: { bas: 'Portföyünüze alıcı getirmek', cumle: 'Portföyünüz var. Bu ay odak, ilanlarınızı daha çok alıcının görmesi ve gösterimlerin artması.' },
  disiplin: { bas: 'Müşterileri düzenli takip etmek', cumle: 'Müşterileriniz sizi tanıyor. Bu ay odak, her birine sırası gelince dokunmak; işlem çoğu zaman takipte çıkar.' }
};
const GP_GUCLU = {
  iletisim: 'Telefonda güven veriyorsunuz; aramalarınız randevuya dönüyor.',
  ikna: 'Sunumlarınız etkili; mal sahipleri size yetki veriyor.',
  pazarlama: 'Portföylerinize alıcı getirmeyi biliyorsunuz.',
  disiplin: 'Müşterilerinizi düzenli takip ediyorsunuz.'
};
const GP_ILK = ['Bu hafta ritim', 'Haftalık kotayı (müşteri takip, story, içerik, FSBO, aktif gün) dört hafta üst üste tamamlamak.'];
function vGelisim() {
  const ben = CO() && CO().id;
  if (!ben) return '';
  if (!TKN.v && !TKN.yuk && !TKN.hata) setTimeout(() => gpYukle(), 0);
  const hero = `<header class="ust"><div><small>Yalnız siz görürsünüz · puan getirmez</small><h1>Gelişim planım</h1></div></header>`;
  if (!TKN.v) return hero + `<section class="kart">${TKN.hata ? `<p class="mthata">${esc(TKN.hata)}</p>` : '<div class="iskelet"><i></i><i></i><i class="h"></i></div>'}</section>`;
  const T = tkTeshis(ben), x = T.ana, odakId = x ? x.a.id : null;
  const guclu = T.B.filter(b => b.d === 'iyi' && b.a.id !== odakId).sort((a, b) => b.rel - a.rel)[0];
  const odak = odakId ? GP_ODAK[odakId] : null;
  const odakK = odak ? `<section class="kart gpodak"><small>Bu ayın odağı</small><h2>${esc(odak.bas)}</h2><p>${esc(odak.cumle)}</p></section>`
    : T.eksik ? `<section class="kart gpodak"><small>Bu ayın odağı</small><h2>Ritmi oturtmak</h2><p>Plan çıkarmak için biraz daha kayda ihtiyacımız var. Dört hafta boyunca kota tamamlanınca size özel plan burada belirir.</p></section>`
    : `<section class="kart gpodak iyi"><small>Bu ayın odağı</small><h2>Bu ritmi korumak</h2><p>Her basamakta yolundasınız. Aynı tempoyu korumak ve bir üst hedefe hazırlanmak bu ayın işi.</p></section>`;
  const gucluK = guclu ? `<section class="kart gpguclu"><span aria-hidden="true">💪</span><div><small>Güçlü yanınız</small><p>${esc(GP_GUCLU[guclu.a.id])}</p></div></section>` : '';
  const adimlar = odakId ? TK_PLAN[odakId] : [GP_ILK[1], 'Her iş günü Cep\'i açıp günün işini kaydetmek.', 'Danışman Koçu\'yla haftalık plan yapmak.', 'Dördüncü hafta sonunda planı yeniden açıp neyin değiştiğine bakmak.'];
  const yol = `<section class="kart gpyol"><h2>4 haftalık yol</h2><ol class="tnhafta">${adimlar.map((m, i) => `<li${i === 0 ? ' class="simdi"' : ''}><small>${i === 0 ? 'Bu hafta' : i + 1 + '. hafta'}</small><span>${esc(m)}</span></li>`).join('')}</ol>
    <div class="tnpbtn"><button type="button" class="dnbtn" data-ac="dkoc">Koç'la prova yap</button><button type="button" class="dntemiz" data-ac="egitim">Eğitimlerim</button></div></section>`;
  const son = `<p class="not gpson">Bu plan bir not değil, yol haritası. Her pazartesi kayıtlarınıza göre yenilenir. Takıldığınız yerde Danışman Koçu'na ya da ofise yazabilirsiniz.</p>`;
  return hero + odakK + gucluK + yol + son;
}
async function gpYukle() {
  if (TKN.yuk) return; TKN.yuk = true;
  try { const r = await pfApi('cepTikanma', {}); if (r && r.success) { TKN.v = r; TKN.t = Date.now(); TKN.hata = ''; } else TKN.hata = (r && r.error) || 'Plan şu an alınamadı.'; }
  catch (e) { TKN.hata = 'Bağlantı hatası, yenile.'; }
  TKN.yuk = false; if (S.sekme === 'gpl') ciz();
}
