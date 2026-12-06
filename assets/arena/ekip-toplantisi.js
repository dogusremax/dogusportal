/* Doğuş Arena — "Ekip Farkındalık Toplantısı" şablonu (Umut şartnamesi, 6 Aralık 2026, toplantı 7 Aralık).
   Bölüm 1 Giriş (Sahne 1–4, Soru 1–4) · Bölüm 2 Gelişme (Sahne 5–7, Soru 5–7, Yüzleşme, gerçek veri) · Bölüm 3 Sonuç (Sahne 8–10).
   Broker her sahneyi elle geçer. Cevaplar isimsiz; ekranda yalnız toplu sonuç. */
(function () {
  var sl = function (id, stil, o) { o.id = id; o.tip = 'slayt'; o.stil = stil; return o; };
  var tek = function (id, metin, kisa, sec, o) { o = o || {}; o.id = id; o.tip = 'tek'; o.metin = metin; o.kisa = kisa; o.secenekler = sec; return o; };
  var say = function (id, metin, kisa, birim, hizli, o) { o = o || {}; o.id = id; o.tip = 'sayi'; o.metin = metin; o.kisa = kisa; o.birim = birim; o.hizli = hizli; o.min = 0; o.max = o.max || 1000; o.donem = ''; return o; };
  var E3 = ['Evet', 'Hayır', 'Kararsızım'];
  var ACT = [ // [id, ad, soru, birim, hızlı, per, DT türleri]
    ['a1', 'Aktif çalışma günü', 'Haftada kaç gün aktif çalışırsınız?', 'gün / hafta', [1, 2, 3, 4, 5, 6, 7], 'hafta', 'GUN', 7],
    ['a2', 'Aktif çalışma süresi', 'Çalışılan günde kaç saat aktif çalışırsınız?', 'saat / gün', [2, 4, 6, 8, 10, 12], 'gun', null, 24],
    ['a3', 'FSBO araması', 'Günde kaç FSBO araması yaparsınız?', 'arama / gün', [0, 5, 10, 15, 20, 30], 'gun', ['fzbo'], 200],
    ['a4', 'Etki çevresi araması', 'Günde kaç etki çevresi araması yaparsınız?', 'arama / gün', [0, 3, 5, 10, 15, 20], 'gun', ['etki'], 200],
    ['a5', 'Müşteri takip araması', 'Günde kaç müşteri takip araması yaparsınız?', 'arama / gün', [0, 3, 5, 10, 15, 20], 'gun', ['musteri_not'], 200],
    ['a6', 'Yeni müşteri görüşmesi', 'Haftada kaç yeni müşteri görüşmesi yaparsınız?', 'görüşme / hafta', [0, 1, 2, 3, 5, 10], 'hafta', ['musteri_kayit'], 100],
    ['a7', 'Mal sahibi randevusu', 'Haftada kaç mal sahibi randevusu alırsınız?', 'randevu / hafta', [0, 1, 2, 3, 5, 10], 'hafta', ['sunum1', 'sunum2'], 100],
    ['a8', 'Uzmanlık bölgesi çalışması', 'Haftada kaç saat uzmanlık bölgesinde çalışırsınız?', 'saat / hafta', [0, 2, 4, 6, 8, 10], 'hafta', null, 80],
    ['a9', 'Sosyal medya paylaşımı', 'Haftada kaç sosyal medya paylaşımı yaparsınız?', 'paylaşım / hafta', [0, 1, 2, 3, 5, 7, 10], 'hafta', ['sosyal_medya', 'story', 'sosyal_medya_ortak', 'story_ortak'], 100],
    ['a10', 'Eğitim', 'Haftada kaç saat eğitime ayırırsınız?', 'saat / hafta', [0, 1, 2, 3, 4, 5, 10], 'hafta', null, 80],
    ['a11', 'Yeni yetkili portföy', 'Ayda kaç yeni yetkili portföy kazanırsınız?', 'portföy / ay', [0, 1, 2, 3, 4, 5, 8], 'ay', ['yetki'], 50]
  ];
  var Q2 = ACT.map(function (a) { return say('q2' + a[0], 'İdeal bir danışman: ' + a[2], a[1], a[3], a[4], { max: a[7] }); });
  var Q4 = [
    say('q4a', 'Bir yılın sonunda yıllık toplam işlem sayısı ne olmalı?', 'Yıllık işlem', 'adet', [3, 6, 9, 12, 18, 24], { max: 500 }),
    say('q4b', 'Yıllık kişisel brüt hizmet bedeli cirosu ne olmalı?', 'Yıllık ciro (TL)', 'TL', [250000, 500000, 750000, 1000000, 1500000, 2000000], { max: 100000000 }),
    say('q4c', 'Yıl içinde kaç yetkili portföy kazanılmış olmalı?', 'Yetkili portföy', 'adet', [3, 6, 9, 12, 18, 24], { max: 500 }),
    say('q4d', 'Oluşturulan müşteri veri tabanı kaç kişi olmalı?', 'Veri tabanı', 'kişi', [100, 250, 500, 1000, 2000], { max: 100000 }),
    tek('q4e', 'Bir yılın sonunda uzmanlık bölgesindeki konumu nasıl olmalı?', 'Bölgedeki konum', ['Henüz tanınmayan bir danışman', 'Tanınmaya başlayan bir danışman', 'Bölgesinde tanınan bir danışman', 'Bölgesinde tercih edilen bir danışman', 'Bölgesinin önde gelen danışmanlarından biri'])
  ];
  window.ARENA_SABLON_EKIP = {
    tur: 'etkinlik',
    baslik: 'RE/MAX DOĞUŞ – EKİP TOPLANTISI',
    altBaslik: 'Bugün siz brokersınız.',
    genelNumara: true,
    acilis: {
      satirlar: ['Karekodu okutun, telefonunuzla katılın.', 'Cevaplar ekranda isimsiz görünür.'],
      not: 'Katılımcılar karekodu okutup Danışman Takip PIN\'iyle girer. Herkes hazır olunca Boşluk ile başlayın. Her sahneyi siz geçersiniz.'
    },
    kategoriler: [],
    bolumler: [
      { id: 'giris', ad: 'Giriş', tema: 'guclu', girisYok: true, sonucGizle: false, sonuc: { tip: 'ozet', baslik: 'BROKER OLARAK CEVABINIZ' }, tartisma: 1,
        not: 'Soru 1\'de gruplamayı siz onaylarsınız; ekranda yalnız sayılar görünür.',
        sorular: [
          sl('s1', 'karanlik', { metin: 'BUGÜN SİZ BROKERSINIZ.', alt: 'Yeni bir danışmanı işe aldınız. Başarılı olmasını istiyorsunuz.', not: 'Sahne 1', sure: 0 }),
          { id: 'q1', tip: 'acik', metin: 'Yeni başlayan bir gayrimenkul danışmanına başarılı olması için hangi konuları anlatırdınız? (Her madde ayrı; + ile ekleyin)', kisa: 'Anlatılacak konular', min: 1, max: 10, uzunluk: 100 },
          sl('s2', 'karanlik', { metin: 'ŞİMDİ ÇALIŞMA STANDARTLARINI BELİRLEYİN.', alt: 'İdeal bir danışman bir haftada neler yapmalı?', not: 'Sahne 2', sure: 0 })
        ].concat(Q2).concat([
          sl('s3', 'karanlik', { metin: 'PEKİ BU DANIŞMAN İLK İŞLEMİNİ NE KADAR SÜREDE YAPAR?', not: 'Sahne 3', sure: 0 }),
          tek('q3', 'Sizce bu danışman ilk işlemini gerçekçi olarak ne kadar sürede gerçekleştirir?', 'İlk işlem süresi', ['İlk 15 gün', '16–30 gün', '31–60 gün', '61–90 gün', '91–180 gün', '180 günden fazla', 'Öngörülemez']),
          sl('s4', 'karanlik', { metin: 'BİR YILIN SONUNDA NE BEKLİYORSUNUZ?', not: 'Sahne 4', sure: 0 })
        ]).concat(Q4) },
      { id: 'gelisme', ad: 'Gelişme', tema: 'ciddi', girisYok: true, sonucGizle: false, sonuc: { tip: 'ozet', baslik: 'SİSTEME BAKIŞIMIZ' }, tartisma: 1,
        not: 'Sahne 7: gerçek Danışman Takip verisi, isimsiz. "Veri yok" yapılmadı demek değildir.',
        sorular: [
          sl('s5', 'karanlik', { metin: 'HAZIRLADIĞINIZ SİSTEME BAKALIM.', not: 'Sahne 5', sure: 0 }),
          tek('q5', 'Yeni danışmana hazırladığınız çalışma sisteminin doğru olduğuna inanıyor musunuz?', 'Sistem doğru mu', E3),
          tek('q6', 'Bu sistemi bir yıl boyunca istikrarlı uygulayan bir danışmanın başarılı olma ihtimali yüksek mi?', 'Başarı ihtimali', E3),
          tek('q7', 'Sizin de bu sistemi uygulayabilecek bilgi, tecrübe ve imkânlarınız var mı?', 'Uygulayabilir miyim', ['Evet', 'Hayır', 'Kısmen']),
          sl('s6', 'bant', { metin: 'SİSTEME İNANIYORUZ.\nUYGULAYABİLİRİZ.\nPEKİ UYGULUYOR MUYUZ?', not: 'Sahne 6 · Yüzleşme', sure: 0 }),
          sl('s7', 'gercek', { metin: 'BELİRLEDİĞİMİZ STANDART ↔ KAYITLARIMIZ', gun: 28, gunId: 'q2a1', not: 'Sahne 7 · gerçek veri (son 28 gün)',
            satirlar: ACT.map(function (a) { return { ad: a[1], i: 'q2' + a[0], per: a[5], dt: a[6] }; }), sure: 0 }),
          sl('s7b', 'metin', { metin: 'Bu bir hesap sorma değil.', alt: 'Kaydedilmeyen, ölçülmeyen ve yapılmayan aktiviteler farklı şeylerdir. Ama ölçmediğimizi yönetemeyiz.', not: 'Sahne 7 kapanış', sure: 0 })
        ] },
      { id: 'sonuc', ad: 'Sonuç', tema: 'guclu', girisYok: true, sonuc: { tip: 'yok' }, tartisma: 0, gizliMarka: false,
        not: 'Sahne 8-10: hikâye ve teklif. Aidat ve üyelik gideri satırları Umut onaylayana kadar yok.',
        sorular: [
          sl('s8', 'hikaye', { metin: 'Başka bir hayat düşünün.\nSabah bir alarm yok.\nPatron yok, trafik yok.\nAma işiniz var.\nVe o iş sizi tanıyor.', not: 'Sahne 8', sure: 0 }),
          sl('s9', 'karanlik', { metin: 'Kapıda biri bekliyor.\nSiyah ceket, gümüş anahtar rozeti.\nElinde tek bir davetiye var.\n“Oyun değil. Teklif.”', not: 'Sahne 9', sure: 0 }),
          sl('s10', 'liste', { metin: 'TEKLİF', liste: ['Kira|Ofisin kirası', 'Elektrik ve su|Ofis faturaları', 'İnternet|Ofis bağlantısı', 'Demirbaş|Mobilya, ekipman', 'Mutfak ve temizlik|Ofis hizmetleri', 'Şirket eğitimleri|Sürekli eğitim'],
            alt: 'Ve elde ettiğimiz paylaşılabilir hizmet bedelinden büyük payı sen alacaksın.', not: 'Sahne 10', sure: 0 })
        ] }
    ],
    final: ['Bugün siz brokerdınız.', 'Şimdi aynaya bakma zamanı.']
  };
})();
