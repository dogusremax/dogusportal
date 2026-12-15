// Doğuş Akademi · Gayrimenkul Pazarlama ve Fotoğrafçılık Akademisi · Modül 1-6
export default [
{ sira:1, baslik:'Profesyonel Fotoğraf Çekimine Hazırlık', sure_dk:12,
  aciklama:'Telefonunuzu ilan çekimine hazırlayan ayarlar ve doğru lens kullanımı.',
  hedef:'Telefonunuzu ayarlayıp 1x ana kamerayla net, yatay ve doğal görünümlü ilan fotoğrafı çekmeye hazır hale gelmek.',
  mesaj:'Pahalı kamera sahibi olmak zorunda değilsiniz. Doğru teknikle telefonunuzla da kaliteli ilan fotoğrafları çekebilirsiniz.',
  gorsel:'gorsel/h-genis-dogru.svg',
  bloklar:[
   {t:'p',x:'İlan fotoğrafı, müşterinin dairenizle ilk karşılaşmasıdır. Bu karşılaşmanın kalitesi çoğu zaman telefonun fiyatına değil, çekimden önce yaptığınız hazırlığa bağlıdır. Bu derste her çekimden önce uygulayacağınız ayarları öğreneceksiniz.'},
   {t:'h',x:'Çekimden önce yapılacak ayarlar'},
   {t:'liste',items:[
     'Lensi temizleyin: Cebinizde ve çantanızda gezen telefonun lensi parmak izi ve yağ toplar. Mikrofiber bezle silmek, fotoğrafın bulanık ve puslu çıkmasını çoğu zaman tek başına çözer.',
     'Izgara çizgilerini açın: Kamera ayarlarındaki ızgara (grid) özelliği ekrana dikey ve yatay kılavuz çizgileri koyar. Duvar ve kapı çizgilerini bu çizgilere paralel tutarsanız fotoğraf düz çıkar.',
     'Yatay çekin: İlan sitelerinde fotoğraflar yataydır. Dikey fotoğraf kenarlarda boşluk bırakır ve ilanı amatör gösterir.',
     'Ana kamerayı seçin: Telefonun ana (1x) kamerası en büyük sensöre ve en iyi lense sahiptir. Ön kamerayı hiç kullanmayın.',
     'Flaşı kapatın: Flaş yüzeylerde parlama, cam ve aynada patlama yapar, odanın doğal ışığını bozar.',
     'En yüksek kaliteyi seçin: Mümkün olan en yüksek çözünürlük ve kalite ayarını kullanın; sonradan düzenleme için bol veri gerekir.',
     'HDR\'yi dengeli kullanın: Otomatik HDR, pencere ile oda arasındaki parlaklık farkını dengelemeye yardım eder. Ekrana dokunup pozlamayı (parlaklığı) pencerenin beyaz patlamayacağı seviyeye ayarlayın.']},
   {t:'h',x:'Hangi zoom ne zaman?'},
   {t:'tablo',basliklar:['Seçenek','Ne zaman?'],satirlar:[
     ['1x (ana kamera)','Genel çekimlerin neredeyse tamamı. Varsayılan seçiminiz olsun.'],
     ['2x','Detay ve manzara çekimlerinde değerlendirilebilir; lens kalitesi telefona göre değişir.'],
     ['0.5x (ultra geniş)','Yalnızca dar alanlarda (banyo, antre, küçük mutfak) ve dikkatli kullanılmalı. Aşırı geniş açı çizgileri eğer, odayı olduğundan büyük gösterir.'],
     ['Dijital zoom','Kullanılmaz. Görüntüyü büyütmek yerine bir adım yaklaşın.']]},
   {t:'karsilastir',dogru:{gorsel:'gorsel/h-genis-dogru.svg',x:'1x ana kamera: duvarlar dik, oda gerçek oranlarında.'},yanlis:{gorsel:'gorsel/h-genis-yanlis.svg',x:'0.5x aşırı geniş açı: duvarlar yana açılıyor, oda gerçekte olduğundan farklı görünüyor.'}}
  ],
  yapilacaklar:['Lensi mikrofiber bezle silin','Izgara çizgilerini açın','Yatay tutun, 1x ana kamerayı kullanın','Pencerenin beyaz patlamaması için pozlamayı ayarlayın'],
  kacinilacaklar:['Flaş kullanmak','Dijital zoom yapmak','Her fotoğrafı 0.5x ile çekmek','Ön kamerayla çekmek'],
  kontrol:['Lensi temizledim','Izgara çizgileri açık','Kalite ayarı en yüksekte','Flaş kapalı','Telefonu yatay tutuyorum','Çekimlerin çoğunu 1x ile yapacağım'],
  sorular:[
   {s:'Genel oda çekimlerinde hangi kamera ayarı esas alınmalıdır?',o:['0.5x ultra geniş','1x ana kamera','Dijital zoom 5x','Ön kamera'],d:1,a:'1x ana kamera en iyi lense ve sensöre sahiptir; çizgileri bozmadan doğal görüntü verir.'},
   {s:'Flaş ilan çekiminde neden kullanılmaz?',o:['Pil harcar','Yüzeylerde parlama yapar ve doğal ışığı bozar','Fotoğrafı büyütür','Telefon izin vermez'],d:1,a:'Flaş cam, ayna ve parlak yüzeylerde patlama yapar ve odanın doğal atmosferini bozar.'},
   {s:'Çekimden önce yapılması gereken ilk basit işlem hangisidir?',o:['Filtre seçmek','Lensi mikrofiber bezle temizlemek','Dikey moda geçmek','Zoom yapmak'],d:1,a:'Kirli lens fotoğrafı puslu ve bulanık yapar; temizlemek en ucuz ve etkili iyileştirmedir.'},
   {s:'0.5x lens hakkında hangisi doğrudur?',o:['Her odada tercih edilmelidir','Yalnızca dar alanlarda ve dikkatli kullanılmalıdır','Dış cephe için zorunludur','Kalite farkı yaratmaz'],d:1,a:'Aşırı geniş açı çizgileri eğer ve odayı yanıltıcı gösterebilir; dar alanlarda ölçülü kullanılır.'},
   {s:'İlan fotoğrafları nasıl çekilmelidir?',o:['Dikey','Yatay','Fark etmez','Kare'],d:1,a:'İlan siteleri yatay oranı kullanır; yatay fotoğraf alanı tam doldurur.'}]},

{ sira:2, baslik:'Telefonu Doğru Tutma ve Çekim Yüksekliği', sure_dk:10,
  aciklama:'RE/MAX Doğuş çekim standardı: yatay telefon, göğüs hizası, düz açı, sabit çekim.',
  hedef:'Her çekimde telefonu aynı doğru yükseklikte, yere paralel ve sabit tutmak.',
  mesaj:'Yatay telefon, göğüs hizası, düz açı ve sabit çekim.',
  gorsel:'gorsel/tutus-dogru.svg',
  bloklar:[
   {t:'p',x:'Fotoğrafın profesyonel görünmesinin en büyük sırrı, telefonun nasıl tutulduğudur. Aşağıdaki beş kural RE/MAX Doğuş çekim standardıdır.'},
   {t:'liste',items:[
     'Telefon mutlaka yatay tutulur.',
     'Telefon göğüs hizasında konumlandırılır; böylece oda insanın doğal bakış perspektifiyle görünür.',
     'Kamera yere paralel olmalıdır. Yukarı veya aşağı eğmek duvarları yamultur.',
     'Telefon sağa veya sola yatırılmaz; ufuk çizgisi düz kalmalıdır.',
     'İki elle, dirsekler gövdeye yakın tutulur. Çekim anında nefesinizi tutmak titremeyi azaltır.']},
   {t:'karsilastir',dogru:{gorsel:'gorsel/tutus-dogru.svg',x:'Göğüs hizası, kamera yere paralel.'},yanlis:{gorsel:'gorsel/tutus-yanlis.svg',x:'Yukarı doğru eğik tutuş: duvarlar yamulur.'}},
   {t:'karsilastir',dogru:{gorsel:'gorsel/h-ufuk-dogru.svg',x:'Düz tutuş: dikey çizgiler dik, yatay çizgiler yatay.'},yanlis:{gorsel:'gorsel/h-ufuk-yanlis.svg',x:'Yana yatık tutuş: oda devriliyor gibi görünür.'}},
   {t:'mesaj',x:'Çekmeden önce ekrandaki ızgara çizgileriyle kadrajı bir kez kontrol edin: duvar köşeleri dikey çizgiye paralel mi?'},
   {t:'p',x:'Not: Yukarıdaki çizimler şematik gösterimdir. Gerçek çekim örnekleri yönetici tarafından modül görseli olarak eklenebilir.'}
  ],
  yapilacaklar:['Yatay tutun','Göğüs hizasını koruyun','Kamerayı yere paralel tutun','İki elle sabit tutun','Çekimden önce kadrajı kontrol edin'],
  kacinilacaklar:['Telefonu sağa sola yatırmak','Gereksiz yukarı veya aşağı açı vermek','Tek elle çekmek'],
  kontrol:['Telefon yatay','Göğüs hizasındayım','Kamera yere paralel','Izgara çizgileri duvarlara paralel','Telefonu iki elle sabit tutuyorum'],
  sorular:[
   {s:'Bir salon fotoğrafı çekerken telefonun doğru konumu hangisidir?',o:['Dikey ve göz hizasının üstünde','Yatay, göğüs hizasında ve yere paralel','Eğik ve mümkün olduğunca yukarıdan'],d:1,a:'Yatay, göğüs hizası ve yere paralel tutuş çizgileri düz tutar ve doğal perspektif verir.'},
   {s:'Kamera yukarı doğru eğilirse ne olur?',o:['Oda büyür','Duvarlar yamulur','Işık artar','Net çıkar'],d:1,a:'Eğik kamera dikey çizgileri birbirine yaklaştırır; duvarlar yamuk görünür.'},
   {s:'Çekim yüksekliği için RE/MAX Doğuş standardı nedir?',o:['Yerden 20 cm','Göğüs hizası','Tavana yakın','Göz hizasının üstü'],d:1,a:'Göğüs hizası hem doğal hem tutarlı bir yükseklik sağlar.'},
   {s:'Telefon sağa yatık tutulursa hangi sorun oluşur?',o:['Flaş açılır','Ufuk çizgisi eğilir','Pil biter','Zoom artar'],d:1,a:'Ufuk çizgisi eğilince oda devriliyormuş gibi görünür.'}]},

{ sira:3, baslik:'Tripod Kullanımı', sure_dk:8,
  aciklama:'Basit, sağlam, taşınabilir ve yüksekliği ayarlanabilir telefon tutuculu tripod ile tutarlı çekim.',
  hedef:'Tripodun neden işe yaradığını anlamak ve doğru yükseklikte kullanmak.',
  mesaj:'Pahalı ekipman gerekmez: hafif ve ayarlanabilir bir telefon tripodu yeterlidir.',
  gorsel:'gorsel/tripod.svg',
  bloklar:[
   {t:'p',x:'Elde çekim yeterince iyi sonuç verebilir; ancak tripod, özellikle düşük ışıkta ve aynı odada birden fazla kadraj çekerken fark yaratır.'},
   {t:'h',x:'Tripodun faydaları'},
   {t:'liste',items:['Titreşimi azaltır, fotoğraf daha net olur.','Çekim yüksekliğini sabitler; tüm odalarda aynı standardı yakalarsınız.','Aynı odada tutarlı kadraj sağlar, açıyı denemek kolaylaşır.','Düşük ışıkta telefon daha uzun pozlayabilir, tripod sayesinde bulanıklık olmaz.']},
   {t:'h',x:'Nasıl bir tripod seçilmeli?'},
   {t:'liste',items:['Basit, sağlam ve taşınabilir olsun.','Yüksekliği ayarlanabilsin (göğüs hizasına çıkabilsin).','Telefon tutucusu sağlam ve telefonu yatay konumda tutabilsin.','Pahalı olması gerekmez; tek hedef sabit ve düz çekimdir.']},
   {t:'mesaj',x:'Tripodu göğüs hizasına ayarlayın, kafasını yere paralel yapın ve ızgara çizgileriyle kontrol edin.'}
  ],
  yapilacaklar:['Tripodu göğüs hizasına ayarlayın','Telefonu yatay ve düz bağlayın','Tripodla her odada aynı yüksekliği koruyun'],
  kacinilacaklar:['Tripodu çok alçağa kurmak','Telefonu eğik bağlamak','Pahalı ekipman almadan çekime başlamamak'],
  kontrol:['Tripodum hazır ve sağlam','Yüksekliğini göğüs hizasına ayarladım','Telefonu yatay bağladım'],
  sorular:[
   {s:'Tripodun ilan çekimine en önemli katkısı nedir?',o:['Fotoğrafı renklendirmesi','Titreşimi azaltıp tutarlı kadraj sağlaması','Odayı büyütmesi','Flaşı çalıştırması'],d:1,a:'Tripod titreşimi azaltır ve yükseklik ile kadrajı sabitler.'},
   {s:'Hangi tripod önerilir?',o:['Çok pahalı stüdyo tripodu','Basit, sağlam, taşınabilir ve yüksekliği ayarlanabilir','Yere yakın mini tripod','Tripod gerekmez, asla kullanılmaz'],d:1,a:'Amaç sabit ve düz çekimdir; pahalı ekipman gerekmez.'},
   {s:'Tripod hangi durumda özellikle faydalıdır?',o:['Gün ortası parlak ışıkta','Düşük ışıkta','Hiçbir durumda','Yalnızca dış çekimde'],d:1,a:'Düşük ışıkta uzun pozlama gerekir; tripod bulanıklığı önler.'}]},

{ sira:4, baslik:'Doğru Çekim Noktası ve Müşteri Bakış Açısı', sure_dk:12,
  aciklama:'Odaların köşelerinden çekim, referans çizgiler ve müşterinin ilk kez gezme hissi.',
  hedef:'Her odada odanın büyüklüğünü, kullanım alanını ve eşya yerleşimini anlatan çekim noktasını seçmek.',
  mesaj:'Fotoğrafı kendiniz için değil, evi ilk kez gezen müşteri için çekin.',
  gorsel:'gorsel/kose-cekim.svg',
  bloklar:[
   {t:'p',x:'Müşteri fotoğrafa baktığında odayı gezmiş gibi hissetmelidir. Bunun yolu, odanın en bilgilendirici noktasından çekmektir.'},
   {t:'liste',items:['Fotoğrafları mümkün olduğunca odaların köşelerinden çekin; oda bütün olarak görünür.','Düz duvarları ve dikey çizgileri referans alın.','Odanın büyüklüğü anlaşılmalı, kullanım alanı gösterilmeli, eşya yerleşimi anlaşılmalı.','Dar ve yanıltıcı açılardan kaçının.','Aynı odada birkaç farklı çekim noktası deneyin ve en iyisini seçin.']},
   {t:'karsilastir',dogru:{gorsel:'gorsel/kose-cekim.svg',x:'Köşeden çekim: oda tamamı ve derinlik görünür.'},yanlis:{gorsel:'gorsel/kose-yanlis.svg',x:'Duvarın ortasından dar kadraj: oda küçük ve eksik görünür.'}},
   {t:'mesaj',x:'Kendinize sorun: Bu fotoğrafı gören biri odaya girmeden mekanı anlayabiliyor mu?'}
  ],
  yapilacaklar:['Köşeden çekin','Dikey çizgileri düz tutun','Her odada 2-3 çekim noktası deneyin','Kullanım alanını gösterin'],
  kacinilacaklar:['Dar açıdan yanıltıcı çekim','Eşya arkasından çekmek','Gerçekte olmayan genişlik hissi vermek'],
  kontrol:['Köşeden bir ana kadraj çektim','Dikey çizgiler düz','En az iki farklı çekim noktası denedim','Odanın kullanımı anlaşılıyor'],
  sorular:[
   {s:'Çekimde en önemli kural hangisidir?',o:['Kendi beğeninize göre çekmek','Evi ilk kez gezen müşteri için çekmek','En az fotoğraf çekmek','Yalnızca detay çekmek'],d:1,a:'Fotoğraf müşterinin odayı gezmiş gibi hissetmesi için çekilir.'},
   {s:'Genel oda fotoğrafı için en uygun çekim noktası hangisidir?',o:['Odanın köşesi','Pencere önü','Kapı dışındaki koridor ortası','Tavan'],d:0,a:'Köşeden çekim odayı bütün olarak ve derinliğiyle gösterir.'},
   {s:'Düz duvarlar ve dikey çizgiler ne işe yarar?',o:['Süs','Kadrajı düz tutmak için referans','Işığı artırmak','Hiçbir şeye'],d:1,a:'Dikey çizgilere paralel kadraj, fotoğrafın yamulmasını önler.'},
   {s:'Hangi çekimden kaçınılmalıdır?',o:['Birkaç farklı nokta denemek','Dar ve yanıltıcı açı','Köşeden çekim','Eşya yerleşimini göstermek'],d:1,a:'Dar ve yanıltıcı açı odayı gerçekte olduğundan farklı gösterir.'}]},

{ sira:5, baslik:'Evi Çekime Hazırlama', sure_dk:15,
  aciklama:'Çekimden önce düzenleme listesi; banyo ve WC için özel kontrol.',
  hedef:'Daireyi gerçeğini değiştirmeden, mevcut güzelliğini en iyi şekilde gösterecek biçimde çekime hazırlamak.',
  mesaj:'Gerçek dairenin özellikleri değiştirilmez; mevcut güzelliği doğru şekilde gösterilir.',
  gorsel:'gorsel/h-genis-dogru.svg',
  bloklar:[
   {t:'p',x:'Dağınık bir oda en iyi kamerayla bile iyi görünmez. Çekimden önce 15 dakikalık bir hazırlık, fotoğrafların kalitesini belirgin biçimde artırır.'},
   {t:'h',x:'Genel hazırlık'},
   {t:'liste',items:['Perdeleri açın, gün ışığından yararlanın.','Gereksiz kişisel eşyaları kaldırın.','Tezgâhları temizleyin.','Yatak örtülerini düzeltin.','Koltuk minderlerini düzenleyin.','Masa ve sandalyeleri hizalayın.','Ayna ve camları temizleyin.','Çöp kovalarını kaldırın.','Temizlik malzemelerini kadrajdan çıkarın.']},
   {t:'h',x:'Banyo ve WC özel kontrolü'},
   {t:'liste',items:['Klozet kapağı kapalı olmalı.','Lavabo üzerindeki kişisel bakım ürünleri kaldırılmalı.','Çöp kovası kadraj dışına alınmalı.','Havlu ve paspas düzenlenmeli.','Aynalar ve bataryalar temizlenmeli.','Duşakabin camları lekesiz olmalı.']},
   {t:'mesaj',x:'Hijyen hissi vermeyen fotoğraf ilana eklenmemelidir.'},
   {t:'p',x:'Hazırlık yaparken dairenin gerçek özelliklerini değiştirmeyin: sabit eşya taşımayın, kusurları gizlemeye çalışmayın. Amaç, mevcut güzelliği doğru göstermektir.'}
  ],
  yapilacaklar:['Perdeleri açın','Kişisel eşyaları kaldırın','Yüzeyleri temizleyin','Banyo ve WC kontrolünü yapın'],
  kacinilacaklar:['Çöp kovasını kadrajda bırakmak','Klozet kapağını açık bırakmak','Dairenin gerçek özelliklerini değiştirmeye çalışmak'],
  kontrol:['Perdeler açık','Kişisel eşyalar kaldırıldı','Tezgâhlar temiz','Yatak örtüleri düzgün','Koltuk minderleri düzenli','Masa ve sandalyeler hizalı','Ayna ve camlar temiz','Çöp kovaları kadraj dışında','Temizlik malzemeleri kadrajda yok','Klozet kapağı kapalı','Lavabo üstü boş','Havlu ve paspas düzenli','Duşakabin camı lekesiz'],
  sorular:[
   {s:'Çekimden önce perdeler ne yapılmalıdır?',o:['Kapatılmalı','Açılmalı','Çıkarılmalı','Fark etmez'],d:1,a:'Gün ışığı odayı aydınlık ve ferah gösterir.'},
   {s:'Banyo fotoğrafı için hangisi doğrudur?',o:['Klozet kapağı açık kalsın','Klozet kapağı kapalı, çöp kovası kadraj dışında','Kişisel ürünler görünsün','Islak havlu asılı kalsın'],d:1,a:'Hijyen hissi için kapak kapalı, kova ve kişisel ürünler kadraj dışında olmalıdır.'},
   {s:'Hazırlık sırasında dairenin gerçek özellikleri hakkında ne yapılmalıdır?',o:['Gerçek özellikleri değiştirmek','Mevcut güzelliği doğru göstermek','Kusurları büyütmek','Sahte eşya eklemek'],d:1,a:'Gerçeği değiştirmeden mevcut güzelliği doğru göstermek hedeftir.'},
   {s:'Hijyen hissi vermeyen bir fotoğraf için ne yapılmalıdır?',o:['İlana eklenir','İlana eklenmez','Filtre uygulanır','Kırpılıp yine eklenir'],d:1,a:'Hijyen hissi vermeyen fotoğraf ilana eklenmemelidir; önce hazırlık yapılıp yeniden çekilir.'}]},

{ sira:6, baslik:'Fark Yaratan 10 Fotoğraf Tekniği', sure_dk:20,
  aciklama:'Geniş açıdan dış alan çekimine kadar 10 pratik teknik; her biri için şematik örnek.',
  hedef:'İlanda çeşitlilik ve derinlik yaratan 10 tekniği tanımak ve çekimde uygulamak.',
  mesaj:'Aynı odayı farklı tekniklerle anlatmak, ilanı rakiplerden ayırır.',
  gorsel:'gorsel/teknik-1.svg',
  bloklar:[
   {t:'p',x:'Aşağıdaki kartlardaki çizimler, kameranın (kırmızı nokta) odadaki yerini kuş bakışı gösteren şematik çizimlerdir; gerçek fotoğraf örneği değildir. Yönetici panelinden her tekniğe gerçek fotoğraf eklenebilir.'},
   {t:'kartlar',items:[
    {baslik:'1. Geniş açı',x:'Odanın derinliğini göstermek için köşeden, 1x ile çekin.',gorsel:'gorsel/teknik-1.svg'},
    {baslik:'2. Kapı çerçevesinden çekim',x:'Kapı eşiğinden çekerek mekânın bütünlüğünü ve odalar arası geçişi gösterin.',gorsel:'gorsel/teknik-2.svg'},
    {baslik:'3. Yan ışık',x:'Pencereden gelen doğal ışığı yandan kullanın; hacim ve doku hissi verir.',gorsel:'gorsel/teknik-3.svg'},
    {baslik:'4. Detay çekimi',x:'Parke, mermer, ankastre, dolap ve malzeme kalitesini yakından gösterin.',gorsel:'gorsel/teknik-4.svg'},
    {baslik:'5. Ön plan tekniği',x:'Kadrajın önüne dengeli bir unsur koyarak fotoğrafa derinlik kazandırın.',gorsel:'gorsel/teknik-5.svg'},
    {baslik:'6. Manzara ve balkon',x:'Pencere ve balkondan dış görünümü doğal haliyle gösterin.',gorsel:'gorsel/teknik-6.svg'},
    {baslik:'7. Simetrik çekim',x:'Banyo, koridor ve mutfakta kamerayı eksene alıp simetri yakalayın.',gorsel:'gorsel/teknik-7.svg'},
    {baslik:'8. Ambiyans fotoğrafı',x:'Akşam ışığını ve yapay aydınlatmayı sıcak bir atmosfer için değerlendirin.',gorsel:'gorsel/teknik-8.svg'},
    {baslik:'9. Derinlik çekimi',x:'Koridor ve odalar arası geçişi uzun bir bakışla gösterin.',gorsel:'gorsel/teknik-9.svg'},
    {baslik:'10. Dış alan çekimi',x:'Bina, site girişi, sosyal alan ve çevreyi güvenli, düz açıyla çekin.',gorsel:'gorsel/teknik-10.svg'}]}
  ],
  yapilacaklar:['Her odada en az iki farklı teknik deneyin','Detay ve geniş açıyı birlikte kullanın','Dış alanı mutlaka çekin'],
  kacinilacaklar:['Aynı tekniği her odada tekrarlamak','Tekniği gerçeği çarpıtmak için kullanmak'],
  kontrol:['Geniş açı çektim','Kapı çerçevesinden en az bir kare çektim','Yan ışıktan faydalandım','Detay çekimleri yaptım','Ön plan ile derinlik kattım','Manzara ve balkonu çektim','Simetrik kadrajlar denedim','Ambiyans karesi çektim','Derinlik çekimi yaptım','Dış alanı çektim'],
  sorular:[
   {s:'Parke, mermer ve ankastre gibi malzeme kalitesini göstermek için hangi teknik kullanılır?',o:['Geniş açı','Detay çekimi','Manzara','Simetri'],d:1,a:'Detay çekimi malzeme kalitesini yakından gösterir.'},
   {s:'Fotoğrafa derinlik kazandırmak için hangi teknik uygundur?',o:['Ön plan tekniği','Flaş','Dikey çekim','Aynada çekim'],d:0,a:'Kadrajın önüne bir unsur koymak derinlik hissi yaratır.'},
   {s:'Banyo, koridor ve mutfakta hangi çekim önerilir?',o:['Simetrik çekim','Eğik çekim','Dijital zoom','Flaşlı çekim'],d:0,a:'Bu alanlar eksen etrafında simetrik çekilince düzenli ve profesyonel görünür.'},
   {s:'Kapı çerçevesinden çekimin amacı nedir?',o:['Kapıyı göstermek','Mekânın bütünlüğünü göstermek','Işığı azaltmak','Odayı küçültmek'],d:1,a:'Kapı çerçevesinden çekim odalar arası bütünlüğü anlatır.'},
   {s:'Ambiyans fotoğrafı nasıl yakalanır?',o:['Akşam ışığını değerlendirerek','Flaşı açarak','Perdeleri kapatarak','Zoom yaparak'],d:0,a:'Akşam ışığı sıcak bir atmosfer verir.'}]}
];
