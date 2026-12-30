/* Doğuş Cep · Kurallar (Umut 28.12: "kaldır bir menü yap kurallar diye oraya koy"). Kaydet formlarındaki ve Performans'taki kural
   yazıları tek ekranda, konu konu kapalı başlıkta. Yalnız yazıdır; kuralı uygulayan formlar ve sunucudur. Sayılar canlı kural
   tablosundan (motor.js KOTA, PUAN, ESIK) ve formların kendi sabitlerinden okunur. Metinler yansız. */
function krKonular() {
  const p = t => '+' + PUAN[t], saat = SN_SAAT;
  return [
    ['havuz', '🎯', 'Havuz hakkı', 'Site talepleri kime gider', [
      ['Kategoride birinci olmak', 'Birincinin kotası eksikse hak sıradakine geçer. Eşit birincilerin hepsi hak alır.'],
      ['Ortak kotayı tamamlamak', `${KOTA.musteri} müşteri takip, ${KOTA.story} story, ${KOTA.icerik} içerik, FSBO, ${KOTA.gun} aktif gün.`],
      ['Kategori şartı', `İşlem: kapanış ya da Kapora İste / Kira Masası kaydı. Portföy: 1 yetki. Üretim: ${ESIK} puan, 1 sunum ve 1 imzalı gösterim.`],
      ['Sıra', 'İşlem → Portföy → Üretim. Bir kişi haftada bir hak alır.']]],
    ['siralama', '🏆', 'Sıralama ve puan', 'İşlem, Portföy, Üretim neyi sayar', [
      ['İşlem', `Kapanışlar puan değil "değer" toplar: satılık ${ISLEM_AG.satilik}, kiralık ${ISLEM_AG.kiralik}. Ortak işlemde yalnız pay kadarı yazılır. Hedef ya da zorunluluk yoktur. Kapora İste ve Kira Masası değer getirmez, yalnız eşitlikte öne geçirir.`],
      ['Portföy', 'Yetki sayısı; eşitlikte ilk yetkiyi alan öndedir.'],
      ['Üretim', `1. ve 2. sunum ${p('sunum1')}, Kıbrıs sunumu ${p('kibris')}, imzalı gösterim ${p('gosterim')}, kapora ${p('kapora')}, ortak kapora ${p('kapora_ortak')}${PUAN.egitim ? `, tamamlanan eğitim ${p('egitim')}` : ''}. Havuz hakkı için en az ${ESIK} puan gerekir.`],
      ['Hafta', 'Pazartesi başlar, Pazar 23:59\'da kapanır.']]],
    ['kota', '✅', 'Haftalık hedef', 'Her hafta tamamlanacak beş iş', [
      ['Müşteri takip', `${KOTA.musteri} kayıt: yeni müşteri ya da takip notu.`],
      ['Story / post ve içerik', `${KOTA.story} story / post ve ${KOTA.icerik} içerik; @remaxdogus etiketiyle, yönetim onayından sonra sayılır.`],
      ['FSBO araması', `En fazla ${KOTA.fsbo}; aranabilir ilan azsa hedef o kadar olur.`],
      ['Aktif gün', `${KOTA.gun} ayrı günde en az bir kayıt. Etki araması, Google yorumu ve Emlak Konut nöbeti gün saymaz.`]]],
    ['sunum', '📝', '1. ve 2. sunum', `Kişi ve adres · ${saat} saat içinde`, [
      ['Kime, hangi mülk', 'Kişinin adı, soyadı, cep telefonu ve mülkün adresi olmadan sunum puan getirmez.'],
      ['2. sunum', `Kayıtlı 1. sunumun devamıdır: en az ${SN_ARA_SAAT} saat sonra, en çok ${SN_IKINCI_GUN} gün içinde, her 1. sunuma bir kez.`],
      ['Tekrar yok', 'Aynı kişiye aynı mülk için ikinci 1. sunum açılmaz. Ofis ve ekip numaraları kabul edilmez.'],
      [`${saat} saat`, `Kayıt, sunumdan sonraki ${saat} saat içinde girilmeli; sistem kayıt anını sunum zamanı olarak yazar.`]]],
    ['kibris', '🏝', 'Kıbrıs sunumu', 'Müşteri ve proje · 24 saat içinde', [
      ['Kime anlatıldı', 'Müşterinin adı, soyadı ve cep telefonu olmadan Kıbrıs sunumu puan getirmez.'],
      ['30 günde bir', 'Aynı müşteriye 30 gün içinde ikinci Kıbrıs sunumu kaydı açılmaz.'],
      ['24 saat', 'Kayıt, sunumdan sonraki 24 saat içinde girilmeli. Sistem kayıt anını sunum zamanı olarak yazar. Ofis ve danışman numaraları kabul edilmez.']]],
    ['fsbo', '📞', 'FSBO araması', 'Arama, randevu, takip', [
      ['İlk arama', 'FSBO kotasına bir kez sayılır; ilan bir daha güncel listeye gelmez, "Aradığım ilanlar"da takibe geçer.'],
      ['Randevu', 'Mülk sahibi Müşteri Takip\'e eklenir. Yetki alınana kadar ilan diğer danışmanlarda "Ofisten biri görüşüyor" işaretiyle görünür; yetki alınınca listeden düşer.'],
      ['İstemiyor', 'İlan "Aradığım ilanlar"da bu etiketle kalır, takibe devam edilebilir; diğer danışmanlar da etiketi görür.'],
      ['Takip notu', 'Her not müşteri takip notu gibi sayılır (aynı ilana günde bir kez).'],
      ['Kendi ilanım', 'Listede olmayan ilan da eklenebilir, yalnız ekleyen görür. FSBO kotasına bir kez sayılır (haftada en çok 5). Telefonu olmayan ilanda mesaj sayılmaz, yalnız randevu sayılır.']]],
    ['etki', '📇', 'Etki çevresi', 'Ad, soyad, telefon', [
      ['Kim arandı', 'Ad, soyad ve telefon olmadan arama sayılmaz; elle sayı girilmez.'],
      ['Haftada bir kez', 'Aynı numara aynı hafta ikinci kez sayılmaz; not ve hatırlatma yine kaydedilir.'],
      ['Hatırlatma', 'Takvimim\'e düşer, günü gelince Bugün ekranında çıkar.']]],
    ['yetki', '🏠', 'Elle yüklenen yetki', 'Belgede kontrol edilenler', [
      ['İmzalar', 'Mülk sahibi ve danışman imzası tam olmalı.'],
      ['Bedel ve süre', 'Satış/kira bedeli ve yetki süresi yazılı olmalı.'],
      ['İmza tarihi', 'İmza bu hafta içinde atılmış olmalı.']]],
    ['sosyal', '📱', 'Sosyal medya', 'Story, post, reels, karusel', [
      ['Sınıf çevirmek sayılmaz', 'Story\'den reels yapmak, reels\'i ya da gönderiyi story\'de paylaşmak, aynı görsellerle karusel ↔ reels.'],
      ['Tekrar sayılmaz', 'Aynı açıklama ya da görsel 30 gün içinde ikinci kez; ofisin, Umut Bey\'in, Makbule Hanım\'ın paylaşımının kopyası.'],
      ['Günlük sınır', `Story / post günde ${SM_GUNLUK.story}, içerik günde ${SM_GUNLUK.icerik} sayılır.`],
      ['Portföy', 'Aynı portföy haftada bir kez içerik sayılır; story\'si günde bir.'],
      ['Reels ve karusel', 'Reels kendi çekiminiz, en az 15 sn. Karusel en az 3 kare; 2 kare gönderi sayılır.'],
      ['Ortak gönderi', 'İki danışmana yarım sayılır.'],
      ['Denetim', 'Sistemin yakalayamadığı tekrarı yönetim haftalık denetimde geçersiz sayar.']]]
  ];
}
const krListe = L => `<ul class="kykural">${L.map(([b, s]) => `<li><b>${esc(b)}</b><span>${esc(s)}</span></li>`).join('')}</ul>`;
function vKurallar() {
  return `<header class="ust"><div><div class="alt">Merak edilen başlığa dokunun</div><h1>Kurallar</h1></div></header>
  <div class="krliste">${krKonular().map(([id, ik, ad, alt, L]) => `<details class="bgrup" data-bgrup="kr-${id}"${BG_ACIK['kr-' + id] ? ' open' : ''}><summary><span class="bgik">${ik}</span><span class="f"><b>${ad}</b><small>${esc(alt)}</small></span><i class="bgok" aria-hidden="true"></i></summary><div class="kric">${krListe(L)}</div></details>`).join('')}</div>`;
}
/* Kaydet'te yarım form silinmesin diye konu yerinde açılır; Performans'tan gelince Kurallar ekranı o konu açık gelir */
const krYerinde = id => { const k = krKonular().find(x => x[0] === id); return k ? `<details class="krdet"><summary class="krbag">Kurallar <span aria-hidden="true">›</span></summary><section class="kart"><h2>${k[2]}</h2>${krListe(k[4])}</section></details>` : ''; };
const krBag = id => `<button type="button" class="krbag" data-kural="${id}">Kurallar <span aria-hidden="true">›</span></button>`;
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-kural]'); if (!b) return;
  Object.keys(BG_ACIK).filter(k => k.startsWith('kr-')).forEach(k => delete BG_ACIK[k]);
  if (b.dataset.kural) BG_ACIK['kr-' + b.dataset.kural] = true;
  S.sekme = 'kural'; ciz();
  const d = b.dataset.kural && document.querySelector(`details[data-bgrup="kr-${b.dataset.kural}"]`);
  window.scrollTo(0, d ? Math.max(0, d.getBoundingClientRect().top + window.scrollY - 90) : 0);
});
