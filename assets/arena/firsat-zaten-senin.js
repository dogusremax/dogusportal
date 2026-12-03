/* Doğuş Arena — "FIRSAT ZATEN SENİN." gelişim atölyesi şablonu (Umut, nihai talimat, 3 Aralık 2026).
   Akış: farklı sektörden ortaklık hikâyesi → teklif → böyle bir fırsat için ne kadar çalışırdınız → girişimci zihniyeti → kendi çalışma modelimiz
   → farkındalık → geçtiğimiz hafta → ayna → mesleki doğrular → bilgi/uygulama → kendi sözlerimiz → engeller → ofis ve broker → taahhüt → final.
   Öğeler: soru (tek, coklu, sayi, acik) ya da slayt (sunum ekranı). mod:'s' = yalnız standart etkinlikte; hızlı modda atlanır.
   Hikâye bölümünde gayrimenkul, emlak, portföy, tapu, RE/MAX ifadeleri yoktur. Kurgusal şirkete ad, CEO kimliği ya da başarı uydurulmaz. */
(function () {
  var S = 's'; // yalnız standart
  var sl = function (id, stil, o) { o.id = id; o.tip = 'slayt'; o.stil = stil; return o; };
  var tek = function (id, metin, kisa, sec, o) { o = o || {}; o.id = id; o.tip = 'tek'; o.metin = metin; o.kisa = kisa; o.secenekler = sec; return o; };
  var cok = function (id, metin, kisa, sec, enFazla, o) { o = o || {}; o.id = id; o.tip = 'coklu'; o.metin = metin; o.kisa = kisa; o.secenekler = sec; o.enFazla = enFazla || sec.length; return o; };
  var say = function (id, metin, kisa, birim, hizli, o) { o = o || {}; o.id = id; o.tip = 'sayi'; o.metin = metin; o.kisa = kisa; o.birim = birim; o.hizli = hizli; o.min = 0; o.max = o.max || 1000; o.donem = 'hafta'; return o; };
  var GUN = [0, 1, 2, 3, 4, 5, 6, 7];

  var HIKAYE = [["Bir pazartesi sabahı düşünün.","Telefonunuza bir mesaj geliyor. Tanımadığınız bir numara.","\"Sizinle bir kahve içmek istiyoruz. Size bir teklifimiz var.\"","Merak ediyorsunuz… ve gidiyorsunuz.","Karşınızda, uzun yıllardır iletişim ve müşteri ilişkileri alanında çalışan bir şirketin yöneticisi oturuyor.","Güçlü bir markaları var. Geniş bir müşteri ağları var. Yılların birikimiyle kurulmuş, çalışan bir sistemleri var.","Kahvesinden bir yudum alıyor ve şöyle diyor:","\"Büyümek istiyoruz. Ama çalışan aramıyoruz. Kendi işini kurmak, kendi adını büyütmek isteyen iş ortakları arıyoruz.\"","Sonra gözlerinizin içine bakıyor:","\"Size bir ortaklık teklifim var.\""],["Büyük bir yatırım isteyeceğini düşünüyorsunuz. İstemiyor.","\"Bir şahıs şirketi kurun,\" diyor. \"Pazartesi ofisimize gelin.\"","İşi bilmediğinizi söylüyorsunuz. Gülümsüyor.","\"Eğitiminizi biz vereceğiz. Bağlı olduğumuz uluslararası markanın ücretli eğitimlerini biz karşılayacağız. İlk yılın sistem ödemelerini de sizin adınıza biz yapacağız.\""],["İçinizden hesap yapmaya başlıyorsunuz. Bir iş kurmak kolay değil.","Kira… aidat… elektrik, su, doğal gaz… internet… mobilya… temizlik, mutfak… teknoloji…","Sanki aklınızı okuyor.","\"Bunların hiçbirini düşünmeyeceksiniz. Ofisin bütün giderlerini biz karşılayacağız.\""],["\"Ama size sadece bir masa vermeyeceğiz,\" diyor. \"Yılların tecrübesini vereceğiz.","Eğitimleriniz hiç bitmeyecek. Her sorunuzda danışacağınız birileri olacak. Bağlantılarımızı sizinle paylaşacağız.","Zorlandığınızda yol göstereceğiz. Kriz anında yanınızda olacağız.","Siz işinize odaklanırken, arkadaki bütün sistemi biz ayakta tutacağız.\""],["Sonra sesini biraz alçaltıyor.","\"Ama bu işin en güzel tarafı başka.","Müşterinin karşısında biz olmayacağız. Siz olacaksınız.","İnsanlar sizi tanıyacak. Sizin telefonunuzu arayacak. Size danışacak, size güvenecek.","Hayatlarının en önemli kararlarında yanlarında sizi isteyecekler.","Bir gün sizi ailelerinden biri gibi görecekler.","Ve başarılı olduğunuzda… insanlar sizin adınızı konuşacak.\""],["Sonra masaya bir kâğıt koyuyor.","\"Gelelim kazanca. Ürettiğiniz her işten elde edilen gelirin yüzde kırk sekizi sizin.","Yüzde kırk ikisi şirketin. Ofisin, eğitimlerin, teknolojinin ve yönetimin bütün giderleri bu paydan karşılanacak.","Kalan yüzde on ise bağlı olduğumuz uluslararası markanın Türkiye organizasyonuna gidecek.\""],["\"Size sabit bir maaş vaat etmiyorum,\" diyor. \"Ama kazancınıza bir tavan da koymuyorum.","Sistemi hazır tutmak bizim işimiz. Sistemi öğrenmek, her gün uygulamak ve iş üretmek sizin işiniz.","Ne kadar büyüyeceğinize siz karar vereceksiniz.\""],["Kahvesini bitiriyor. Ayağa kalkıyor. Elini size uzatıyor.","Ve son sorusunu soruyor:","\"Böyle bir ortaklık teklifini… kabul eder miydiniz?\""]];
  // Umut'un ElevenLabs kaydında her ekran cümlesinin başladığı saniye (assets/arena/ses/firsat-zaten-senin-hikaye.mp3, 181 sn)
  var ZAMAN = [[0.0, 1.96, 5.63, 7.54, 9.38, 12.2, 18.91, 26.43, 29.44, 30.65, 32.51, 37.34, 39.67], [42.08, 45.71, 49.61, 52.8, 54.6, 59.39], [63.61, 67.82, 75.52, 77.35, 79.78], [83.02, 88.23, 90.25, 93.07, 95.59, 97.84, 100.12], [105.39, 107.82, 110.63, 113.12, 114.75, 116.5, 118.44, 121.14, 125.76, 129.23], [133.9, 136.1, 137.6, 141.95, 143.91, 149.87], [156.06, 161.32, 163.64, 168.06], [171.5, 175.7, 177.81]];
  var hk = function (i) { return HIKAYE[i].join('\n'); };
  var EKRAN = [["Bir pazartesi sabahı düşünün.", "Telefonunuza bir mesaj geliyor. Tanımadığınız bir numara.", "“Sizinle bir kahve içmek istiyoruz.”", "“Size bir teklifimiz var.”", "Merak ediyorsunuz… ve gidiyorsunuz.", "Karşınızda, uzun yıllardır iletişim ve müşteri ilişkileri alanında çalışan bir şirketin yöneticisi oturuyor.", "Güçlü bir markaları var. Geniş bir müşteri ağları var. Yılların birikimiyle kurulmuş, çalışan bir sistemleri var.", "Kahvesinden bir yudum alıyor ve şöyle diyor:", "“Büyümek istiyoruz.”", "“Ama çalışan aramıyoruz.”", "“Kendi işini kurmak, kendi adını büyütmek isteyen iş ortakları arıyoruz.”", "Sonra gözlerinizin içine bakıyor:", "“Size bir ortaklık teklifim var.”"],
     ["Büyük bir yatırım isteyeceğini düşünüyorsunuz. İstemiyor.", "“Bir şahıs şirketi kurun,” diyor. “Pazartesi ofisimize gelin.”", "İşi bilmediğinizi söylüyorsunuz. Gülümsüyor.", "“Eğitiminizi biz vereceğiz.”", "“Bağlı olduğumuz uluslararası markanın ücretli eğitimlerini biz karşılayacağız.”", "“İlk yılın sistem ödemelerini de sizin adınıza biz yapacağız.”"],
     ["İçinizden hesap yapmaya başlıyorsunuz. Bir iş kurmak kolay değil.", "Kira… aidat… elektrik, su, doğal gaz… internet… mobilya… temizlik, mutfak… teknoloji…", "Sanki aklınızı okuyor.", "“Bunların hiçbirini düşünmeyeceksiniz.”", "“Ofisin bütün giderlerini biz karşılayacağız.”"],
     ["“Ama size sadece bir masa vermeyeceğiz,” diyor. “Yılların tecrübesini vereceğiz.”", "“Eğitimleriniz hiç bitmeyecek.”", "“Her sorunuzda danışacağınız birileri olacak.”", "“Bağlantılarımızı sizinle paylaşacağız.”", "“Zorlandığınızda yol göstereceğiz.”", "“Kriz anında yanınızda olacağız.”", "“Siz işinize odaklanırken, arkadaki bütün sistemi biz ayakta tutacağız.”"],
     ["Sonra sesini biraz alçaltıyor.", "“Ama bu işin en güzel tarafı başka.”", "“Müşterinin karşısında biz olmayacağız.”", "“Siz olacaksınız.”", "“İnsanlar sizi tanıyacak.”", "“Sizin telefonunuzu arayacak.”", "“Size danışacak, size güvenecek.”", "“Hayatlarının en önemli kararlarında yanlarında sizi isteyecekler.”", "“Bir gün sizi ailelerinden biri gibi görecekler.”", "“Ve başarılı olduğunuzda… insanlar sizin adınızı konuşacak.”"],
     ["Sonra masaya bir kâğıt koyuyor.", "“Gelelim kazanca.”", "“Ürettiğiniz her işten elde edilen gelirin %48'i sizin.”", "“%42'si şirketin.”", "“Ofisin, eğitimlerin, teknolojinin ve yönetimin bütün giderleri bu paydan karşılanacak.”", "“Kalan %10'u ise bağlı olduğumuz uluslararası markanın Türkiye organizasyonuna gidecek.”"],
     ["“Size sabit bir maaş vaat etmiyorum,” diyor. “Ama kazancınıza bir tavan da koymuyorum.”", "“Sistemi hazır tutmak bizim işimiz.”", "“Sistemi öğrenmek, her gün uygulamak ve iş üretmek sizin işiniz.”", "“Ne kadar büyüyeceğinize siz karar vereceksiniz.”"],
     ["Kahvesini bitiriyor. Ayağa kalkıyor. Elini size uzatıyor.", "Ve son sorusunu soruyor:", "“Böyle bir ortaklık teklifini… kabul eder miydiniz?”"]];


  var GECIS_KONUSMA = ['Az önce farklı bir sektörde faaliyet gösteren bir şirketten ortaklık teklifi aldığınızı hayal ettiniz.', 'Size sunulan fırsatları değerlendirdiniz.',
    'Böyle bir iş için haftanın kaç günü çalışacağınızı söylediniz.', 'Günde kaç saat çalışacağınızı söylediniz.',
    'Kaç müşteri arayacağınızı, kaç görüşme yapacağınızı, kaç sunum gerçekleştireceğinizi belirlediniz.', 'Reddedildiğinizde nasıl davranacağınızı söylediniz.',
    'Bunların hiçbirini ben belirlemedim.', 'Hepsini siz belirlediniz.', 'Şimdi artık başka bir şirketten veya başka bir sektörden bahsetmiyoruz.', 'Kendi işimizden bahsediyoruz.',
    'Sahip olduğumuz fırsattan bahsediyoruz.', 'Başka bir şirket size bu fırsatı sunsaydı göstermeye hazır olduğunuz emeği, bugün kendi işiniz için ne kadar gösteriyorsunuz?',
    'Bunun cevabını da ben vermeyeceğim.', 'Yine siz vereceksiniz.'].join('\n');

  var KAPANIS = ['Bugün size bir eğitim vermedim.', 'Başarılı olmak için ne yapmanız gerektiğini de anlatmadım.', 'Önce size farklı bir sektörden bir ortaklık teklifinde bulundum.',
    'Bu fırsatı siz değerlendirdiniz.', 'Böyle bir fırsat için haftanın kaç günü çalışacağınızı siz belirlediniz.', 'Kaç saat çalışacağınızı siz belirlediniz.',
    'Kaç müşteri arayacağınızı siz belirlediniz.', 'Kaç görüşme ve kaç sunum yapacağınızı siz belirlediniz.', 'Reddedildiğinizde nasıl davranacağınızı siz söylediniz.',
    'Şirket sahibi olsaydınız iş ortağınızdan neler bekleyeceğinizi de siz söylediniz.', 'Başarılı bir gayrimenkul danışmanının neler yapması gerektiğini yine siz belirlediniz.',
    'Bugün burada ortaya çıkan çalışma modeli benim doğrularım değil.', 'Sizin kendi doğrularınız.', 'Ben size sadece bir ofis açmadım.',
    'Kendi işinizi kurabileceğiniz, geliştirebileceğiniz ve büyütebileceğiniz bir sistem oluşturdum.',
    'Benim sorumluluğum bu sistemi sürekli geliştirmek, size gerekli desteği vermek ve verdiğim sözleri yerine getirmek.',
    'Sizin sorumluluğunuz ise bu fırsatı değerlendirmek ve kendi işinizi büyütmek.', 'Ben sizin adınıza telefon açamam.', 'Markamız sizin adınıza müşteriyle ilişki kuramaz.',
    'Teknoloji sizin adınıza sahaya çıkamaz.', 'Eğitimler sizin adınıza disiplinli çalışamaz.', 'Bunların tamamı size destek olabilir.', 'Ancak harekete geçecek olan sizsiniz.',
    'Ben sizden gece gündüz çalışmanızı istemiyorum.', 'Ben sizden başkasının hedeflerini gerçekleştirmenizi de istemiyorum.',
    'Bugün kendi belirlediğiniz, gerçekçi ve sürdürülebilir çalışma standartlarına sahip çıkmanızı istiyorum.',
    'Başka bir iş fırsatı için göstermeye hazır olduğunuz emeği, kendi işiniz için göstermenizi istiyorum.',
    'Bundan sonra sizden benim söylediklerimi değil, kendi söylediklerinizi yapmanızı bekliyorum.',
    'Ben de bugün sizden aldığım geri bildirimlerle kendi sorumluluklarımı değerlendireceğim.', 'Çünkü bu bir ortaklık.',
    'Ve bu ortaklığın başarısı, iki tarafın da sorumluluklarını yerine getirmesine bağlı.', 'Fırsat zaten sizin.', 'Şimdi bu fırsatı birlikte büyütelim.'].join('\n');

  // Gerçek performans ↔ ideal: aynı birim, aynı seçenekler (Diğer, Hatırlamıyorum, Uygulanamaz gerektiğinde)
  var H_ARAMA = [0, 5, 10, 15, 20, 25, 30, 50], H_KISI = [0, 5, 10, 15, 20, 30, 50], H_GORUSME = [0, 1, 2, 3, 5, 10, 15, 20], H_SUNUM = [0, 1, 2, 3, 5, 10],
      H_SAAT = [0, 2, 4, 6, 8, 10, 12], H_EGITIM = [0, 1, 2, 3, 4, 5, 10], H_ICERIK = [0, 1, 2, 3, 5, 7, 10];

  var M1 = ['Yazılı haftalık plan', 'FSBO aramaları', 'Etki çevresi görüşmeleri', 'Uzmanlık bölgesi çalışması', 'Yeni müşteri kazanımı', 'Mülk sahibi görüşmeleri',
    'Birinci portföy sunumları', 'İkinci portföy sunumları', 'Değerleme çalışmaları', 'Yer gösterme', 'Müşteri takibi', 'Portföy pazarlaması', 'Sosyal medya çalışmaları',
    'Eğitim ve mesleki gelişim', 'Haftalık performans ölçümü'];

  var U = [ // [seçenek, eşleşen mesleki doğrular, önceki cevaptan türetme]
    ['Yazılı haftalık çalışma planı hazırladım.', ['m1:0', 'm6:1'], 'g13=0'],
    ['FSBO aramaları yaptım.', ['m1:1', 'm3:0'], ''],
    ['Etki çevremle görüştüm.', ['m1:2', 'm3:1'], 'g8>0'],
    ['Uzmanlık bölgemde saha çalışması yaptım.', ['m1:3', 'm2:8', 'm3:6'], 'g9>0'],
    ['Broşür veya tanıtım çalışması yaptım.', ['m2:9'], ''],
    ['Yeni mülk sahipleriyle görüştüm.', ['m1:5'], ''],
    ['Birinci portföy sunumu yaptım.', ['m1:6', 'm3:7', 'm4:4'], ''],
    ['İkinci portföy sunumu yaptım.', ['m1:7', 'm4:11'], ''],
    ['Değerleme raporu hazırladım.', ['m1:8', 'm3:5'], ''],
    ['Yer gösterme yaptım.', ['m1:9'], ''],
    ['Mevcut müşterilerimi takip ettim.', ['m1:10', 'm3:2', 'm6:6'], 'g7>0'],
    ['Portföylerim için aktif pazarlama yaptım.', ['m1:11', 'm5:4'], ''],
    ['Mülk sahiplerine ilerleme raporu sundum.', ['m5:9'], ''],
    ['Özgün sosyal medya içeriği ürettim.', ['m1:12', 'm2:11'], 'g12>0'],
    ['Mesleki gelişimime zaman ayırdım.', ['m1:13', 'm6:7'], 'g10>0'],
    ['Ofisimin sunduğu teknolojik imkânları kullandım.', ['m6:10'], ''],
    ['Haftalık performansımı ölçtüm.', ['m1:14', 'm6:9'], ''],
    ['Hiçbirini gerçekleştirmedim.', [], ''],
    ['Hatırlamıyorum.', [], '']
  ];

  var K = [ // [taahhüt, haftalık hedef birimi, ilk bölümdeki önerinin kaynağı]
    ['Yazılı haftalık plan hazırlamak', 'plan / hafta', ''],
    ['Daha düzenli FSBO araması yapmak', 'arama / hafta', 'f1*f3'],
    ['Etki çevremle daha fazla görüşmek', 'kişi / hafta', 'f8'],
    ['Daha fazla yeni insanla tanışmak', 'kişi / hafta', 'f4'],
    ['Daha düzenli bölge çalışması yapmak', 'gün / hafta', 'f9'],
    ['Daha fazla müşteri görüşmesi yapmak', 'görüşme / hafta', 'f5'],
    ['Daha fazla portföy sunumu yapmak', 'sunum / hafta', 'f6'],
    ['Müşteri takiplerimi düzenli yapmak', 'kişi / hafta', 'f7'],
    ['Portföylerimi daha aktif pazarlamak', 'gün / hafta', ''],
    ['Sosyal medyada düzenli içerik üretmek', 'içerik / hafta', 'f12'],
    ['Eğitimlere daha fazla zaman ayırmak', 'saat / hafta', 'f10'],
    ['Ofisin sunduğu imkânları daha fazla kullanmak', 'gün / hafta', ''],
    ['Haftalık performansımı ölçmek', 'kez / hafta', ''],
    ['Reddedilme karşısında istikrarlı olmak', '', '']
  ];

  window.ARENA_SABLON_FZS = {
    tur: 'etkinlik',
    baslik: 'FIRSAT ZATEN SENİN.',
    altBaslik: 'Biliyoruz. Peki yapıyor muyuz?',
    ustBaslik: 'Ortaklık Teklifi',
    genelNumara: true,
    acilis: {
      baslik: 'SİZE BİR ORTAKLIK TEKLİFİM VAR.', marka: '',
      satirlar: ['Bir an için mevcut mesleğinizi bir kenara bırakın.', 'Karşınıza yeni bir iş fırsatı çıktığını hayal edin.'],
      not: 'Katılımcılar karekodu okutup telefonlarıyla isimsiz katılır. Herkes hazır olunca Boşluk ile hikâyeye geçin.\nHikâye bölümünde gayrimenkul, emlak, portföy, tapu veya RE/MAX kelimelerini kullanmayın; ekranda da logo görünmez.\nBu bir hesap sorma toplantısı değil, farkındalık ve girişimcilik atölyesidir.'
    },
    kategoriler: [],
    bolumler: [
      { id: 'hikaye', ad: 'Ortaklık Hikâyesi', tema: 'guclu', girisYok: true, gizliMarka: true, sonuc: { tip: 'yok' }, video: '', videoSlayt: false, tartisma: 0, ses: 'assets/arena/ses/firsat-zaten-senin-hikaye.mp3',
        not: 'HİKÂYE METNİNİN TAMAMI (seslendirme ya da canlı okuma için)\n\n' + HIKAYE.map(function (x) { return x.join('\n'); }).join('\n\n'),
        sorular: [
          sl('h1', 'hikaye', { metin: EKRAN[0].join('\n'), zaman: ZAMAN[0], not: hk(0) }),
          sl('h2', 'hikaye', { metin: EKRAN[1].join('\n'), zaman: ZAMAN[1], not: hk(1) }),
          sl('h3', 'hikaye', { metin: EKRAN[2].join('\n'), zaman: ZAMAN[2], not: hk(2) }),
          sl('h4', 'hikaye', { metin: EKRAN[3].join('\n'), zaman: ZAMAN[3], not: hk(3) }),
          sl('h5', 'hikaye', { metin: EKRAN[4].join('\n'), zaman: ZAMAN[4], not: hk(4) }),
          sl('h6', 'hikaye', { metin: EKRAN[5].slice(0, 2).join('\n'), zaman: ZAMAN[5].slice(0, 2), not: HIKAYE[5].slice(0, 2).join('\n') }),
          sl('h6p', 'pay', { metin: 'Gelir paylaşımı', dilimler: [{ ad: 'İş ortağı', y: 48 }, { ad: 'Şirket', y: 42 }, { ad: 'Uluslararası markanın Türkiye organizasyonu', y: 10 }],
            alt: 'Ürettiğiniz her işten elde edilen paylaşım esasına tabi gelirin dağılımı. Bu bir kâr garantisi değil, gelir paylaşım modelidir.\nŞirketin %42\'lik payının tamamı net kâr değildir: ofis giderleri, yatırımlar, eğitimler, teknolojik altyapı ve yönetim desteği bu paydan karşılanır.', zaman: [ZAMAN[5][2]], not: HIKAYE[5].slice(2).join('\n'), sure: 25 }),
          sl('h7', 'hikaye', { metin: EKRAN[6].join('\n'), zaman: ZAMAN[6], not: hk(6) }),
          sl('h8', 'hikaye', { metin: EKRAN[7].join('\n'), zaman: ZAMAN[7], not: hk(7) }),
          sl('h10', 'karanlik', { metin: 'Böyle bir ortaklık teklifini\nkabul eder miydiniz?', not: 'Sessizlik bırakın. Sonra telefonlarda teklif sorularına geçin.', sure: 10 })
        ] },
      { id: 'teklif', ad: 'Ortaklık Teklifi', tema: 'guclu', gizliMarka: true, giris: 'Teklifi değerlendirin. Cevaplar isimsiz.', sonucGizle: true, tartisma: 2,
        not: 'Sonuçlar dört sorudan sonra topluca gösterilir. Her sorudan sonra tartışma açmayın.\n4. sorunun cevapları şimdi gösterilmez; etkinliğin sonunda anonim olarak geri gelir.',
        sonuc: { tip: 'ozet', baslik: 'TEKLİFİ NASIL DEĞERLENDİRDİK?' },
        sorular: [
          tek('t1', 'Böyle bir ortaklık teklifini kabul eder miydiniz?', 'Teklifi kabul', ['Kesinlikle kabul ederdim.', 'Büyük ihtimalle kabul ederdim.', 'Detayları öğrenmek isterdim.', 'Kabul etmezdim.']),
          cok('t2', 'Bu iş fırsatında sizi en çok etkileyen unsurlar nelerdir?', 'En çok etkileyen', ['Düşük başlangıç maliyeti', 'Hazır ofis ve çalışma ortamı', 'Sabit ofis giderlerinin olmaması',
            'Güçlü ve uluslararası marka', 'Eğitim ve gelişim fırsatları', 'Tecrübeli yönetim desteği', 'Teknolojik altyapı', 'Sektörel bağlantılar', 'Yüksek kazanç potansiyeli',
            'Kendi işimin sahibi olmak', 'Kendi kişisel markamı oluşturmak'], 3, { mod: S }),
          cok('t3', 'Şimdi kendinizi şirket sahibinin yerine koyun. Bütün bu yatırımları yapan, giderleri karşılayan ve iş ortaklarına hazır bir sistem sunan kişi sizsiniz. İş ortağınızdan neler beklerdiniz?',
            'İş ortağından beklenen', ['Düzenli ve disiplinli çalışmasını', 'Kendi işine sahip çıkmasını', 'Kurulan çalışma sistemini uygulamasını', 'Sürekli yeni müşteri kazanmasını',
            'Gelir üreten aktiviteler yapmasını', 'Sunulan imkânları değerlendirmesini', 'Eğitimlere katılmasını', 'Kendisini geliştirmesini', 'Verdiği sözleri yerine getirmesini',
            'Kendi performansının sorumluluğunu almasını', 'Ortaklığın sürdürülebilirliğine katkı sağlamasını']),
          { id: 't4', tip: 'acik', metin: 'Bütün bu imkânları sunduğunuz iş ortağınız, başarılı olmak için ne yapması gerektiğini biliyor ancak düzenli olarak uygulamıyor. Ona tek bir cümleyle ne söylemek isterdiniz?',
            kisa: 'İş ortağına tek cümle', min: 1, max: 1, uzunluk: 150, gizli: true }
        ] },
      { id: 'calisma', ad: 'Böyle Bir Fırsat İçin Ne Kadar Çalışırdınız?', tema: 'enerjik', girisYok: true, gizliMarka: true, sonucGizle: true, sonuc: { tip: 'yok' }, tartisma: 0,
        not: 'Bu bölüm etkinliğin omurgası. Gayrimenkul terimi kullanmayın. Sorular hızlı ilerlesin; sonuçlar girişimci zihniyeti sorularından sonra "çalışma modeli" ekranında topluca görünür.',
        sorular: [
          sl('c0', 'metin', { etiket: 'Tebrikler', metin: 'TEBRİKLER.\nORTAKLIK TEKLİFİNİ DEĞERLENDİRDİNİZ.',
            alt: 'Şimdi bu ortaklığı kabul ettiğinizi ve pazartesi günü kendi işinize başladığınızı hayal edin.\nBaşarılı olmak, yüksek gelir elde etmek ve kendi işinizi büyütmek istiyorsunuz.\nBunun için nasıl çalışırdınız?', sure: 30 }),
          say('f1', 'Haftanın kaç günü bu iş için çalışırdınız?', 'Çalışma günü', 'gün', GUN, { max: 7 }),
          say('f2', 'Çalıştığınız günlerde ortalama kaç saatinizi bu işe ayırırdınız?', 'Günlük çalışma saati', 'saat', H_SAAT, { diger: true, max: 24, donem: '' }),
          say('f3', 'Her çalışma gününde kaç potansiyel müşteriyi arardınız?', 'Günlük müşteri araması', 'arama', H_ARAMA, { diger: true, donem: '' }),
          say('f4', 'Haftada kaç yeni insanla tanışmayı hedeflerdiniz?', 'Yeni tanışma', 'kişi', H_KISI, { diger: true, mod: S }),
          say('f5', 'Haftada kaç planlı müşteri görüşmesi gerçekleştirmeyi hedeflerdiniz?', 'Müşteri görüşmesi', 'görüşme', H_GORUSME, { diger: true }),
          say('f6', 'Haftada kaç potansiyel müşteriye hizmetlerinizi anlatan profesyonel bir iş sunumu yapardınız?', 'İş sunumu', 'sunum', H_SUNUM, { diger: true }),
          say('f7', 'Haftada kaç mevcut veya potansiyel müşterinizle yeniden iletişime geçerdiniz?', 'Müşteri takibi', 'kişi', H_KISI, { diger: true }),
          say('f8', 'Haftada kaç tanıdığınızla işiniz hakkında iletişim kurardınız?', 'Etki çevresi', 'kişi', H_KISI, { diger: true, mod: S }),
          say('f9', 'Haftada kaç gün ofis dışında yeni iş fırsatları oluşturmak için çalışırdınız?', 'Saha çalışması', 'gün', GUN, { max: 7, mod: S }),
          say('f10', 'Haftada kaç saatinizi mesleki gelişiminize ayırırdınız?', 'Mesleki gelişim', 'saat', H_EGITIM, { diger: true }),
          say('f11', 'Haftada kaç gün kişisel markanızı geliştirmek için sosyal medya çalışması yapardınız?', 'Kişisel marka günü', 'gün', GUN, { max: 7, mod: S }),
          say('f12', 'Haftada kaç özgün sosyal medya içeriği üretirdiniz?', 'Özgün içerik', 'içerik', H_ICERIK, { diger: true }),
          tek('f13', 'Her haftaya başlamadan önce yazılı bir çalışma planı hazırlar mıydınız?', 'Yazılı plan', ['Her hafta', 'Çoğu hafta', 'İhtiyaç duyduğumda', 'Hayır'], { mod: S }),
          tek('f14', 'Hafta sonunda yaptığınız aramaları, görüşmeleri, sunumları ve elde ettiğiniz sonuçları ölçer miydiniz?', 'Performans ölçümü', ['Her hafta', 'Çoğu hafta', 'Ara sıra', 'Hayır'], { mod: S }),
          tek('f15', 'Şirketin yıllar içerisinde oluşturduğu ve başarılı sonuçlar aldığı bir çalışma sistemi varsa nasıl yaklaşırdınız?', 'Sisteme bağlılık',
            ['Önce sistemi uygular, sonuçlarını ölçerdim.', 'Büyük ölçüde uygular, gerektiğinde geliştirirdim.', 'Kendi yöntemlerimle birleştirirdim.', 'Kendi yöntemlerimle ilerlerdim.'], { mod: S })
        ] },
      { id: 'zihniyet', ad: 'Girişimci Zihniyeti', tema: 'ciddi', gizliMarka: true, giris: 'Yeni başladığınız işte karşılaşabileceğiniz gerçekçi durumlar.', sonucGizle: true, tartisma: 1,
        not: 'Bu sorularda doğru ya da yanlış cevap yok, puanlama yapılmaz. Amaç girişimcilik anlayışını ortaya çıkarmak.',
        sonuc: { tip: 'ozet', baslik: 'GİRİŞİMCİ ZİHNİYETİMİZ' },
        sorular: [
          tek('z1', 'Arka arkaya kaç potansiyel müşteriden olumsuz cevap aldıktan sonra yeni müşteri aramaktan vazgeçerdiniz?', 'Reddedilme', ['5', '10', '20', '50', '100', 'Yöntemimi geliştirerek devam ederdim.', 'Koşullara göre karar verirdim.']),
          tek('z2', 'Bugün 20 potansiyel müşteriyi aradınız ve tamamından olumsuz cevap aldınız. Yarın ne yapardınız?', 'Yirmi ret', ['Aynı tempoda çalışmaya devam ederdim.', 'Arama yöntemimi analiz edip geliştirerek devam ederdim.',
            'Şirket yöneticisinden destek alırdım.', 'Farklı bir müşteri kazanma yöntemi denerdim.', 'Bir süre ara verirdim.', 'Bu işin bana uygun olup olmadığını sorgulardım.'], { mod: S }),
          tek('z3', 'Sabah uyandınız ve çalışma motivasyonunuz yok. Ancak o gün için belirlediğiniz müşteri aramaları ve görüşmeleriniz var. Ne yapardınız?', 'Motivasyon',
            ['Motivasyonum olmasa da planımı uygulardım.', 'Planımı koşullarıma göre düzenlerdim.', 'Motivasyonumun gelmesini beklerdim.', 'O gün çalışmaya ara verirdim.']),
          tek('z4', 'Bir ay boyunca düzenli çalışmanıza rağmen henüz gelir elde edemediniz. Öncelikle neyi değerlendirirdiniz?', 'İlk kazanç',
            ['Kendi çalışma performansımı', 'Müşteri kazanma yöntemlerimi', 'Bilgi ve becerilerimi', 'Şirketin çalışma sistemini', 'Piyasa koşullarını', 'Hepsini birlikte'], { mod: S }),
          tek('z5', 'İlk kazancınızı henüz elde edemeseniz bile ne kadar süre planlı ve disiplinli çalışmaya devam ederdiniz?', 'Sabır',
            ['1 ay', '3 ay', '6 ay', '12 ay', 'Finansal koşullarıma ve elde ettiğim ilerlemeye göre'], { mod: S }),
          tek('z6', 'Şirket sahibi bir hafta boyunca ofiste olmayacak. Çalışma temponuz nasıl etkilenirdi?', 'Denetim',
            ['Değişmezdi, kendi işim için çalışıyorum.', 'Daha bağımsız çalışırdım.', 'Bir miktar düşerdi.', 'Yönetim desteği eksikliği nedeniyle zorlanırdım.'], { mod: S }),
          tek('z7', 'Haftalık çalışma hedeflerinizin altında kaldınız. Ne yapardınız?', 'Hedefin altında kalmak',
            ['Nedenlerini analiz edip yeni plan oluştururdum.', 'Eksik aktiviteleri sonraki hafta telafi etmeye çalışırdım.', 'Hedeflerimi daha gerçekçi hale getirirdim.', 'Yöneticimden destek isterdim.', 'Herhangi bir değişiklik yapmazdım.'], { mod: S }),
          tek('z8', 'Bu ortaklıkta işinizin büyümesi öncelikle kimin sorumluluğundadır?', 'Sorumluluk',
            ['Benim', 'Şirket yönetiminin', 'Uluslararası markanın', 'Her iki tarafın karşılıklı sorumluluğunda', 'Piyasa koşullarına bağlı'])
        ] },
      { id: 'modelimiz', ad: 'Kendi Çalışma Modelimiz', tema: 'guclu', girisYok: true, gizliMarka: true, sonuc: { tip: 'yok' }, tartisma: 2,
        not: 'Bütün değerler katılımcıların gerçek cevaplarından. Haftalık toplam saat ve arama, önce her kişi için çarpılıp sonra grup için hesaplanır.\nBu ekranda istediğiniz kadar kalabilirsiniz.',
        sorular: [
          sl('mo1', 'model', { metin: 'BÖYLE BİR FIRSAT İÇİN ÇALIŞMAYA HAZIRIZ.', sure: 60, satirlar: [
            { ad: 'Haftalık çalışma günü', i: 'f1', birim: 'gün' }, { ad: 'Günlük çalışma saati', i: 'f2', birim: 'saat' },
            { ad: 'Haftalık toplam çalışma saati', i: 'f1*f2', birim: 'saat' }, { ad: 'Günlük müşteri araması', i: 'f3', birim: 'arama' },
            { ad: 'Haftalık toplam müşteri araması', i: 'f1*f3', birim: 'arama' }, { ad: 'Haftalık yeni tanışma', i: 'f4', birim: 'kişi' },
            { ad: 'Haftalık müşteri görüşmesi', i: 'f5', birim: 'görüşme' }, { ad: 'Haftalık iş sunumu', i: 'f6', birim: 'sunum' },
            { ad: 'Haftalık müşteri takibi', i: 'f7', birim: 'kişi' }, { ad: 'Haftalık etki çevresi görüşmesi', i: 'f8', birim: 'kişi' },
            { ad: 'Haftalık saha çalışması', i: 'f9', birim: 'gün' }, { ad: 'Haftalık eğitim süresi', i: 'f10', birim: 'saat' },
            { ad: 'Kişisel marka çalışma günleri', i: 'f11', birim: 'gün' }, { ad: 'Haftalık özgün içerik üretimi', i: 'f12', birim: 'içerik' },
            { ad: 'Planlama alışkanlığı', i: 'f13' }, { ad: 'Performans ölçümü', i: 'f14' },
            { ad: 'Reddedilmeye karşı yaklaşım', i: 'z1', birim: 'ret' }, { ad: 'Çalışma sistemine bağlılık', i: 'f15' }] }),
          sl('mo2', 'bant', { metin: 'BU ÇALIŞMA MODELİNİ SİZ OLUŞTURDUNUZ.\nBU HEDEFLERİ SİZE KİMSE DAYATMADI.', sure: 15 })
        ] },
      { id: 'aydinlanma', ad: 'Farkındalık', tema: 'ciddi', girisYok: true, gizliMarka: true, sonuc: { tip: 'yok' }, tartisma: 2,
        not: 'Cümleler Boşluk ile tek tek gelir. Yalnız yeterli gerçek cevap olan cümleler gösterilir (en az 3 kişi).',
        sorular: [
          sl('a1', 'dinamik', { metin: 'Böyle bir fırsat için…', alt: 'Değerler grubun medyanıdır.', sure: 45, satirlar: [
            { metin: 'Böyle bir fırsat için haftada {f1} gün çalışacağınızı söylediniz.' },
            { metin: 'Günde {f2} saat ayıracağınızı söylediniz.' },
            { metin: 'Haftada toplam {f1*f2} saat çalışmaya hazır olduğunuzu söylediniz.' },
            { metin: 'Her gün {f3} potansiyel müşteri arayacağınızı söylediniz.' },
            { metin: 'Haftada {f5} müşteri görüşmesi yapacağınızı söylediniz.' },
            { metin: 'Reddedilmeye karşı nasıl davranacağınızı söylediniz.', kosul: 'z1' },
            { metin: 'Kendi işinizi büyütmek için ne kadar emek vermeye hazır olduğunuzu söylediniz.', kosul: 'f1' }] }),
          sl('a2', 'karanlik', { metin: 'PEKİ BU FIRSATIN\nZATEN SAHİBİYSENİZ?', sure: 15 }),
          sl('a3', 'karanlik', { metin: 'ANLATTIĞIMIZ HİKÂYE, SİZİN MEVCUT İŞ MODELİNİZİN FARKLI BİR SEKTÖRDEKİ KARŞILIĞIYDI.', sure: 20 }),
          sl('a4', 'pay', { etiket: 'Gelir paylaşım modeli', metin: 'Bizim modelimiz',
            dilimler: [{ ad: 'Gayrimenkul danışmanı', y: 48 }, { ad: 'RE/MAX Doğuş', y: 42 }, { ad: 'RE/MAX Türkiye', y: 10 }],
            alt: 'Paylaşım esasına tabi gelirin dağılımı. Kâr garantisi değil, gelir paylaşım modelidir.', sure: 40 }),
          sl('a5', 'bant', { metin: 'TEKLİF AYNI.\nORANLAR AYNI.\nFIRSAT AYNI.', sure: 15 }),
          sl('a6', 'marka', { metin: 'FIRSAT ZATEN SENİN.', alt: 'Anlattığımız hikâye gerçek bir şirketin iş teklifi değildir. Mevcut iş modelimize dışarıdan bakmak için oluşturulmuş kurgusal bir senaryodur.',
            not: 'BROKER GEÇİŞ KONUŞMASI\n\n' + GECIS_KONUSMA, sure: 90 })
        ] },
      { id: 'gercek', ad: 'Geçtiğimiz Hafta', tema: 'ciddi', giris: 'Tamamlanmış son çalışma haftanızı düşünün: {hafta}. Hedeflerinizi değil, gerçekte yaptıklarınızı işaretleyin.', sonucGizle: true, sonuc: { tip: 'yok' }, tartisma: 0,
        not: 'Hedefler bu sorular sırasında telefonda gösterilmez. Kimse doğru cevaba zorlanmaz; "Hatırlamıyorum" sıfır sayılmaz.',
        sorular: [
          say('g1', 'Geçtiğimiz hafta kaç gün çalıştınız?', 'Çalışma günü', 'gün', GUN, { max: 7, eslesme: 'f1' }),
          say('g2', 'Çalıştığınız günlerde ortalama kaç saat çalıştınız?', 'Günlük çalışma saati', 'saat', H_SAAT, { diger: true, max: 24, hatirlamiyorum: true, eslesme: 'f2' }),
          say('g3', 'Günde ortalama kaç potansiyel müşteriyi aradınız?', 'Günlük müşteri araması', 'arama', H_ARAMA, { diger: true, hatirlamiyorum: true, eslesme: 'f3' }),
          say('g4', 'Kaç yeni insanla tanıştınız?', 'Yeni tanışma', 'kişi', H_KISI, { diger: true, hatirlamiyorum: true, eslesme: 'f4', mod: S }),
          say('g5', 'Kaç planlı müşteri görüşmesi gerçekleştirdiniz?', 'Müşteri görüşmesi', 'görüşme', H_GORUSME, { diger: true, hatirlamiyorum: true, eslesme: 'f5' }),
          say('g6', 'Kaç profesyonel portföy veya hizmet sunumu yaptınız?', 'Sunum', 'sunum', H_SUNUM, { diger: true, hatirlamiyorum: true, eslesme: 'f6' }),
          say('g7', 'Kaç mevcut veya potansiyel müşterinizi yeniden aradınız?', 'Müşteri takibi', 'kişi', H_KISI, { diger: true, hatirlamiyorum: true, eslesme: 'f7' }),
          say('g8', 'Etki çevrenizden kaç kişiyle işiniz hakkında iletişim kurdunuz?', 'Etki çevresi', 'kişi', H_KISI, { diger: true, hatirlamiyorum: true, eslesme: 'f8', mod: S }),
          say('g9', 'Kaç gün saha çalışması yaptınız?', 'Saha çalışması', 'gün', GUN, { max: 7, hatirlamiyorum: true, eslesme: 'f9', mod: S }),
          say('g10', 'Mesleki gelişiminize kaç saat ayırdınız?', 'Mesleki gelişim', 'saat', H_EGITIM, { diger: true, hatirlamiyorum: true, eslesme: 'f10' }),
          say('g11', 'Kaç gün kişisel markanız için sosyal medya çalışması yaptınız?', 'Kişisel marka günü', 'gün', GUN, { max: 7, hatirlamiyorum: true, uygulanamaz: true, eslesme: 'f11', mod: S }),
          say('g12', 'Kaç özgün sosyal medya içeriği ürettiniz?', 'Özgün içerik', 'içerik', H_ICERIK, { diger: true, hatirlamiyorum: true, uygulanamaz: true, eslesme: 'f12' }),
          tek('g13', 'Yazılı haftalık çalışma planınız var mıydı?', 'Yazılı plan', ['Evet', 'Hayır'], { eslesme: 'f13', mod: S }),
          tek('g14', 'Haftalık aktivitelerinizi ve performansınızı ölçtünüz mü?', 'Performans ölçümü', ['Evet', 'Kısmen', 'Hayır'], { eslesme: 'f14', mod: S }),
          tek('g15', 'İsteğe bağlı: Geçtiğimiz hafta sizin için olağan bir çalışma haftası mıydı?', 'Olağan hafta',
            ['Evet, olağan bir haftaydı', 'Hayır: hastalık', 'Hayır: izin veya tatil', 'Hayır: başka olağan dışı bir durum'], { mod: S })
        ] },
      { id: 'ayna', ad: 'Ayna', tema: 'ciddi', girisYok: true, sonuc: { tip: 'yok' }, tartisma: 3,
        not: 'Lacivert: böyle bir fırsat için belirlediğimiz hedef. Turuncu: geçtiğimiz hafta gerçekleşen. Her satırda yalnız iki soruya da geçerli cevap veren kişiler sayılır; "Hatırlamıyorum" ve boş cevap sıfır sayılmaz.\nGenel puan yoktur. İsim yoktur. Herkes kendi karşılaştırmasını yalnız kendi telefonunda görür.',
        sorular: [
          sl('y1', 'ayna', { metin: 'YAPACAĞIMIZI SÖYLEDİKLERİMİZ VE GERÇEKTE YAPTIKLARIMIZ', kaynak: 'g15', sure: 100, satirlar: [
            { ad: 'Haftalık çalışma günü', i: 'f1', g: 'g1', birim: 'gün' }, { ad: 'Günlük çalışma saati', i: 'f2', g: 'g2', birim: 'saat' },
            { ad: 'Haftalık toplam çalışma saati', i: 'f1*f2', g: 'g1*g2', birim: 'saat' }, { ad: 'Günlük müşteri araması', i: 'f3', g: 'g3', birim: 'arama' },
            { ad: 'Haftalık toplam müşteri araması', i: 'f1*f3', g: 'g1*g3', birim: 'arama' }, { ad: 'Haftalık yeni tanışma', i: 'f4', g: 'g4', birim: 'kişi' },
            { ad: 'Haftalık müşteri görüşmesi', i: 'f5', g: 'g5', birim: 'görüşme' }, { ad: 'Haftalık sunum', i: 'f6', g: 'g6', birim: 'sunum' },
            { ad: 'Haftalık müşteri takibi', i: 'f7', g: 'g7', birim: 'kişi' }, { ad: 'Etki çevresi görüşmesi', i: 'f8', g: 'g8', birim: 'kişi' },
            { ad: 'Saha çalışması', i: 'f9', g: 'g9', birim: 'gün' }, { ad: 'Mesleki gelişim', i: 'f10', g: 'g10', birim: 'saat' },
            { ad: 'Kişisel marka çalışması', i: 'f11', g: 'g11', birim: 'gün' }, { ad: 'Özgün içerik', i: 'f12', g: 'g12', birim: 'içerik' },
            { ad: 'Her hafta yazılı plan', i: 'f13', g: 'g13', is: [0], gs: [0], birim: '%' }, { ad: 'Her hafta performans ölçümü', i: 'f14', g: 'g14', is: [0], gs: [0], birim: '%' }] }),
          sl('y2', 'karanlik', { metin: 'HAYALİMİZDEKİ İŞ FIRSATI İÇİN GÖSTERECEĞİMİZ EMEĞİ, BUGÜN KENDİ İŞİMİZ İÇİN NE KADAR GÖSTERİYORUZ?', sure: 20 })
        ] },
      { id: 'meslek', ad: 'Başarılı Gayrimenkul Danışmanı', tema: 'enerjik', giris: 'Artık doğrudan kendi mesleğimizi konuşuyoruz. Gerekli gördüğünüz bütün seçenekleri işaretleyin.', sonucGizle: true, tartisma: 1,
        not: 'Sonuçlar altı sorudan sonra topluca gösterilir. Her soruda isteğe bağlı kısa ek alan var, yazmak zorunlu değil.',
        sonuc: { tip: 'ozet', baslik: 'MESLEĞİN DOĞRULARINI SİZ BELİRLEDİNİZ' },
        sorular: [
          cok('m1', 'Başarılı bir gayrimenkul danışmanının haftalık çalışma planında hangi aktiviteler mutlaka olmalıdır?', 'Haftalık çalışma planı', M1, 0, { ekAlan: true }),
          cok('m2', 'Bir gayrimenkul danışmanı uzmanlık bölgesinde başarılı olmak için neler yapmalıdır?', 'Uzmanlık bölgesi', ['Bölgedeki bütün siteleri ve projeleri tanımak',
            'Satılık ve kiralık ilanları takip etmek', 'Yeni çıkan ilanları takip etmek', 'Fiyat değişikliklerini analiz etmek', 'Gerçekleşen işlemleri araştırmak', 'Bölge sakinleriyle tanışmak',
            'Site yönetimleriyle iletişim kurmak', 'Bölge esnafıyla ilişki geliştirmek', 'Düzenli saha çalışması yapmak', 'Broşür ve tanıtım çalışmaları yapmak', 'Bölge raporları hazırlamak',
            'Bölgeye özel sosyal medya içerikleri üretmek', 'Bölgedeki danışmanlarla iş birliği yapmak'], 0, { ekAlan: true, mod: S }),
          cok('m3', 'Düzenli portföy kazanmak için hangi aktiviteler yapılmalıdır?', 'Portföy kazanımı', ['FSBO aramaları', 'Etki çevresi görüşmeleri', 'Eski müşteri aramaları', 'Referans istemek',
            'Mülk sahiplerini takip etmek', 'Ücretsiz değerleme hizmeti sunmak', 'Bölge çalışması yapmak', 'Portföy sunumları yapmak', 'Site yönetimleriyle ilişki kurmak', 'Bölge esnafıyla ilişki kurmak',
            'Uzun süredir satılamayan ilanları analiz etmek', 'Sosyal medya üzerinden mülk sahiplerine ulaşmak', 'Müşteri veri tabanı oluşturmak'], 0, { ekAlan: true }),
          cok('m4', 'Bir gayrimenkul danışmanı yetkili portföy almak için neler yapmalıdır?', 'Yetki kazanımı', ['Mülk sahibinin ihtiyaçlarını anlamak', 'Satış motivasyonunu öğrenmek',
            'Doğru fiyat analizi hazırlamak', 'Emsalleri araştırmak', 'Profesyonel portföy sunumu yapmak', 'Pazarlama planını anlatmak', 'Marka gücünü doğru aktarmak', 'Güven oluşturmak',
            'Yetki sözleşmesinin avantajlarını anlatmak', 'İtirazları yönetmek', 'İlk görüşmeden sonra takip yapmak', 'İkinci sunum için randevu almak'], 0, { ekAlan: true, mod: S }),
          cok('m5', 'Bir gayrimenkul danışmanı aldığı portföyü sonuçlandırmak için neler yapmalıdır?', 'Portföy pazarlaması', ['Doğru fiyatlandırma', 'Profesyonel fotoğraf ve video',
            'Etkili ilan açıklaması', 'İlan yönetimi', 'Sosyal medya pazarlaması', 'Danışmanlarla iş birliği', 'Alıcı veri tabanını değerlendirmek', 'Gelen taleplere hızlı dönüş',
            'Yer gösterme sonrası takip', 'Mülk sahibine ilerleme raporu sunmak', 'Rakip ilanları takip etmek', 'Gerektiğinde fiyat revizyonu önermek', 'Müzakere ve pazarlık yönetimi'], 0, { ekAlan: true, mod: S }),
          cok('m6', 'Başarılı bir gayrimenkul danışmanını diğerlerinden ayıran özellikler nelerdir?', 'Başarılı danışmanın alışkanlıkları', ['Disiplin', 'Planlama', 'İstikrar', 'Zaman yönetimi',
            'Düzenli müşteri aramaları', 'Reddedilme karşısında devam etmek', 'Müşteri takibi', 'Sürekli öğrenmek', 'Sorumluluk almak', 'Performansını ölçmek', 'Teknolojiyi kullanmak',
            'Ofisin sunduğu imkânlardan yararlanmak', 'Bildiklerini uygulamak'], 0, { ekAlan: true })
        ] },
      { id: 'uygulama', ad: 'Bilgi ve Uygulama', tema: 'ciddi', giris: 'Geçtiğimiz hafta: {hafta}.', sonucGizle: true, tartisma: 2,
        not: '"Geçtiğimiz hafta" sorularında cevabı zaten verilen aktiviteler (yazılı plan, etki çevresi, saha, takip, içerik, eğitim) telefonda tekrar sorulmaz, önceki cevaptan işlenir.\nSonuç ekranında aynı kişinin farklı sorularda seçtiği eşdeğer aktiviteler bir kez sayılır. Gerekli görmek bilmek demek değildir; yapılmamış olması da tek başına başarısızlık değildir.',
        sonuc: { tip: 'ayna2', baslik: 'GEREKLİ GÖRÜYORUZ. PEKİ YAPIYOR MUYUZ?', alt: 'Gerekli görmek, bilgi sahibi olmakla aynı şey değildir. Bir aktivitenin yapılmamış olması da tek başına başarısızlık değildir: ihtiyaçlar, koşullar ve hedefler farklı olabilir.' },
        sorular: [
          { id: 'u1', tip: 'coklu', metin: 'Geçtiğimiz hafta aşağıdaki aktivitelerden hangilerini gerçekten gerçekleştirdiniz?', kisa: 'Geçen hafta gerçekleştirdiklerim', donem: 'hafta',
            secenekler: U.map(function (u) { return u[0]; }), enFazla: U.length, esle: U.map(function (u) { return u[1]; }), onceki: U.map(function (u) { return u[2]; }), tekil: [17, 18], haric: [17, 18] }
        ] },
      { id: 'sozler', ad: 'Kendi Sözlerimiz', tema: 'ciddi', girisYok: true, sonuc: { tip: 'yok' }, tartisma: 1,
        not: 'Cevaplar anonim ve tek tek gelir. Boşluk: sıradaki cevap. X: ekrandaki cevabı gizle (uygun olmayan kişisel ifade). A: hepsini atla.\nYapay zekâ cevap üretmez, yalnız katılımcıların yazdıkları gösterilir.',
        sorular: [
          sl('s1', 'cevaplar', { metin: 'TOPLANTININ BAŞINDA İŞ ORTAĞINIZA BUNLARI SÖYLEMİŞTİNİZ.', kaynak: 't4', sure: 90 }),
          sl('s2', 'karanlik', { metin: 'ŞİMDİ AYNI CÜMLELERİ\nKENDİMİZE DE SÖYLEYEBİLİR MİYİZ?', sure: 20 })
        ] },
      { id: 'engeller', ad: 'Gerçek Engeller', tema: 'ciddi', giris: 'Bizi durduran ne?', sonucGizle: true, tartisma: 1,
        sonuc: { tip: 'ozet', baslik: 'BİZİ NE DURDURUYOR?' },
        sorular: [
          tek('e1', 'Bugün konuştuğumuz mesleki aktivitelerden kaç tanesini ilk defa duydunuz?', 'İlk defa duyduğum', ['Hiçbirini', 'Birkaçını', 'Çoğunu'], { mod: S }),
          cok('e2', 'Başarılı olmak için gerekli gördüğünüz aktiviteleri düzenli yapmanızı engelleyen en önemli nedenler nelerdir?', 'Engeller', ['Plansızlık', 'Disiplin eksikliği', 'Erteleme',
            'Reddedilme korkusu', 'Motivasyon eksikliği', 'Zaman yönetimi', 'Bilgi eksikliği', 'Deneyim eksikliği', 'Operasyonel iş yükü', 'Müşteri kazanma zorluğu', 'Finansal koşullar',
            'Ofis desteği eksikliği', 'Teknolojik eksiklikler', 'Kişisel koşullar', 'Diğer'], 3, { digerGirdi: [14] }),
          tek('e3', 'Mevcut çalışma temponuzla önümüzdeki 12 ay boyunca devam ederseniz yıllık gelir hedefinize ulaşabileceğinizi düşünüyor musunuz?', '12 ay bu tempoyla',
            ['Kesinlikle evet', 'Büyük ihtimalle evet', 'Emin değilim', 'Büyük ihtimalle hayır', 'Kesinlikle hayır'], { mod: S }),
          cok('e4', 'Başarınızı artırmak için şu anda en çok neye ihtiyacınız var?', 'En çok ihtiyaç', ['Daha fazla bilgi', 'Daha fazla eğitim', 'Daha iyi planlama', 'Daha fazla disiplin',
            'Daha fazla uygulama', 'Daha fazla müşteri', 'Daha fazla ofis desteği', 'Daha iyi zaman yönetimi', 'Daha iyi teknolojik araçlar', 'Daha fazla geri bildirim'], 3, { mod: S })
        ] },
      { id: 'ofis', ad: 'Ofis ve Brokerın Sorumlulukları', tema: 'ciddi', giris: 'Ortaklık, iki tarafın da sorumluluklarını yerine getirmesini gerektirir.', sonucGizle: true, tartisma: 1,
        not: 'Ofis hakkındaki olumsuz cevaplar da olduğu gibi gösterilir ve rapora girer, filtrelenmez. Açık uçlu cevaplar ekranda gösterilmez; isimsiz olarak sonuç raporunda yer alır.',
        sonuc: { tip: 'ozet', baslik: 'OFİSİMİZİN SORUMLULUKLARI' },
        sorular: [
          cok('o1', 'Ofisinizin sunduğu hangi imkânlardan yeterince yararlanıyorsunuz?', 'Yararlandığım imkânlar', ['Fiziksel ofis ve çalışma ortamı', 'Eğitimler', 'Broker desteği',
            'Teknolojik altyapı', 'Marka gücü', 'Ekip içi iş birliği', 'Pazarlama materyalleri', 'Portföy ve müşteri paylaşımı', 'Sektörel bağlantılar', 'Kriz çözümü ve danışmanlık',
            'Çalışma ve performans sistemi'], 0, { mod: S }),
          cok('o2', 'Daha başarılı olabilmeniz için ofisinizin hangi alanlarda gelişmesini istersiniz?', 'Ofisin gelişmesi gereken', ['Eğitim', 'Teknoloji', 'Pazarlama desteği',
            'Müşteri kazanma desteği', 'Bölge çalışma desteği', 'Broker ile bire bir görüşmeler', 'Performans takibi', 'Operasyonel destek', 'Ekip içi iş birliği', 'İletişim',
            'Mevcut destek yeterli', 'Diğer'], 3, { tekil: [10], digerGirdi: [11] }),
          { id: 'o3', tip: 'acik', metin: 'İsteğe bağlı: Brokerınızın veya ofisinizin neyi farklı yapması sizin daha verimli çalışmanızı sağlar?', kisa: 'Ofisten beklenti (açık)',
            min: 0, max: 1, uzunluk: 200, gizli: true, mod: S }
        ] },
      { id: 'taahhut', ad: 'Kişisel Taahhüt', tema: 'guclu', giris: 'BUNDAN SONRA NEYİ DEĞİŞTİRECEĞİM?', sonucGizle: true, tartisma: 0,
        not: 'Seçilen aktiviteler ve hedefler yalnız katılımcının telefonunda kalır. Yalnız açıkça onay verenlerin seçimleri isimsiz olarak rapora girer.\nKart: resim ya da PDF olarak kaydedilir; bir hafta ve 30 gün sonrası için hatırlatıcı takvime eklenebilir.',
        sonuc: { tip: 'kart', baslik: 'KENDİME VERDİĞİM SÖZ', alt: 'Kartınız telefonunuzda. Resim ya da PDF olarak kaydedin, hatırlatıcıları takviminize ekleyin.',
          metin: 'Bu hedefleri benim için başkası belirlemedi.\nBu hedefleri ben belirledim.\nBu hedeflerin sorumluluğunu ben alıyorum.' },
        sorular: [
          { id: 'k1', tip: 'coklu', metin: 'Önümüzdeki haftadan itibaren hangi üç çalışma alışkanlığınızı geliştirmeyi taahhüt ediyorsunuz?', kisa: 'Taahhüt ettiklerim', enFazla: 3,
            secenekler: K.map(function (k) { return k[0]; }), hedefli: true, hb: K.map(function (k) { return k[1]; }), ho: K.map(function (k) { return k[2]; }),
            kisisel: true, onay: { q: 'k2', s: 0 } },
          tek('k2', 'Seçtiğim aktiviteler ve hedeflerim isimsiz olarak ofisin gelişim raporuna eklensin mi?', 'Rapor onayı',
            ['Evet, isimsiz olarak eklensin', 'Hayır, yalnız telefonumda kalsın']),
          tek('d1', 'Bugünkü atölye sizin için ne kadar faydalı oldu?', 'Atölye değerlendirmesi', ['Çok faydalı', 'Faydalı', 'Kısmen faydalı', 'Faydalı olmadı'])
        ] }
    ],
    final: [
      'Fırsatımız var.', 'Markamız var.', 'Ofisimiz var.', 'Teknolojimiz var.', 'Eğitimimiz var.', 'Tecrübemiz var.', 'Bilgimiz var.',
      'PEKİ BÜTÜN BUNLARI NE KADAR KULLANIYORUZ?',
      'BAŞARILI OLMAK İÇİN NE YAPMAMIZ GEREKTİĞİNİ BİLİYORUZ.',
      'BİLMEK BAŞKA.\nYAPMAK BAŞKA.\nBAŞARMAK BAŞKA.',
      'FIRSAT ZATEN SENİN.\nŞİMDİ SIRA SENDE.'
    ],
    finalNot: 'BROKER KAPANIŞ KONUŞMASI\n\n' + KAPANIS
  };
})();
