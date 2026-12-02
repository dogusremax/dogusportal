/* Doğuş Arena — "Başarıya Giden Yol" etkinlik şablonu (Umut, 2 Aralık 2026).
   Arena yönetiminde "Başarıya Giden Yol şablonunu ekle" ile içerik olarak kaydedilir; sonra panelden düzenlenir.
   Soru tipleri: acik (çok satırlı açık uçlu), sayi, tek, coklu, kaydir (0–100), cumle (cümle tamamlama). */
(function () {
  var ac = function (id, metin, kisa) { return { id: id, tip: 'acik', metin: metin, kisa: kisa, min: 3, max: 5 }; };
  var IDEAL = [
    ['Haftada kaç gün aktif çalışmalıdır?', 'Aktif çalışma günü', 'gün', 'hafta', 7],
    ['Haftada toplam kaç saat aktif mesleki çalışma yapmalıdır?', 'Aktif çalışma saati', 'saat', 'hafta', 100],
    ['Haftada kaç yeni FSBO araması yapmalıdır?', 'FSBO araması', 'arama', 'hafta', 500],
    ['Haftada kaç etki çevresi görüşmesi yapmalıdır?', 'Etki çevresi görüşmesi', 'görüşme', 'hafta', 500],
    ['Haftada kaç yeni kişiyle mesleki bağlantı kurmalıdır?', 'Yeni mesleki bağlantı', 'kişi', 'hafta', 500],
    ['Haftada kaç gün uzmanlık bölgesinde saha çalışması yapmalıdır?', 'Bölgede saha günü', 'gün', 'hafta', 7],
    ['Haftada kaç yeni mülk sahibiyle görüşmelidir?', 'Yeni mülk sahibi görüşmesi', 'görüşme', 'hafta', 500],
    ['Haftada kaç birinci portföy sunumu yapmalıdır?', '1. portföy sunumu', 'sunum', 'hafta', 100],
    ['Haftada kaç ikinci portföy sunumu yapmalıdır?', '2. portföy sunumu', 'sunum', 'hafta', 100],
    ['Haftada kaç değerleme raporu hazırlamalıdır?', 'Değerleme raporu', 'rapor', 'hafta', 100],
    ['Haftada kaç yer gösterme yapmalıdır?', 'Yer gösterme', 'gösterme', 'hafta', 200],
    ['Haftada kaç mevcut müşteri takip görüşmesi yapmalıdır?', 'Müşteri takip görüşmesi', 'görüşme', 'hafta', 500],
    ['Haftada kaç gün sosyal medyada aktif olmalıdır?', 'Sosyal medyada aktif gün', 'gün', 'hafta', 7],
    ['Haftada kaç özgün sosyal medya içeriği üretmelidir?', 'Özgün içerik', 'içerik', 'hafta', 200],
    ['Haftada kaç saat mesleki eğitime ayırmalıdır?', 'Mesleki eğitim saati', 'saat', 'hafta', 100],
    ['Ayda kaç yeni yetkili portföy kazanmayı hedeflemelidir?', 'Yeni yetkili portföy', 'portföy', 'ay', 100],
    ['Ayda kaç işlem gerçekleştirmeyi hedeflemelidir?', 'İşlem', 'işlem', 'ay', 100]
  ];
  var AYNA = [
    'Geçen hafta kaç gün aktif çalıştınız?',
    'Geçen hafta toplam kaç saat aktif mesleki çalışma yaptınız?',
    'Geçen hafta kaç yeni FSBO araması yaptınız?',
    'Geçen hafta kaç etki çevresi görüşmesi yaptınız?',
    'Geçen hafta kaç yeni kişiyle mesleki bağlantı kurdunuz?',
    'Geçen hafta kaç gün uzmanlık bölgenizde saha çalışması yaptınız?',
    'Geçen hafta kaç yeni mülk sahibiyle görüştünüz?',
    'Geçen hafta kaç birinci portföy sunumu yaptınız?',
    'Geçen hafta kaç ikinci portföy sunumu yaptınız?',
    'Geçen hafta kaç değerleme raporu hazırladınız?',
    'Geçen hafta kaç yer gösterme yaptınız?',
    'Geçen hafta kaç mevcut müşteri takip görüşmesi yaptınız?',
    'Geçen hafta kaç gün sosyal medyada aktif oldunuz?',
    'Geçen hafta kaç özgün sosyal medya içeriği ürettiniz?',
    'Geçen hafta kaç saat mesleki eğitime ayırdınız?',
    'Geçen ay kaç yeni yetkili portföy kazandınız?',
    'Geçen ay kaç işlem gerçekleştirdiniz?'
  ];
  var YD = ['Her zaman', 'Çoğunlukla', 'Bazen', 'Nadiren', 'Uygulamıyorum'];
  window.ARENA_SABLON_BGY = {
    tur: 'etkinlik',
    baslik: 'Başarıya Giden Yol',
    altBaslik: 'RE/MAX Doğuş · Danışman Gelişim Atölyesi',
    acilis: {
      satirlar: ['Birlikte düşünelim.', 'Birlikte değerlendirelim.', 'Birlikte geliştirelim.'],
      not: 'Bugün klasik bir eğitim yapmayacağız. Gayrimenkul danışmanlığı üzerine birlikte düşüneceğiz. Sorular soracağım, cevapları siz vereceksiniz. Amacımız ortak bir başarı modeli oluşturmak.'
    },
    kategoriler: ['Planlama', 'Çalışma disiplini', 'Bölge uzmanlığı', 'Portföy kazanımı', 'Müşteri kazanımı', 'Etki çevresi',
                  'Pazarlama', 'Sosyal medya', 'Müşteri takibi', 'Eğitim ve gelişim', 'Ekip çalışması', 'Profesyonellik'],
    bolumler: [
      { id: 'ideal', ad: 'İdeal Danışman', tema: 'enerjik', giris: 'Başarılı bir gayrimenkul danışmanı nasıl çalışır? Her soruya aklınıza gelen 3 ile 5 ayrı cevabı yazın.',
        not: '', sonuc: { tip: 'model', baslik: 'İDEAL GAYRİMENKUL DANIŞMANI', alt: 'Bu başarı modelini siz oluşturdunuz.' },
        gecis: 'Çok güzel bir başarı modeli ortaya çıkardınız. Şimdi bu modeli biraz daha somut hale getirelim.',
        sorular: [
          ac('i1', 'Başarılı bir gayrimenkul danışmanının haftalık çalışma planı nasıl olmalıdır?', 'Haftalık çalışma planı'),
          ac('i2', 'Bir gayrimenkul danışmanı uzmanlık bölgesinde başarılı olmak için neler yapmalıdır?', 'Bölge uzmanlığı'),
          ac('i3', 'Bir gayrimenkul danışmanı düzenli olarak yeni portföy kazanmak için neler yapmalıdır?', 'Yeni portföy'),
          ac('i4', 'Bir gayrimenkul danışmanı yeni alıcı ve kiracı müşteriler kazanmak için neler yapmalıdır?', 'Yeni alıcı ve kiracı'),
          ac('i5', 'Bir gayrimenkul danışmanı etki çevresini geliştirmek ve mevcut ilişkilerini canlı tutmak için neler yapmalıdır?', 'Etki çevresi'),
          ac('i6', 'Bir gayrimenkul danışmanı mülk sahiplerinin güvenini kazanmak için neler yapmalıdır?', 'Mülk sahibinin güveni'),
          ac('i7', 'Bir gayrimenkul danışmanı yetkili portföy kazanmak için nasıl hazırlanmalıdır?', 'Yetkili portföy hazırlığı'),
          ac('i8', 'Bir gayrimenkul danışmanı aldığı portföyü en doğru şekilde pazarlamak ve sonuçlandırmak için neler yapmalıdır?', 'Pazarlama ve sonuçlandırma'),
          ac('i9', 'Bir gayrimenkul danışmanı mevcut müşterilerini ve potansiyel müşterilerini nasıl takip etmelidir?', 'Müşteri takibi'),
          ac('i10', 'Bir gayrimenkul danışmanı sosyal medyada güvenilir bir uzman olarak konumlanmak için neler yapmalıdır?', 'Sosyal medya'),
          ac('i11', 'Bir gayrimenkul danışmanı mesleki bilgi ve becerilerini geliştirmek için neler yapmalıdır?', 'Mesleki gelişim'),
          ac('i12', 'Bir gayrimenkul danışmanı ofisinin, markasının ve ekip arkadaşlarının sunduğu imkânlardan nasıl yararlanmalıdır?', 'Ofis, marka ve ekip'),
          ac('i13', 'Başarılı bir gayrimenkul danışmanının vazgeçilmez günlük alışkanlıkları nelerdir?', 'Günlük alışkanlıklar'),
          ac('i14', 'Bir gayrimenkul danışmanının başarısını olumsuz etkileyen davranış ve alışkanlıklar nelerdir?', 'Olumsuz alışkanlıklar'),
          ac('i15', 'Çok başarılı bir gayrimenkul danışmanı ile ortalama bir gayrimenkul danışmanı arasındaki en önemli farklar nelerdir?', 'Çok başarılı ile ortalama farkı')
        ] },
      { id: 'mat', ad: 'Başarının Matematiği', tema: 'enerjik', giris: 'Başarılı bir danışman bunları ne sıklıkla yapmalı? Rakamları siz belirleyin.',
        not: '', sonuc: { tip: 'istatistik', baslik: 'SİZİN BELİRLEDİĞİNİZ BAŞARI STANDARTLARI', alt: '' },
        gecis: 'Artık başarılı bir gayrimenkul danışmanının ne yapması gerektiğini ve bunu hangi sıklıkta yapması gerektiğini belirledik. Üstelik bu rakamların hiçbirini ben söylemedim.',
        sorular: IDEAL.map(function (x, i) {
          return { id: 'm' + (i + 1), tip: 'sayi', metin: (i < 15 ? 'Başarılı bir danışman ' : 'Başarılı bir danışman ') + x[0].charAt(0).toLocaleLowerCase('tr') + x[0].slice(1),
                   kisa: x[1], birim: x[2], donem: x[3], min: 0, max: x[4] };
        }) },
      { id: 'ayna', ad: 'Ayna', tema: 'ciddi', giris: 'ŞİMDİ KENDİMİZE BAKALIM', not: '', sonucGizle: true,
        sonuc: { tip: 'yuzlesme', baslik: 'BÜYÜK YÜZLEŞME', alt: 'Ekip olarak belirlediğimiz standartlar ve ekip olarak gerçeklerimiz' },
        gecis: 'Bu tabloda kimsenin adı yok. Ama herkes kendi satırını telefonunda görüyor. Bu hedefleri sizin için başkası belirlemedi. Siz belirlediniz.',
        sorular: AYNA.map(function (m, i) {
          return { id: 'a' + (i + 1), tip: 'sayi', metin: m, kisa: IDEAL[i][1], birim: IDEAL[i][2], donem: IDEAL[i][3], min: 0, max: IDEAL[i][4],
                   hatirlamiyorum: true, eslesme: 'm' + (i + 1) };
        }) },
      { id: 'engel', ad: 'Gerçek Engel Nedir?', tema: 'ciddi', giris: 'Bilgi mi eksik, uygulama mı?', not: '',
        sonuc: { tip: 'yok', baslik: '', alt: '' }, gecis: '',
        sorular: [
          { id: 'e1', tip: 'tek', metin: 'Başarılı bir gayrimenkul danışmanı olmak için ne yapmanız gerektiğini biliyor musunuz?', kisa: 'Ne yapacağımı biliyor muyum?',
            secenekler: ['Kesinlikle biliyorum.', 'Büyük ölçüde biliyorum.', 'Kısmen biliyorum.', 'Yeterince bilmiyorum.'] },
          { id: 'e2', tip: 'tek', metin: 'Başarılı olmak için yapılması gerekenleri düzenli olarak uyguluyor musunuz?', kisa: 'Düzenli uyguluyor muyum?', secenekler: YD },
          { id: 'e3', tip: 'coklu', enFazla: 3, metin: 'Yapmanız gerektiğini bildiğiniz aktiviteleri yapmamanızın temel nedenleri nelerdir?', kisa: 'Yapmama nedenleri',
            secenekler: ['Plansızlık', 'Disiplin eksikliği', 'Erteleme alışkanlığı', 'Reddedilme korkusu', 'Motivasyon eksikliği', 'Zaman yönetimi',
                         'Bilgi ve beceri eksikliği', 'Sonuç alamayacağımı düşünmek', 'Kişisel veya ailevi sorumluluklar', 'Operasyonel işlerin fazla olması', 'Finansal koşullar', 'Diğer'] },
          { id: 'e4', tip: 'kaydir', metin: 'Bir önceki haftanın çalışma performansını 100 üzerinden kaç puanla değerlendirirsiniz?', kisa: 'Geçen haftaya puanım' },
          { id: 'e5', tip: 'tek', metin: 'Geçen haftaki çalışma performansınız 12 ay boyunca aynı şekilde devam ederse gelir hedefinize ulaşabilir misiniz?', kisa: '12 ay böyle giderse',
            secenekler: ['Kesinlikle evet', 'Büyük ihtimalle evet', 'Emin değilim', 'Büyük ihtimalle hayır', 'Kesinlikle hayır'] },
          { id: 'e6', tip: 'tek', metin: 'Başarınızı artırmak için şu anda en çok neye ihtiyacınız var?', kisa: 'En çok neye ihtiyacım var?',
            secenekler: ['Daha fazla bilgi', 'Daha fazla eğitim', 'Daha fazla motivasyon', 'Daha iyi planlama', 'Daha fazla disiplin', 'Daha fazla uygulama', 'Daha fazla destek'] },
          { id: 'e7', tip: 'kaydir', metin: 'Ofisinizin size sunduğu eğitim, teknoloji, marka, ekip ve broker desteğinden ne ölçüde yararlanıyorsunuz?', kisa: 'Ofis desteğinden yararlanma' },
          { id: 'e8', tip: 'tek', metin: 'Brokerınız sizi bir ay boyunca hiç takip etmese çalışma performansınız nasıl değişir?', kisa: 'Takip olmasa',
            secenekler: ['Artar.', 'Değişmez.', 'Biraz azalır.', 'Önemli ölçüde azalır.', 'Emin değilim.'] },
          { id: 'e9', tip: 'acik', min: 1, max: 1, metin: 'Başarınızı artırmak için kontrolünüz altında olan ancak yeterince kullanmadığınız en önemli şey nedir?', kisa: 'Kullanmadığım en önemli şey' },
          { id: 'e10', tip: 'acik', min: 1, max: 1, metin: 'Bugün kendi performansınızı geliştirmek için bir karar vermeniz gerekse bu karar ne olurdu?', kisa: 'Bugünkü kararım' }
        ] },
      { id: 'gelir', ad: 'Gelir Hedefi ve Çalışma Alışkanlıkları', tema: 'ciddi', giris: 'Bu bölümdeki cevaplar kişisel ve gizlidir. Tutarlar ekranda gösterilmez.', not: '',
        sonuc: { tip: 'bant', baslik: 'HEDEFLERİMİZ BÜYÜK. PEKİ ALIŞKANLIKLARIMIZ?', alt: '' }, gecis: '',
        sorular: [
          { id: 'g1', tip: 'sayi', gizli: true, metin: 'Önümüzdeki 12 ayda gayrimenkul danışmanlığından elde etmek istediğiniz kişisel gelir ne kadar?', kisa: 'Hedef gelir (12 ay)', birim: 'TL', min: 0, max: 1000000000 },
          { id: 'g2', tip: 'sayi', gizli: true, cevapsiz: true, metin: 'Son 12 ayda gayrimenkul danışmanlığından elde ettiğiniz kişisel gelir ne kadar?', kisa: 'Son 12 ay gelir', birim: 'TL', min: 0, max: 1000000000 },
          { id: 'g3', tip: 'tek', metin: 'Hedeflediğiniz gelire ulaşmak için mevcut çalışma alışkanlıklarınızı değiştirmeniz gerektiğini düşünüyor musunuz?', kisa: 'Alışkanlık değişmeli mi?',
            secenekler: ['Kesinlikle evet', 'Kısmen', 'Hayır'] },
          { id: 'g4', tip: 'acik', min: 3, max: 3, metin: 'Hedeflediğiniz gelire ulaşmak için hangi üç aktiviteyi artırmanız gerekiyor?', kisa: 'Artırmam gereken üç aktivite' },
          { id: 'g5', tip: 'kaydir', metin: 'Bugünkü çalışma disiplininiz ile gelecekte olmak istediğiniz danışman arasında ne kadar fark var?', kisa: 'Bugün ile hedefim arasındaki fark' }
        ] },
      { id: 'ofis', ad: 'Ofis Olarak Neyi Değiştirmeliyiz?', tema: 'enerjik', giris: 'Bu bölüm bizim için. Cevaplarınız tamamen anonim.', not: 'Ortaya çıkan ortak talepler üzerinden kendi gelişim ve destek taahhütlerinizi söyleyin.',
        sonuc: { tip: 'yok', baslik: '', alt: '' }, gecis: '',
        sorular: [
          { id: 'o1', tip: 'acik', min: 1, max: 5, metin: 'Daha verimli çalışabilmeniz için ofisinizden hangi destekleri bekliyorsunuz?', kisa: 'Beklenen destekler' },
          { id: 'o2', tip: 'acik', min: 1, max: 3, metin: 'Ofisimizde geliştirilmesi gerektiğini düşündüğünüz en önemli üç konu nedir?', kisa: 'Geliştirilmesi gereken üç konu' },
          { id: 'o3', tip: 'acik', min: 1, max: 5, metin: 'Hangi operasyonel işler sizi asıl gelir üreten aktivitelerden uzaklaştırıyor?', kisa: 'Uzaklaştıran operasyonel işler' },
          { id: 'o4', tip: 'acik', min: 1, max: 5, metin: 'Brokerınızın sizi daha başarılı hale getirmek için neyi farklı yapmasını isterdiniz?', kisa: 'Brokerdan beklenen' },
          { id: 'o5', tip: 'acik', min: 1, max: 5, metin: 'Ekip olarak birbirimizin başarısına daha fazla katkı sağlamak için neler yapabiliriz?', kisa: 'Ekip katkısı' }
        ] },
      { id: 'soz', ad: 'Kendime Verdiğim Söz', tema: 'guclu', giris: 'Cümleleri kendiniz için tamamlayın. Bu cevaplar yalnız sizin kartınızda yer alır.', not: '', sonucGizle: true,
        sonuc: { tip: 'kart', baslik: 'SÖZ KARTINIZ TELEFONUNUZDA', alt: 'Kaydedin, takviminize ekleyin, görünür bir yere koyun.' }, gecis: '',
        sorular: [
          { id: 's1', tip: 'cumle', gizli: true, metin: 'Bugüne kadar bildiğim halde yeterince yapmadığım aktivite…', kisa: 'Yeterince yapmadığım' },
          { id: 's2', tip: 'cumle', gizli: true, metin: 'Bugünden itibaren bırakacağım alışkanlık…', kisa: 'Bırakacağım alışkanlık' },
          { id: 's3', tip: 'cumle', gizli: true, metin: 'Yarından itibaren başlayacağım alışkanlık…', kisa: 'Başlayacağım alışkanlık' },
          { id: 's4', tip: 'cumle', gizli: true, metin: 'Daha istikrarlı şekilde yapacağım aktivite…', kisa: 'İstikrarlı yapacağım' },
          { id: 's5', tip: 'hedef', gizli: true, min: 3, max: 5, metin: 'Önümüzdeki 7 gün içinde gerçekleştireceğim en az üç ölçülebilir hedef', kisa: '7 günlük hedefler' },
          { id: 's6', tip: 'cumle', gizli: true, metin: 'Önümüzdeki 30 gün içinde ulaşmak istediğim sonuç…', kisa: '30 günlük sonuç' },
          { id: 's7', tip: 'cumle', gizli: true, metin: 'Bu hedeflere ulaşmak için ofisimden beklediğim destek…', kisa: 'Ofisten beklediğim destek' }
        ] }
    ],
    final: [
      'Başarılı olmak için ne yapmamız gerektiğini biliyoruz.',
      'Nasıl çalışmamız gerektiğini biliyoruz.',
      'Hangi aktiviteleri yapmamız gerektiğini biliyoruz.',
      'Ne kadar çalışmamız gerektiğini de biliyoruz.',
      'Peki neden yapmıyoruz?',
      'SORUN HER ZAMAN BİLGİ EKSİKLİĞİ DEĞİL.\nBAZEN SORUN, BİLDİKLERİMİZİ UYGULAMAMAMIZ.',
      'BİLMEK BAŞKA.\nYAPMAK BAŞKA.\nBAŞARMAK BAŞKA.'
    ]
  };
})();
