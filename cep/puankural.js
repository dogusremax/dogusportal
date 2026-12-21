/* Doğuş Cep · Puan kuralları (Umut 20.12 önerisi "tek merkezden yönetilen 2027 puan motoru").
   Tablo tek yerde: Danışman Takip CepPuanKural.js (CEP_KURAL). Cep bunu cepVeri cevabıyla alır (motor.js kuralUygula),
   Danışman Takip skorbordu (Kod.js kayitPuan_) ve portal skorbord/TV ekranları (?action=puanKural) aynı tabloyu kullanır.
   Bu ekran yalnız okur; puan değiştirmez. Yalnız Umut ve Makbule (Uygulamalar › Yönetim, sekme 'pkr'). */
const pkYetkili = () => !!(CO() && CO().isAdmin && ['umut', 'makbule'].includes(CO().id));
const pkTR = d => d ? d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(0, 4) : '';
function pkFark() {
  if (!KURAL) return [];
  const f = [], y = KURAL_YEDEK;
  for (const k of new Set([...Object.keys(y.uretim), ...Object.keys(KURAL.uretim)])) if (y.uretim[k] !== KURAL.uretim[k]) f.push(`${AD[k] || k}: ${y.uretim[k] ?? '–'} → ${KURAL.uretim[k] ?? '–'}`);
  if (y.esik !== KURAL.esik) f.push(`Havuz eşiği: ${y.esik} → ${KURAL.esik}`);
  for (const k of Object.keys(y.kota)) if (KURAL.kota && y.kota[k] !== KURAL.kota[k]) f.push(`Kota ${k}: ${y.kota[k]} → ${KURAL.kota[k]}`);
  return f;
}
function vPuanKural() {
  if (!pkYetkili() || S.goz) return `<header class="ust"><div><h1>Puan kuralları</h1></div></header><section class="kart"><p class="not">Bu ekran yalnız Umut Bey ve Makbule Hanım'a açık.</p></section>`;
  const K = KURAL || KURAL_YEDEK, fark = pkFark();
  const durum = KURAL
    ? (fark.length ? `<div class="pkdurum uyari"><b>Sunucudaki tablo kullanılıyor</b><span>Cep'teki yedek tablo farklı: ${esc(fark.join(' · '))}. Yedek, sunucuya ulaşılamazsa devreye girer.</span></div>`
      : `<div class="pkdurum iyi"><b>✓ Tek tablo, her yerde aynı</b><span>Sürüm ${esc(K.surum || '')} · Cep, Danışman Takip skorbordu ve TV ekranı bu tablodan puanlıyor.</span></div>`)
    : `<div class="pkdurum uyari"><b>Yedek tablo kullanılıyor</b><span>Sunucudan kural tablosu gelmedi; Cep yedek tabloyla çalışıyor. Sayfayı yenileyince düzelir.</span></div>`;
  const sat = (ad, v, not) => `<div class="pksat"><span>${ad}${not ? `<small>${not}</small>` : ''}</span><b>${v}</b></div>`;
  const uretim = Object.keys(K.uretim).map(k => sat(esc(k === 'gosterim' ? 'Gösterim' : (AD[k] || k)), '+' + K.uretim[k], { gosterim: 'imzalı, co-op ve düz gösterim', kapora_ortak: 'iki danışmanlı kapora', egitim: 'Eğitimlerim\'de tamamlanan' }[k])).join('');
  const kotaAd = { musteri: 'Müşteri takip', story: 'Story & post', icerik: 'Sosyal medya içerik', fsbo: 'FSBO araması', gun: 'Aktif gün' };
  const kota = Object.keys(kotaAd).map(k => sat(kotaAd[k], (K.kota || {})[k] ?? '–', k === 'fsbo' ? 'aranabilir ilan azsa hedef o kadar' : '')).join('');
  const isl = K.islem || ISLEM_AG;
  return `<header class="ust"><div><small>Yönetim · tek kaynak</small><h1>Puan kuralları</h1></div></header>
  <section class="kart pkhero">
    <p class="not">${pkTR(K.gecerli || '2027-01-01')} – ${pkTR(K.bitis || '2027-03-31')} dönemi. Rehber gereği bu dönem içinde değişmez.</p>
    ${durum}
  </section>
  <div class="pkizgara">
    <section class="kart"><h2>Üretim puanı</h2>${uretim}
      <div class="pksat pkesik"><span>Havuz hakkı eşiği<small>Üretim kategorisinde, en az 1 sunum ve 1 imzalı gösterimle</small></span><b>${K.esik}</b></div></section>
    <section class="kart"><h2>Haftalık ortak kota</h2>${kota}<p class="not">Kota puan getirmez; havuz hakkı için tamamlanması gerekir. Hafta pazartesi başlar.</p></section>
    <section class="kart"><h2>İşlem</h2><p class="not">Kapanışlar puan değil "değer" toplar; hedef ya da zorunluluk yoktur.</p>${sat('Satılık kapanış', isl.satilik + ' değer')}${sat('Kiralık kapanış', isl.kiralik + ' değer')}${sat('Ortak kapanış', 'pay kadar', 'yalnızca payınız kadarı yazılır')}${sat('Kapora İste / Kira Masası', 'günde ' + (K.surecGunluk || 2), 'değer getirmez, yalnızca eşitlikte öne geçirir')}<p class="not">Örnek: 1 satılık + 2 kiralık = ${isl.satilik + 2 * isl.kiralik} değer.</p></section>
    <section class="kart"><h2>Puansız kayıtlar</h2>${sat('Yetki', 'Portföy', 'Portföy kategorisinde sayılır, Üretim puanı yok')}${sat('Story, içerik, FSBO, müşteri takip', 'kota')}${sat('Emlak Konut nöbeti', 'yalnız kayıt', 'puan, kota, aktif gün getirmez')}${sat('Etki araması, Google yorumu', 'yalnız kayıt')}${sat('Aynı tür ' + (K.ciftKayitSn || 5) + ' sn içinde', 'sayılmaz', 'çok evli imzalı gösterim hariç')}</section>
  </div>
  <section class="kart"><h2>Bu tablo nerede kullanılıyor</h2>
    <ul class="pkyer"><li><b>Doğuş Cep</b> Yarış, Bugün, Haftalık özet, havuz hakkı</li><li><b>Danışman Takip skorbordu</b> 01.01.2027 sonrası sunum, gösterim, Kıbrıs, kapora, eğitim puanı</li><li><b>Portal skorbord ve TV ekranı</b> canlı akıştaki puanlar</li></ul>
    <p class="not">Tablo Danışman Takip'te tek dosyada durur. Değişirse hepsi aynı anda yeni puanı kullanır; ayrı ayrı düzeltmek gerekmez.</p></section>`;
}
