/* Doğuş Arena — "Bilmek mi, Yapmak mı?" kısa atölye şablonu (Umut, 3 Aralık 2026): 10 soru, 30–40 dk, en az yazı.
   İlk 5 soru: 20 sn anahtar kelime, sonra çoklu seçim. 6. soru (Ayna) seçenekleri ilk 5 sorudaki seçeneklere eşlenir (esle: 'soruId:şıkNo').
   Aşama 2 sonunda "Gerekli görüyoruz. Peki yapıyor muyuz?" karşılaştırması (ayna2). 10. soru telefonda taahhüt kartına dönüşür. */
(function () {
  var cok = function (id, metin, kisa, sec) { return { id: id, tip: 'coklu', metin: metin, kisa: kisa, secenekler: sec, enFazla: sec.length, onKelime: 20 }; };
  var AKT = [ // [Ayna metni, taahhüt metni, ilk 5 sorudaki karşılıkları]
    ['Haftalık çalışma planı hazırladım', 'Haftalık çalışma planı hazırlamak', ['b1:7', 'b5:1']],
    ['FSBO aramaları yaptım', 'FSBO aramaları yapmak', ['b1:0', 'b3:0']],
    ['Etki çevremle görüştüm', 'Etki çevremle görüşmek', ['b1:1', 'b3:1']],
    ['Bölge çalışması yaptım', 'Bölge çalışması yapmak', ['b1:2', 'b3:6', 'b2:5', 'b2:4', 'b2:3']],
    ['Broşür dağıttım', 'Broşür dağıtmak', ['b2:2']],
    ['Portföy sunumu yaptım', 'Portföy sunumu yapmak', ['b1:3', 'b3:5']],
    ['Değerleme raporu hazırladım', 'Değerleme raporu hazırlamak', ['b3:4']],
    ['Müşteri takibi yaptım', 'Müşteri takibi yapmak', ['b1:4', 'b3:3', 'b4:5', 'b5:5']],
    ['Özgün sosyal medya içeriği ürettim', 'Özgün sosyal medya içeriği üretmek', ['b1:5', 'b2:7', 'b4:3']],
    ['Mesleki gelişimime zaman ayırdım', 'Mesleki gelişimime zaman ayırmak', ['b1:6', 'b5:6']]
  ];
  window.ARENA_SABLON_BMY = {
    tur: 'etkinlik',
    baslik: 'Bilmek mi, Yapmak mı?',
    altBaslik: 'RE/MAX Doğuş · Danışman Gelişim Atölyesi',
    genelNumara: true,
    acilis: {
      satirlar: ['10 soru.', 'Doğru ya da yanlış cevap yok.', 'Cevaplar isimsiz.'],
      not: 'Bugün anket doldurmayacağız, birlikte düşüneceğiz. 10 soru soracağım. Cevaplar telefonunuzdan, isimsiz. Doğru ya da yanlış cevap yok.'
    },
    kategoriler: [],
    bolumler: [
      { id: 'dogrular', ad: 'Kendi Doğrularımız', tema: 'enerjik',
        giris: 'Her soruda önce 20 saniye aklınıza gelen anahtar kelimeleri yazın, sonra gerekli gördüğünüz bütün seçenekleri işaretleyin.',
        not: 'Her sorudan sonra ekrandaki sonuç üzerine kısa bir tartışma açın (toplam yaklaşık 15 dk).', sonuc: { tip: 'yok', baslik: '', alt: '' },
        gecis: 'Bu beş soruyla mesleğin neredeyse bütün temel aktivitelerini siz ortaya çıkardınız. Şimdi yönü değiştiriyoruz.',
        sorular: [
          cok('b1', 'Başarılı bir gayrimenkul danışmanının haftalık planında neler olmalıdır?', 'Haftalık plan',
            ['FSBO aramaları', 'Etki çevresi', 'Bölge çalışması', 'Portföy sunumları', 'Müşteri takibi', 'Sosyal medya', 'Eğitim', 'Haftalık planlama']),
          cok('b2', 'Uzmanlık bölgesinde başarılı olmak için neler yapılmalıdır?', 'Bölge uzmanlığı',
            ['İlan takibi', 'Fiyat analizi', 'Broşür dağıtımı', 'Esnaf ziyaretleri', 'Site yönetimi ziyaretleri', 'Bölge sakinleriyle tanışma', 'Bölge raporu', 'Bölgesel sosyal medya içerikleri']),
          cok('b3', 'Düzenli portföy kazanmak için neler yapılmalıdır?', 'Portföy kazanmak',
            ['FSBO aramaları', 'Etki çevresi görüşmeleri', 'Referans istemek', 'Eski müşteri takibi', 'Değerleme raporu', 'Portföy sunumu', 'Saha çalışması', 'Dijital reklam']),
          cok('b4', 'Bir danışman aldığı portföyü satmak için neler yapmalıdır?', 'Portföyü satmak',
            ['Doğru fiyatlandırma', 'Profesyonel fotoğraf ve video', 'İlan yönetimi', 'Sosyal medya', 'Danışmanlarla iş birliği', 'Alıcı takibi', 'Mülk sahibine raporlama', 'Fiyat revizyonu']),
          cok('b5', 'Başarılı bir danışmanı diğerlerinden ayıran özellikler nelerdir?', 'Ayıran özellikler',
            ['Disiplin', 'Planlama', 'İstikrar', 'İletişim', 'Bölge uzmanlığı', 'Müşteri takibi', 'Sürekli öğrenme', 'Bildiklerini uygulamak'])
        ] },
      { id: 'ayna', ad: 'Ayna', tema: 'ciddi', giris: 'Yalnızca gerçekten yaptığınız aktiviteleri işaretleyin.', not: '', sonucGizle: true,
        sonuc: { tip: 'ayna2', baslik: 'Gerekli görüyoruz. Peki yapıyor muyuz?', alt: '' },
        gecis: '',
        sorular: [
          { id: 'y6', tip: 'coklu', metin: 'Geçtiğimiz hafta bunlardan hangilerini gerçekleştirdiniz?', kisa: 'Geçen hafta yaptıklarım',
            secenekler: AKT.map(function (a) { return a[0]; }), esle: AKT.map(function (a) { return a[2]; }), enFazla: AKT.length }
        ] },
      { id: 'teshis', ad: 'Teşhis', tema: 'ciddi', giris: 'Teşhisi siz koyun.', not: '', sonuc: { tip: 'yok', baslik: '', alt: '' }, gecis: '',
        sorular: [
          { id: 't7', tip: 'tek', metin: 'Bugün konuştuğumuz aktivitelerden kaç tanesini ilk defa duydunuz?', kisa: 'İlk defa duyduğum', secenekler: ['Hiçbirini', 'Birkaçını', 'Çoğunu'] },
          { id: 't8', tip: 'coklu', metin: 'Yapmanız gerektiğini bildiğiniz aktiviteleri düzenli yapmanızı engelleyen nedir?', kisa: 'Engel', enFazla: 10,
            secenekler: ['Plansızlık', 'Disiplin eksikliği', 'Erteleme', 'Reddedilme korkusu', 'Motivasyon eksikliği', 'Zaman yönetimi', 'Bilgi ve deneyim eksikliği', 'Ofis desteği eksikliği', 'Kişisel koşullar', 'Diğer'] },
          { id: 't9', tip: 'tek', metin: 'Geçen haftaki çalışma temponuzla 12 ay boyunca devam ederseniz yıllık gelir hedefinize ulaşabilir misiniz?', kisa: '12 ay bu tempoyla',
            secenekler: ['Kesinlikle evet', 'Büyük ihtimalle evet', 'Emin değilim', 'Büyük ihtimalle hayır', 'Kesinlikle hayır'] }
        ] },
      { id: 'karar', ad: 'Kendi Kararım', tema: 'guclu', giris: 'Kararı siz verin.', not: '', sonucGizle: false,
        sonuc: { tip: 'kart', baslik: 'TAAHHÜDÜNÜZ TELEFONUNUZDA', alt: 'Kaydedin, takviminize ekleyin, görünür bir yere koyun.' }, gecis: '',
        sorular: [
          { id: 'k10', tip: 'coklu', enFazla: 3, metin: 'Yarından itibaren hangi üç aktiviteyi daha düzenli yapmayı taahhüt ediyorsunuz?', kisa: 'Daha düzenli yapacağım üç aktivite',
            secenekler: AKT.map(function (a) { return a[1]; }) }
        ] }
    ],
    final: [
      'Ne yapmamız gerektiğini biliyoruz.\nNasıl yapmamız gerektiğini biliyoruz.\nYaparsak başarılı olacağımızı da biliyoruz.',
      'PEKİ NEDEN YAPMIYORUZ?',
      'Bilgi var.\nİmkân var.\nŞimdi sıra uygulamada.'
    ]
  };
})();
