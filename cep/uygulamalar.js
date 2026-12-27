/* Doğuş Cep: uygulama listesi. yol = dogusportal sayfası (aynı site, cep içinde açılır), dis = Apps Script ya da başka alan adı. */
window.CEP_UYG = [
  { grup: 'İşlem', l: [
    ['odeme', 'Kapora İste', 'IBAN ve açıklamalı ödeme linki', '/odeme.html'],
    ['kira', 'Kira Masası', 'Form linki, evrak ve kontrat', '/kira-dosya.html'],
    ['kapanis', 'Kapanış Formu', 'Satış ve kiralama kapanışı', '/cep/kapanis/?v=1'],
    ['hesap', 'Hesaplama Araçları', 'Kira artışı, harç, kredi', '/hesaplama.html'],
    ['hbedel', 'Hizmet Bedeli Paylaşımı', 'Şirketi olmayan danışmanın payı, KDV', '/hizmet-bedeli.html'],
    ['satislist', 'Satış Hazırlık Listesi', 'Tapuya gitmeden önce gerekenler', '/tapu-satis-listesi.html'],
    ['matbu', 'Matbu Evrak Arşivim', 'Sözleşme, form, yer gösterme', '/cep/matbu/?v=1'],
    ['yergoster', 'Yer Gösterme', 'Müşteriye imzalat, gösterim puanı', '/cep/matbu/yer-gosterme.html?v=1']
  ]},
  { grup: 'Müşteri ve takvim', l: [
    ['musteri', 'Müşteri Takip', 'Müşteri ve talep yönetimi', 'https://script.google.com/macros/s/AKfycbxO_8XnwUg88hl54DVwovsWRQmPF7_4kLuNNCsUXCrgDAEjZigdC_26ITobSAaAU2lG/exec'],
    ['etap', 'Etap Mülk Sahipleri', 'Etap seç, ara, WhatsApp', '#etap'],
    ['notal', 'Not Al', 'Kareli defter, klavyeyle ya da sesle', '#notal'],
    ['takvim', 'Ofis Takvimi', 'Nöbet, toplantı, oda', '/takvim.html?v=4'],
    ['oda', 'Oda Rezervasyonu', 'Toplantı ve nöbet odası', '#oda'],
    ['bildirim', 'Bildirimler', 'Hatırlatmalar', '/bildirimlerim.html'],
    ['posta', 'Doğuş Posta', 'Kurumsal e-posta', '/posta.html']
  ]},
  { grup: 'Portföy ve pazarlama', l: [
    ['karusel', 'İlan Karuseli', 'Instagram ve Facebook', '/karusel.html'],
    ['kart', 'Kartım ve Sitem', 'Dijital kart, QR, web sitem', '/dijitalkart.html'],
    ['skart', 'Sahibinden Kartım', 'İlan açıklaması kartı, kiralık/satılık linki', '#skart'],
    ['ilanlink', 'İlan Linki', 'Başka sitedeki ilanı kendi adınızla gönderin', '/ilan-olustur.html'],
    ['revy', 'Revy', 'FSBO ve bölge ilan listeleri', '/revy.html'],
    ['yorum', 'Google Yorumları', 'Canlı liste', '/yorumlar.html']
  ]},
  { grup: 'Kıbrıs', l: [
    ['kibris', 'Kıbrıs Katalog', 'KKTC projeleri, ödeme planı, masraf', 'https://script.google.com/macros/s/AKfycbwnyN9V87vndjSd2KIohl2XO6h_gn72W8fGSvjHoaCjDETSbrAmOJQH3Dgx0OLrc8dO/exec'],
    ['kibrisburda', 'Kıbrıs Burda', 'kibrisburda.com', 'https://kibrisburda.com/', 'yeni']
  ]},
  { grup: 'Koç ve destek', l: [
    ['egitim', 'Eğitimlerim', 'Atanan eğitimler, izleme, puan', '#egitim'],
    ['gelisim', 'Gelişim planım', 'Sana özel 4 haftalık yol, puansız', '/cep/'],
    ['dkoc', 'Danışman Koçu', 'Plan, yapılacaklar, süreç, itirazlar, prova', '#dkoc'],
    ['icoc', 'İçerik Koçu', 'Story, Reels, gönderi fikri ve hazır metin', '#icoc'],
    ['smu', 'Sosyal Medya Uzmanım', 'Hesap kurulumu, profil, çekim, yapay zekâ', '#smu'],
    ['tasarla', 'RE/MAX ile Tasarla', 'Adınıza hazır sosyal medya ve baskı tasarımları', 'https://remaxletasarla.com/', 'yeni'],
    ['moral', 'Psikoloğum', 'Zor bir günde konuşmak için, gizli', '#moral'],
    ['astro', 'Astroloğum', 'Burç ve yıldızlar, eğlence amaçlı', '#astro'],
    ['rehber', 'Rehber ve Destek', 'Uygulamaları öğrenin, sorununuzu yazın', '/danisman-rehberi.html']
  ]},
  { grup: 'Skor', l: [
    ['dt', 'Danışman Takip 2026', '31 Aralık\'a kadar aktivite girişi', 'https://script.google.com/macros/s/AKfycbylNnt48KJxD-HBqoopEfYZjv4A06hKo3RjUclILLh9g8bDIno73dDti_PUFECC4F0utg/exec'],
    ['dtskor', 'Danışman Takip Skorbordu', 'Hafta, ay, çeyrek', '/danisman-skorbord.html'],
    ['skor', 'Canlı Skorbord 2026', 'Ciro, kapanış, ortak işlem', '/canli-skorbord.html']
  ]},
  { grup: 'Yönetim', yon: 1, l: [
    ['musteriver', 'Müşteri ver', 'Ofise gelen müşteriyi danışmana verin', '/cep/'],
    ['paylasim', 'Paylaşım onayı', 'Story, gönderi, reels: onaysız puan yazılmaz', '/cep/'],
    ['donusum', 'Atanan müşteri dönüşümü', 'Ofisin verdiği müşteri: yetki ve kapanış', '/cep/'],
    ['rgetiri', 'Sosyal medya getirisi', 'Reklam harcaması: talep, yetki, kapanış', '/cep/'],
    ['tikanma', 'Nerede tıkanıyor', 'Arama, sunum, yetki, takip: danışman nerede geride', '/cep/'],
    ['kalite', 'Kalite göstergeleri', 'İlk dönüş, takip, sosyal etkileşim, FSBO dönüşümü', '/cep/'],
    ['ciro', 'Ciro ve net katkı', 'Danışman başı ciro, ofise kalan', '/cep/'],
    ['puankural', 'Puan kuralları', 'Tek tablo: puan, eşik, kota', '/cep/'],
    ['talepmasa', 'Talep Masası', '0216 WhatsApp, talep yönlendirme', '/gelen-kutusu.html'],
    ['ilansure', 'İlan süresi', 'İlan numarasıyla: ne zamandır ilanda', '/cep/'],
    ['fsbo', 'FSBO', 'Sahibinden ilanlar, WhatsApp takibi', '/fsbo.html'],
    ['duyuru', 'Duyuru Gönder', 'Bildirim ya da 0216 WhatsApp', '/bildirim-gonder.html'],
    ['koc', 'Performans ve Koç', 'Performans raporu, yapay zekâ koçu', '/toplanti-rapor.html'],
    ['finans', 'Finans Paneli', 'Borçlar, ödemeler, giderler', 'https://script.google.com/macros/s/AKfycby5Di9UF9u2EQtIxliP7k0e0MI1tNB8zEwhzMx39lZzcKNElHUVO__6OAFaw00Wr8Lc/exec'],
    ['evrak', 'Evraklar', 'Şirket ve işe başlama evrakları', '/sirket-evraklari.html'],
    ['kariyer', 'Doğuş Kariyer', 'Eğitim ve gelişim', 'https://dogusremax.github.io/kariyer/'],
    ['ekran', 'Ekranlar', "Ofis TV'leri", '/ekranlar.html'],
    ['egitimyon', 'Eğitimler', 'Eğitim ata, kim izledi', '/cep/'],
    ['sunumyon', 'Sunum ve etki kayıtları', 'Kaç kayıt, bilgiler doğru mu', '/cep/'],
    ['kibrisyon', 'Kıbrıs sunumları', 'Hangi proje anlatıldı, bilgiler doğru mu', '/cep/'],
    ['yoklamasonuc', 'Kıbrıs yoklama sonucu', 'Danışmana göre liste', '/kibris-yoklama-sonuc.html'],
    ['sizden', 'Sizlerden Gelenler', 'Müşteri yorum postu', '/sizlerden-gelenler.html'],
    ['gazete', 'Fikirtepe Gazetesi', 'Gazete tasarımı', '/gazete.html'],
    ['video', 'Video Düzenle', 'Videoya yazı ekle', '/video-duzenle.html'],
    ['nstory', 'Nöbetçi Story', 'Günün nöbetçisi görseli', '/nobet-story.html'],
    ['pgorsel', 'Aylık Performans', 'Instagram görselleri', '/performans.html'],
    ['kartis', 'Kira Artış Oranı', 'TÜFE post ve story', '/kira-artis.html'],
    ['foto', 'Fotoğraf Düzenle', 'Emlak fotoğrafları', '/foto-duzenle.html']
  ]}
];
/* 1 Ocak 2027: aktivite girişi Cep'te; "Danışman Takip 2026" danışmanlardan kalkar, Yönetim'de 2026 arşivi olarak kalır (Umut 26.12 "ok") */
window.CEP_DT_ARSIV = Date.now() >= Date.parse('2026-12-31T21:00:00Z');
if (window.CEP_DT_ARSIV) {
  const grup = ad => window.CEP_UYG.find(g => g.grup === ad).l, skor = grup('Skor');
  const [dt] = skor.splice(skor.findIndex(u => u[0] === 'dt'), 1);
  dt[2] = '2026 arşivi: hafta, ay, klasman';
  grup('Yönetim').push(dt);
}
