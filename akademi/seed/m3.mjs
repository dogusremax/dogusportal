// Modül 13-17
export default [
{ sira:13, baslik:'Kişisel Kartvizit ve Danışman Kimliği', sure_dk:8,
  aciklama:'Müşterinin sizi tanıması, hatırlaması ve size ulaşabilmesi için kişisel kartvizit.',
  hedef:'Eksiksiz bir kişisel kartvizit hazırlamak ve ilanlarda kullanmak.',
  mesaj:'İlanınızı gören müşteri sizi tanımalı, hatırlamalı ve size ulaşabilmeli.',
  bloklar:[
   {t:'p',x:'Her danışmanın kişisel kartviziti bulunmalıdır. Müşteri ilanı incelerken danışmanın kim olduğunu, nasıl ulaşacağını ve başka hangi hizmetleri sunduğunu anlamalıdır.'},
   {t:'h',x:'Kartvizitte bulunması gerekenler'},
   {t:'liste',items:['Ad soyad','RE/MAX Doğuş','Cep telefonu','E-posta','Sosyal medya hesapları','İsteğe bağlı QR kod']},
   {t:'link',x:'Dijital kartvizit sayfası (Doğuş Portal)',url:'https://dogusportal.com/dijitalkart.html'}
  ],
  yapilacaklar:['Kartvizit bilgilerini güncel tutun','İlanlarda kartvizit görselini veya bağlantısını kullanın'],
  kacinilacaklar:['Eski telefon numarası','Eksik veya yanlış iletişim bilgisi'],
  kontrol:['Ad soyad doğru','RE/MAX Doğuş yazıyor','Cep telefonu güncel','E-posta doğru','Sosyal medya hesapları eklendi'],
  sorular:[
   {s:'Kartvizitte hangisi bulunmalıdır?',o:['Ad soyad, RE/MAX Doğuş, telefon, e-posta, sosyal medya','Yalnızca ad','Yalnızca logo','Ev adresi'],d:0,a:'Müşterinin ulaşması için temel iletişim bilgileri eksiksiz olmalıdır.'},
   {s:'Kartvizitin ilandaki amacı nedir?',o:['Süs','Müşterinin sizi tanıması, hatırlaması ve ulaşabilmesi','Fiyat vermek','Hiçbiri'],d:1,a:'Kartvizit, ilandan danışmana giden köprüdür.'},
   {s:'QR kod nasıl bir unsurdur?',o:['Zorunlu','İsteğe bağlı','Yasak','Yalnızca ofis için'],d:1,a:'QR kod isteğe bağlıdır.'}]},

{ sira:14, baslik:'Ofis Konumu ve Ulaşılabilirlik', sure_dk:8,
  aciklama:'İlanda RE/MAX Doğuş ofisinin konumu ve adresi; alıcı ve mülk sahibi için güven.',
  hedef:'Ofis adresini ve ulaşılabilirliği ilan metninde güven unsuru olarak kullanmak.',
  mesaj:'Fiziksel bir ofis adresi hem alıcıya hem mülk sahibine güven verir.',
  bloklar:[
   {t:'p',x:'Danışmanlar ilanlarında RE/MAX Doğuş ofisinin konumunu ve adresini belirtmelidir.'},
   {t:'ofis'},
   {t:'h',x:'Alıcı açısından'},
   {t:'liste',items:['Danışmanın ulaşılabilir olduğunu gösterir.','Fiziksel bir ofis adresi sunar.','Güven algısını destekler.']},
   {t:'h',x:'Mülk sahibi açısından'},
   {t:'liste',items:['Bölgede gerçek bir ofis yapılanması olduğunu gösterir.','Danışmanın bölgeyle bağlantısını güçlendirir.','Gayrimenkulünü teslim edeceği ekibin nerede bulunduğunu gösterir.']},
   {t:'kopya',baslik:'Örnek ilan metni',x:'RE/MAX Doğuş olarak Fikirtepe ve çevresinde gayrimenkul danışmanlığı hizmeti sunuyoruz. Gayrimenkul ihtiyaçlarınız ve portföylerimiz hakkında bilgi almak için ofisimizi ziyaret edebilir veya doğrudan benimle iletişime geçebilirsiniz.'}
  ],
  yapilacaklar:['Ofis adresini ilana ekleyin','Harita konumu paylaşın'],
  kacinilacaklar:['Adres vermeden yalnızca telefon bırakmak'],
  kontrol:['Ofis adresi ilanda yer alıyor','Örnek metni ilanıma uyarladım'],
  sorular:[
   {s:'Ofis adresi ilanda neden yer almalıdır?',o:['Zorunlu değil, gereksiz','Güven ve ulaşılabilirlik sağlar','Fiyatı artırır','Reklam yasağı'],d:1,a:'Fiziksel adres güven algısını destekler.'},
   {s:'Ofis adresi mülk sahibine ne anlatır?',o:['Hiçbir şey','Bölgede gerçek bir ofis yapılanması olduğunu','Fiyatı','Komşuları'],d:1,a:'Mülk sahibi gayrimenkulünü teslim edeceği ekibin yerini görür.'},
   {s:'Ofis adresi nereden güncellenir?',o:['Her danışman kendisi','Yönetici panelinden, tüm danışmanlarda güncel gösterilir','Telefonda','Güncellenmez'],d:1,a:'Adres yönetici panelinde tanımlanır ve herkese güncel yansır.'}]},

{ sira:15, baslik:'Alıcı ve Mülk Sahibine Aynı Anda Hitap Etmek', sure_dk:15,
  aciklama:'İlanların iki hedef kitlesi: alıcı ve mülk sahibi. İkisine aynı anda hitap eden metin.',
  hedef:'İlan metnini hem alıcıya hem mülk sahibine hitap edecek şekilde kurgulamak.',
  mesaj:'Mülk sahipleri yalnızca kendi dairelerini satmak için değil, piyasayı ve rakip ilanları incelemek için de ilanlara bakar.',
  bloklar:[
   {t:'p',x:'Bu bölüm rehberin en önemli stratejik bölümlerinden biridir. İlanların iki ayrı hedef kitlesi vardır.'},
   {t:'h',x:'Birinci hedef: Alıcı'},
   {t:'mesaj',x:'Alıcı şunu düşünmelidir: "Bu danışman aradığım gayrimenkulü bulmam için bana yardımcı olabilir."'},
   {t:'h',x:'İkinci hedef: Mülk sahibi'},
   {t:'mesaj',x:'Mülk sahibi şunu düşünmelidir: "Benim dairem de bu danışman tarafından böyle profesyonel pazarlanabilir."'},
   {t:'p',x:'Mülk sahipleri yalnızca kendi dairelerini satmak için değil, piyasayı ve rakip ilanları incelemek için de ilanlara bakarlar. Belki de kendilerine doğru danışmanı arıyorlardır.'},
   {t:'kopya',baslik:'Örnek mülk sahibi mesajı',x:'Fikirtepe ve çevresinde gayrimenkul satışında bölge uzmanlığı.\n\nBölgedeki gayrimenkul piyasasını, güncel ilanları ve fiyat hareketlerini yakından takip ediyoruz.\n\nGayrimenkulünüzü satmayı düşünüyorsanız doğru fiyatlandırma, profesyonel fotoğraf ve video çalışmaları, etkili ilan yönetimi ve hedef odaklı pazarlama süreçlerimiz hakkında bilgi almak için benimle iletişime geçebilirsiniz.\n\nGayrimenkulünüzün değerini birlikte değerlendirelim. Size özel bir satış stratejisi oluşturalım.\n\nRE/MAX DOĞUŞ – Bölgenizde güvenilir gayrimenkul danışmanlığı.'}
  ],
  yapilacaklar:['İlan metninde mülk sahibine yönelik bir paragraf bulundurun','Profesyonel fotoğraf ve kat planıyla mesajı destekleyin'],
  kacinilacaklar:['Yalnızca alıcıya konuşmak','Doğrulanamayan satış vaatleri'],
  kontrol:['Alıcıya yönelik mesaj var','Mülk sahibine yönelik mesaj var','Değerleme daveti içeriyor'],
  sorular:[
   {s:'İlanın hedef kitlesi kimdir?',o:['Yalnızca alıcı','Alıcı ve mülk sahibi','Yalnızca komşular','Yalnızca yatırımcı'],d:1,a:'Mülk sahipleri de ilanlara bakar ve danışman arar.'},
   {s:'Mülk sahibi ilanı görünce ne düşünmelidir?',o:['Fiyat pahalı','Benim dairem de bu danışman tarafından böyle profesyonel pazarlanabilir','İlan eski','Hiçbir şey'],d:1,a:'İlan danışmanın profesyonelliğini mülk sahibine de göstermelidir.'},
   {s:'Mülk sahibi mesajında hangisi yer alır?',o:['Doğru fiyatlandırma ve etkili ilan yönetimi','Sadece telefon','Rakip ilan eleştirisi','Hiçbiri'],d:0,a:'Mülk sahibine hizmet süreci özetlenir ve değerleme için davet edilir.'},
   {s:'Mülk sahipleri ilanlara neden bakar?',o:['Yalnızca satın almak için','Piyasayı, rakip ilanları ve doğru danışmanı incelemek için de','Hiçbir zaman bakmazlar','Sadece fotoğraf için'],d:1,a:'Pazarı ve danışmanları incelemek için ilanlara bakarlar.'}]},

{ sira:16, baslik:'Video ve 360 Derece İlan Sunumu', sure_dk:15,
  aciklama:'Kısa ve etkili tanıtım videosu; dikey sosyal medya ile yatay ilan videosu farkı; sahibinden.com 360 derece.',
  hedef:'Kontrollü, sabit ve gerçeği yansıtan kısa tanıtım videosu çekmek; 360 derece özelliğini doğru kullanmak.',
  mesaj:'Video gerçek mekânı yansıtmalı; yavaş, kontrollü ve sabit çekilmelidir.',
  gorsel:'gorsel/video-yatay-dikey.svg',
  bloklar:[
   {t:'h',x:'Video çekimi'},
   {t:'liste',items:['Telefon yatay ve sabit tutulmalı.','Gereksiz hızlı hareket edilmemeli.','Oda geçişleri kontrollü yapılmalı.','Her odanın önemli özellikleri gösterilmeli.','Video gerçek mekânı yansıtmalı.']},
   {t:'gorsel',url:'gorsel/video-yatay-dikey.svg',alt:'Yatay ilan videosu ve dikey sosyal medya videosu'},
   {t:'tablo',basliklar:['Tür','Kullanım'],satirlar:[['Yatay ilan videosu','Sahibinden.com ve ilan siteleri; ilanın video alanı'],['Dikey sosyal medya videosu','Instagram Reels, hikaye, TikTok; telefon ekranını doldurur']]},
   {t:'h',x:'Sahibinden.com 360 derece'},
   {t:'p',x:'Sahibinden.com\'un 360 derece özelliği telefonla kullanılabilir. 360 derece çekim, müşterinin odanın içinde dönerek mekânı gezmesini sağlar ve ilan sunumuna katkı yapar. Odanın ortasına yakın bir noktadan, telefonu sabit tutarak ve yönergeleri izleyerek çekin; çekim sırasında odada kimse olmasın ve ışıklar tutarlı olsun.'},
   {t:'p',x:'Not: Sahibinden.com uygulamasındaki 360 derece ekranlarının adımları zaman içinde değişebilir; çekim öncesi uygulamadaki güncel yönergeyi izleyin.'}
  ],
  yapilacaklar:['Yavaş ve sabit hareket edin','Oda geçişlerini kontrollü yapın','360 çekimde odayı hazırlayın'],
  kacinilacaklar:['Hızlı kamera hareketi','Gerçeği yansıtmayan hızlı kurgu','Odada insan varken 360 çekmek'],
  kontrol:['Telefon yatay ve sabit','Hareketler yavaş','Her odanın önemli özelliği gösterildi','Yatay ve dikey video farkını biliyorum','360 derece çekimi değerlendirdim'],
  sorular:[
   {s:'İlan videosu hangi yönde çekilmelidir?',o:['Yatay','Dikey','Eğik','Fark etmez'],d:0,a:'İlan siteleri için yatay video kullanılır; sosyal medya için dikey ayrıca hazırlanır.'},
   {s:'Video çekiminde hareket nasıl olmalıdır?',o:['Hızlı','Yavaş ve kontrollü','Zıplayarak','Çok hızlı zoom'],d:1,a:'Yavaş hareket izlenebilirlik sağlar.'},
   {s:'360 derece çekim neye katkı sağlar?',o:['Müşterinin mekânı gezmiş gibi hissetmesine','Fiyatın düşmesine','Hiçbir şeye','Yalnızca ofise'],d:0,a:'360 derece sunum mekânı gezme hissi verir.'},
   {s:'Dikey video en çok nerede kullanılır?',o:['Sosyal medya','Tapu işlemleri','Mahkeme','Fatura'],d:0,a:'Dikey video sosyal medya akışına uygundur.'}]},

{ sira:17, baslik:'Yayın Öncesi İlan Kalite Kontrolü', sure_dk:10,
  aciklama:'Tüm eğitimin final uygulaması: ilanı yayınlamadan önce 15 maddelik kontrol.',
  hedef:'Her ilanı yayına almadan önce eksiksiz kalite kontrolünden geçirmek.',
  mesaj:'İlanınız danışman olarak sizin, ofis olarak RE/MAX Doğuş\'un kartvizitidir.',
  bloklar:[
   {t:'p',x:'Bu modül tüm eğitimin final uygulamasıdır. Danışman ilanını yayınlamadan önce aşağıdaki maddeleri kontrol etmelidir. Eksik madde varsa modül tamamlanmaz; eksikler size gösterilir.'},
   {t:'mesaj',x:'Tüm maddeler tamamlandığında "RE/MAX Doğuş İlan Kalite Kontrolü Tamamlandı" mesajını göreceksiniz.'}
  ],
  yapilacaklar:['Her ilan öncesi bu listeyi uygulayın'],
  kacinilacaklar:['Listeyi geçerek yayınlamak'],
  kontrol_baslik:'Yayın öncesi ilan kalite kontrolü',
  kontrol_tamam_mesaj:'RE/MAX Doğuş İlan Kalite Kontrolü Tamamlandı',
  kontrol:['Fotoğraflar yatay mı?','Fotoğraflar net mi?','Daire çekime hazır mı?','Fotoğraf sayısı yeterli mi?','İlk beş fotoğraf güçlü mü?','Fotoğraf açıları birbirinden farklı mı?','Kat planı doğru mu?','İlan açıklaması özgün mü?','Bölge uzmanlığı belirtilmiş mi?','Alternatif portföy mesajı var mı?','Danışman iletişim bilgileri doğru mu?','Ofis adresi yer alıyor mu?','Fotoğraflarda yanıltıcı düzenleme var mı? (Hayır ise işaretleyin)','Video veya 360 derece özelliği değerlendirildi mi?','İlanın bütün özellikleri doğru dolduruldu mu?'],
  sorular:[
   {s:'Yayın öncesi kalite kontrol neden yapılır?',o:['Zorunlu bir ceza olduğu için','İlanın danışmanın ve ofisin kalite standardını göstermesi için','Vakit geçirmek için','Gerek yok'],d:1,a:'İlan danışmanın ve ofisin kartviziti gibidir.'},
   {s:'Kontrol listesinde eksik madde varsa ne yapılır?',o:['Yayınlanır','Eksikler tamamlanır, sonra yayınlanır','Silinir','Yok sayılır'],d:1,a:'Eksikler giderilmeden ilan yayınlanmamalıdır.'},
   {s:'Hangisi kalite kontrol maddelerinden biridir?',o:['Kat planı doğru mu?','Komşunun adı','Tapu tarihi','Hava durumu'],d:0,a:'Kat planının doğruluğu temel bir kontrol maddesidir.'}]}
];
