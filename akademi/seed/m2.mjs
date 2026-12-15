// Modül 7-12
export default [
{ sira:7, baslik:'Doğru Çekim Saati ve Işık', sure_dk:10,
  aciklama:'Günün hangi saatinde çekim yapılır; sert güneş ve beyaz patlamadan kaçınma.',
  hedef:'Dairenin cephesine göre çekim saatini planlamak ve pencereleri beyaz patlatmamak.',
  mesaj:'Saatler kesin kural değildir; güneş yönü ve dairenin cephesi belirleyicidir.',
  gorsel:'gorsel/isik-saat.svg',
  bloklar:[
   {t:'gorsel',url:'gorsel/isik-saat.svg',alt:'Gün içinde ışık saatleri (şematik)'},
   {t:'tablo',basliklar:['Zaman','Işık özelliği'],satirlar:[['09.00–11.00','Yumuşak doğal ışık'],['11.00–14.00','Aydınlık odalar'],['15.00–17.00','Daha sıcak ve dengeli ışık'],['Gün batımı','Balkon, manzara ve dış cephe']]},
   {t:'p',x:'Bu saatler örnektir ve kesin kural değildir. Güneşin yönü ve dairenin cephesine göre en iyi saat değişir. Doğu cepheli bir salon sabah, batı cepheli bir salon öğleden sonra en güzel ışığı alır. Çekime başlamadan önce evi bir tur gezip ışığın nereden geldiğine bakın.'},
   {t:'h',x:'Kaçınılacaklar'},
   {t:'liste',items:['Doğrudan sert güneş: sert gölgeler ve aşırı parlak lekeler oluşturur.','Pencerelerin aşırı beyaz patlaması: dış manzara kaybolur, fotoğraf amatör görünür.','Karışık ışık: gün ışığı ile sarı lambalar birlikte yanıyorsa lambaları kapatmayı veya hepsini açmayı deneyin; tutarlı olsun.']},
   {t:'karsilastir',dogru:{gorsel:'gorsel/h-pencere-dogru.svg',x:'Pozlama dengeli: pencere ve dış görünüm okunuyor.'},yanlis:{gorsel:'gorsel/h-pencere-yanlis.svg',x:'Pencere beyaz patlamış: dış görünüm kayboldu.'}}
  ],
  yapilacaklar:['Dairenin cephesine göre saat seçin','Pozlamayı pencereye göre ayarlayın','Işık tutarlılığını koruyun'],
  kacinilacaklar:['Sert güneşe doğru çekmek','Pencereleri beyaz patlatmak','Saatleri mutlak kural sanmak'],
  kontrol:['Dairenin cephesini ve güneş yönünü kontrol ettim','Çekim saatini buna göre seçtim','Pencerelerde beyaz patlama yok','Doğrudan sert güneşten kaçındım'],
  sorular:[
   {s:'Çekim saatleri hakkında hangisi doğrudur?',o:['Kesin kural, değişmez','Örnek aralıklardır; güneş yönü ve cepheye göre değişir','Yalnızca gece çekilir','Yalnızca öğlen çekilir'],d:1,a:'Saatler yol göstericidir; asıl belirleyici güneş yönü ve dairenin cephesidir.'},
   {s:'Gün batımı hangi çekim için uygundur?',o:['Banyo','Balkon, manzara ve dış cephe','Kiler','Mutfak dolabı'],d:1,a:'Gün batımı ışığı dış mekân ve manzara için uygundur.'},
   {s:'Pencerenin beyaz patlaması neyi bozar?',o:['Zemini','Dış görünümü ve fotoğraf dengesini','Duvar rengini','Hiçbir şeyi'],d:1,a:'Beyaz patlamada dışarısı okunmaz ve pozlama dengesiz görünür.'},
   {s:'Hangisinden kaçınılmalıdır?',o:['Yumuşak doğal ışık','Doğrudan sert güneş','Dengeli pozlama','Perdeleri açmak'],d:1,a:'Sert güneş sert gölge ve parlak lekeler yapar.'}]},

{ sira:8, baslik:'Kaçınılması Gereken Fotoğraf Hataları', sure_dk:15,
  aciklama:'En sık yapılan on hata ve doğru örnekleri; yan yana karşılaştırma.',
  hedef:'Fotoğraf hatalarını tanımak ve çekimde bilinçli olarak önlemek.',
  mesaj:'İyi fotoğraf çoğu zaman hata yapmayan fotoğraftır.',
  gorsel:'gorsel/h-ufuk-yanlis.svg',
  bloklar:[
   {t:'p',x:'Aşağıdaki karşılaştırmalar şematik çizimlerdir; gerçek ilan fotoğrafı örneği değildir. Yönetici panelinden gerçek örnekler eklenebilir.'},
   {t:'karsilastir',dogru:{gorsel:'gorsel/h-ufuk-dogru.svg',x:'Telefon düz: ufuk ve duvarlar dik.'},yanlis:{gorsel:'gorsel/h-ufuk-yanlis.svg',x:'Telefonu eğik tutmak.'}},
   {t:'karsilastir',dogru:{gorsel:'gorsel/h-yatay-dogru.svg',x:'Yatay fotoğraf: ilan alanı tam kullanılır.'},yanlis:{gorsel:'gorsel/h-dikey-yanlis.svg',x:'Dikey fotoğraf: kenarlar boş kalır, oda dar görünür.'}},
   {t:'karsilastir',dogru:{gorsel:'gorsel/h-genis-dogru.svg',x:'1x: doğal oranlar.'},yanlis:{gorsel:'gorsel/h-genis-yanlis.svg',x:'Her fotoğrafı 0.5x çekmek: çizgiler eğilir, oda yanıltıcı görünür.'}},
   {t:'karsilastir',dogru:{gorsel:'gorsel/h-pencere-dogru.svg',x:'Dengeli pozlama.'},yanlis:{gorsel:'gorsel/h-pencere-yanlis.svg',x:'Pencere beyaz patlamış.'}},
   {t:'h',x:'Kaçınılması gereken tüm hatalar'},
   {t:'liste',items:['Telefonu eğik tutmak','Her fotoğrafı 0.5x çekmek','Flaş kullanmak','Aynada kendini göstermek','Dağınık alanları çekmek','Pencereleri beyaz patlatmak','Aşırı filtre kullanmak','Aynı açıdan çok sayıda fotoğraf çekmek','Dikey fotoğraflarla ilanı doldurmak','Gerçek ölçüleri yanıltıcı göstermek']}
  ],
  yapilacaklar:['Çekimden sonra fotoğrafları tek tek gözden geçirin','Hatalı kareyi silip yeniden çekin'],
  kacinilacaklar:['Listedeki 10 hatanın hiçbiri'],
  kontrol:['Eğik fotoğraf yok','Hepsi yatay','Flaşlı kare yok','Aynada yansıma ile çekilmiş kare yok','Dağınık alan görünmüyor','Pencere patlaması yok','Aşırı filtre yok','Aynı açıdan tekrar yok','Ölçüler yanıltıcı değil'],
  sorular:[
   {s:'Hangisi bir fotoğraf hatasıdır?',o:['Yatay çekim','Flaş kullanmak','1x kullanmak','Köşeden çekim'],d:1,a:'Flaş parlama ve patlama yapar, odanın doğal ışığını bozar.'},
   {s:'Aynada kendini göstermek neden hatadır?',o:['Ayna kırılır','Fotoğrafın odaya değil çekene odaklanmasına ve profesyonellik algısının düşmesine yol açar','Işığı artırır','Hata değildir'],d:1,a:'İlan mekânı anlatmalı; çekenin görüntüsü dikkati dağıtır ve profesyonel durmaz.'},
   {s:'Aşırı filtre neyi bozar?',o:['Dairenin gerçek görüntüsünü','Dosya adını','Telefon pilini','Hiçbir şeyi'],d:0,a:'Aşırı filtre gerçek renkleri ve görünümü çarpıtır, müşteriyi yanıltır.'},
   {s:'İlanda dikey fotoğraf kullanmak için doğru ifade hangisidir?',o:['Hep dikey çekilmeli','Yatay fotoğraf esas alınmalı','Kare olmalı','Fark etmez'],d:1,a:'İlan standardı yataydır.'},
   {s:'Aynı açıdan çok sayıda fotoğraf neden hatadır?',o:['Depolama dolar','İlanda çeşitlilik ve yeni bilgi sağlamaz','Telefon ısınır','Hata değildir'],d:1,a:'Her fotoğraf yeni bir bilgi vermelidir.'}]},

{ sira:9, baslik:'Fotoğraf Düzenleme', sure_dk:20,
  aciklama:'Lightroom ve Snapseed ile gerçekçi düzenleme; RE/MAX Doğuş düzenleme standardı ve hazır komut metni.',
  hedef:'Fotoğrafları daireyi değiştirmeden teknik olarak iyileştirmek ve düzenleme standardına uymak.',
  mesaj:'Gerçek daireyi değiştirmeden teknik kaliteyi yükseltmek.',
  gorsel:'gorsel/h-genis-dogru.svg',
  bloklar:[
   {t:'h',x:'Önerilen uygulamalar'},
   {t:'liste',items:['Adobe Lightroom','Snapseed']},
   {t:'h',x:'Öğretilecek işlemler'},
   {t:'liste',items:['Pozlama','Beyaz dengesi','Perspektif düzeltme','Highlight ve shadow dengesi','Keskinlik','Renk düzenlemesi','Noise (gürültü) azaltma']},
   {t:'p',x:'Aşırı filtre kullanılmamalıdır. Dairenin gerçek görüntüsü korunmalıdır.'},
   {t:'h',x:'RE/MAX Doğuş fotoğraf düzenleme standardı'},
   {t:'liste',items:['Mimari yapı değiştirilmeyecek.','Duvar, kapı, pencere, kolon ve sabit eşyalar korunacak.','Yeni eşya eklenmeyecek.','Mevcut eşya kaldırılmayacak.','Oda gerçekte olduğundan büyük gösterilmeyecek.','Pencere dışındaki manzara değiştirilmeyecek.','Yeni ışık kaynakları oluşturulmayacak.','Doğal HDR ve gerçekçi renk dengesi kullanılacak.','Perspektif ve lens distorsiyonu kontrollü düzeltilecek.']},
   {t:'mesaj',x:'Hedef: Gerçek daireyi değiştirmeden, profesyonel bir gayrimenkul fotoğrafçısı tarafından çekilmiş gibi teknik kaliteyi yükseltmek.'},
   {t:'kopya',baslik:'Fotoğraf düzenleme komutu (kopyalayıp kullanın)',x:'Yüklediğim gayrimenkul fotoğrafını profesyonel bir fotoğrafçı tarafından full-frame kamera, kaliteli geniş açı lens, tripod ve profesyonel iç mekân ışıklandırmasıyla çekilmiş gibi düzenle.\n\nOrijinal dairenin mimarisini, ölçülerini, geometrisini, duvarlarını, tavanını, kolonlarını, kapılarını, pencerelerini, balkonunu, sabit dolaplarını ve bütün fiziksel özelliklerini aynen koru.\n\nHiçbir eşya ekleme, çıkarma, taşıma, büyütme veya küçültme. Virtual staging uygulama. Mekânı gerçekte olduğundan daha büyük gösterme.\n\nYatay ve dikey çizgileri, perspektifi ve lens distorsiyonunu doğal şekilde düzelt. Işık, pozlama, beyaz dengesi, gölge ve parlaklık değerlerini profesyonel seviyede iyileştir.\n\nPencere dışındaki manzarayı kesinlikle değiştirme. Yeni bina, bulut, gün batımı veya başka bir görüntü üretme.\n\nDoğal renkleri koru. Aşırı HDR, yapay keskinlik, plastik görünüm ve abartılı filtre kullanma.\n\nKadrajı mümkün olduğunca koru. Sonuç aynı daire olduğu açıkça anlaşılacak şekilde, yalnızca teknik açıdan iyileştirilmiş gerçekçi bir gayrimenkul fotoğrafı olmalı.\n\nÇıktı hedefi: 4:3 yatay, 1600×1200 piksel.'}
  ],
  yapilacaklar:['Pozlama ve beyaz dengesiyle başlayın','Perspektifi kontrollü düzeltin','Orijinal ile düzenlenmişi yan yana karşılaştırın'],
  kacinilacaklar:['Eşya eklemek veya çıkarmak','Manzarayı değiştirmek','Odayı gerçekte olduğundan büyük göstermek','Aşırı HDR ve filtre'],
  kontrol:['Pozlama ve beyaz dengesini düzelttim','Perspektifi düzelttim','Mimari yapı değişmedi','Eşya eklenmedi veya çıkarılmadı','Manzara değişmedi','Renkler doğal','Çıktı 4:3 yatay'],
  sorular:[
   {s:'Düzenleme sırasında hangisine izin verilir?',o:['Yeni eşya eklemek','Pozlama ve beyaz dengesini düzeltmek','Manzarayı değiştirmek','Odayı büyütmek'],d:1,a:'Teknik kalite (pozlama, beyaz dengesi) iyileştirilir; daire değiştirilmez.'},
   {s:'Pencere dışındaki manzara için standart nedir?',o:['Güzelleştirilir','Değiştirilmez','Gün batımı eklenir','Silinir'],d:1,a:'Manzara kesinlikle değiştirilmez.'},
   {s:'Önerilen düzenleme uygulamaları hangileridir?',o:['Lightroom ve Snapseed','Excel ve Word','Yalnızca filtre uygulamaları','Hiçbiri'],d:0,a:'Adobe Lightroom ve Snapseed önerilir.'},
   {s:'Düzenleme hedefi nedir?',o:['Daireyi olduğundan farklı göstermek','Gerçek daireyi değiştirmeden teknik kaliteyi yükseltmek','Mobilya eklemek','Odayı büyütmek'],d:1,a:'Gerçekçi, güvenilir ve teknik açıdan iyileştirilmiş görüntü hedeflenir.'}]},

{ sira:10, baslik:'İlan Fotoğraf Kontrol Listesi', sure_dk:10,
  aciklama:'Yayın öncesi 15 temel fotoğraf; tamamlanma oranı otomatik hesaplanır.',
  hedef:'İlanda bulunması gereken tüm fotoğraf türlerini eksiksiz çekmek; 15-25 kaliteli fotoğraf hedefine ulaşmak.',
  mesaj:'İlk beş fotoğraf özellikle güçlü olmalı; müşteri çoğu zaman yalnızca onlara bakıp karar verir.',
  gorsel:'gorsel/teknik-1.svg',
  bloklar:[
   {t:'p',x:'Hedef 15-25 kaliteli fotoğraftır. Aşağıdaki kontrol listesindeki her madde işaretlenebilir; tamamlanma oranı otomatik hesaplanır. Fotoğraf çekimi tamamlanmadan bu modülü bitmiş olarak işaretleyemezsiniz.'},
   {t:'mesaj',x:'İlk beş fotoğraf özellikle güçlü olmalıdır: dış cephe, salon geniş açı ve en iyi görünen alanlar öne alınmalıdır.'}
  ],
  yapilacaklar:['İlk beş fotoğrafı özenle seçin','15-25 fotoğraf hedefleyin'],
  kacinilacaklar:['Eksik bir alanla ilanı yayınlamak','Kalitesiz fotoğrafla sayıyı doldurmak'],
  kontrol_baslik:'İlan fotoğraf kontrol listesi',
  kontrol:['Binanın dış cephesi','Apartman veya site girişi','Salon geniş açı','Salon ikinci açı','Salon detay','Mutfak genel görünüm','Mutfak detay','Ebeveyn yatak odası','Diğer yatak odaları','Banyo ve WC','Antre ve koridor','Balkon veya teras','Manzara','Site sosyal alanları','Otopark ve ortak alanlar'],
  sorular:[
   {s:'İlan için hedef fotoğraf sayısı nedir?',o:['3-5','15-25 kaliteli fotoğraf','50 üzeri','1'],d:1,a:'15-25 kaliteli fotoğraf müşteriye yeterli bilgi verir.'},
   {s:'Hangi fotoğraflar özellikle güçlü olmalıdır?',o:['Son beş','İlk beş','Yalnızca banyo','Hiçbiri'],d:1,a:'Müşteri ilk fotoğraflarla ilgi duyup duymayacağına karar verir.'},
   {s:'Bu listede olmayan bir fotoğraf hangisidir?',o:['Dış cephe','Çekim yapan danışmanın aynada selfie\'si','Balkon','Otopark'],d:1,a:'Danışmanın aynadaki görüntüsü ilan fotoğrafı değildir.'},
   {s:'Kontrol listesi tamamlanmadan modül bitmiş sayılır mı?',o:['Evet','Hayır','Bazen','Yöneticiye bağlı'],d:1,a:'Bu modül yalnızca kontrol listesi tamamlanınca bitmiş sayılır.'}]},

{ sira:11, baslik:'Kat Planları Kullanımı', sure_dk:12,
  aciklama:'Kat planı kullanmanın faydaları; doğru daireye ait planı bulma ve ilana ekleme.',
  hedef:'Doğru projeye ait, doğru daire tipiyle eşleşen kat planını bulup ilan fotoğrafları arasına eklemek.',
  mesaj:'İlanı inceleyen müşteri yalnızca fotoğraflara bakmaz. Dairenin oda dağılımını, kullanım alanını ve yerleşimini anlamak ister.',
  gorsel:'/assets/kat-planlari/etap11-01.jpg',
  bloklar:[
   {t:'p',x:'Bölge ilanlarında kat planı kullanmak çok önemlidir. Danışmanlar bölgeye ait kat planlarını yenifikirtepeburada.com adresinden inceleyebilir.'},
   {t:'link',x:'Siteye git: yenifikirtepeburada.com',url:'https://yenifikirtepeburada.com/'},
   {t:'gorsel',url:'/assets/kat-planlari/etap11-01.jpg',alt:'Örnek kat planı (Doğuş portalındaki gerçek plan arşivinden)'},
   {t:'h',x:'Kat planının faydaları'},
   {t:'liste',items:['İlanı daha bilgilendirici hale getirir.','Müşterinin daireyi daha iyi anlamasını sağlar.','İlan içerisinde daha fazla inceleme yapmasına yardımcı olabilir.','Danışmanın profesyonelliğini gösterir.','Müşteriyi danışmanın diğer ilanlarını incelemeye yönlendirebilir.','Mülk sahibine kendi dairesinin de detaylı sunulacağı mesajını verir.']},
   {t:'h',x:'Uygulama standardı'},
   {t:'liste',items:['Doğru projeyi bulun.','Daire tipiyle planın eşleştiğini doğrulayın.','Kat, cephe ve konum bilgilerini kontrol edin.','Okunaklı kat planı kullanın.','Kat planını ilan fotoğrafları arasına ekleyin.']},
   {t:'mesaj',x:'Yanlış daireye ait kat planı kesinlikle kullanılmamalıdır.'}
  ],
  yapilacaklar:['Projeyi ve daire tipini doğrulayın','Kat, cephe ve konumu kontrol edin','Okunaklı plan seçin'],
  kacinilacaklar:['Yanlış daireye ait plan kullanmak','Okunmayan düşük çözünürlüklü plan eklemek'],
  kontrol:['Doğru projeyi buldum','Daire tipi ile plan eşleşiyor','Kat, cephe ve konumu doğruladım','Plan okunaklı','Planı ilan fotoğrafları arasına ekledim'],
  sorular:[
   {s:'Yanlış daireye ait kat planı kullanılırsa ne olur?',o:['Sorun olmaz','Müşteri yanıltılır; asla kullanılmamalıdır','İlan öne çıkar','Fotoğraf sayısı artar'],d:1,a:'Yanlış plan müşteriyi yanıltır ve güveni zedeler.'},
   {s:'Kat planı müşteriye ne sağlar?',o:['Oda dağılımı ve yerleşim bilgisi','Fiyat indirimi','Daha hızlı internet','Hiçbir şey'],d:0,a:'Müşteri dairenin oda dağılımını ve kullanım alanını anlar.'},
   {s:'Kat planını ilanda nereye eklersiniz?',o:['Açıklamanın sonuna metin olarak','İlan fotoğrafları arasına','Hiçbir yere','Yalnızca WhatsApp\'a'],d:1,a:'Plan ilan fotoğrafları arasında yer almalıdır.'},
   {s:'Plan eklemeden önce hangisi kontrol edilir?',o:['Daire tipi, kat, cephe ve konum','Yalnızca dosya adı','Telefon markası','Hiçbiri'],d:0,a:'Daire tipi, kat, cephe ve konum eşleşmeden plan kullanılmaz.'}]},

{ sira:12, baslik:'İlan Açıklaması ve Bölge Uzmanlığı', sure_dk:12,
  aciklama:'İlan açıklamasında yalnızca daire değil, bölge uzmanlığı ve alternatif portföy mesajı da yer alır.',
  hedef:'Açıklama metnini özgün yazmak; bölge uzmanlığı ve alternatif portföy mesajını eklemek.',
  mesaj:'Danışman ilanında yalnızca tek bir daireyi değil, bölgedeki uzmanlığını da pazarlamalıdır.',
  bloklar:[
   {t:'p',x:'İlan açıklaması yalnızca daire özelliklerini sıralamaktan ibaret değildir. Aynı zamanda danışmanın bölge uzmanlığını ve alternatif portföylerini de göstermelidir.'},
   {t:'kopya',baslik:'Bölge uzmanlığı örnek metni',x:'Fikirtepe ve çevresinde gayrimenkul alım, satım ve kiralama süreçlerinde bölge uzmanı olarak hizmet vermekteyim. Bölgedeki projeler, güncel piyasa koşulları ve alternatif gayrimenkul seçenekleri hakkında bilgi almak için benimle iletişime geçebilirsiniz.'},
   {t:'kopya',baslik:'Alternatif portföy mesajı',x:'Aradığınız gayrimenkul bu ilanımız olmayabilir. Bölgede farklı bütçe, metrekare, kat, cephe ve özelliklerde alternatif portföylerimiz bulunmaktadır. Size en uygun seçenekleri değerlendirmek için benimle iletişime geçebilirsiniz.'},
   {t:'h',x:'İyi açıklamanın yapısı'},
   {t:'liste',items:['Daireye özgü, doğru ve özgün bilgiler (kopyala-yapıştır olmasın).','Bölge uzmanlığı paragrafı.','Alternatif portföy mesajı.','Net iletişim bilgisi.']}
  ],
  yapilacaklar:['Açıklamayı daireye özgü yazın','Bölge uzmanlığı paragrafını ekleyin','Alternatif portföy mesajını ekleyin'],
  kacinilacaklar:['Başka ilandan kopyalamak','Yalnızca özellik sıralamak','Abartılı ve doğrulanamayan ifadeler'],
  kontrol:['Açıklama daireye özgü ve özgün','Bölge uzmanlığı paragrafı var','Alternatif portföy mesajı var','İletişim bilgisi net'],
  sorular:[
   {s:'İlan açıklamasında hangi unsur bulunmalıdır?',o:['Yalnızca fiyat','Bölge uzmanlığı ve alternatif portföy mesajı','Yalnızca adres','Hiçbiri'],d:1,a:'Açıklama danışmanın bölge uzmanlığını ve alternatiflerini de göstermelidir.'},
   {s:'Alternatif portföy mesajı neden eklenir?',o:['Yer doldurmak için','Aradığı bu ilan olmayan müşteriyi kaybetmemek için','Fiyatı düşürmek için','Gerek yok'],d:1,a:'Müşteri başka seçenekler için de sizinle iletişime geçebilir.'},
   {s:'Açıklama metni nasıl olmalıdır?',o:['Başka ilandan kopya','Özgün','Boş','Tek cümle'],d:1,a:'Özgün açıklama hem güvenilir hem ayırt edicidir.'}]}
];
