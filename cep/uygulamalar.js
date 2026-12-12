/* Doğuş Cep: uygulama listesi. yol = dogusportal sayfası (aynı site, cep içinde açılır), dis = Apps Script ya da başka alan adı. */
window.CEP_UYG = [
  { grup: 'İşlem', l: [
    ['odeme', 'Kapora İste', 'IBAN ve açıklamalı ödeme linki', '/odeme.html'],
    ['kira', 'Kira Masası', 'Form linki, evrak ve kontrat', '/kira-dosya.html'],
    ['kapanis', 'Kapanış Formu', 'Satış ve kiralama kapanışı', 'https://dogusremax.github.io/kapanis/'],
    ['satis', 'Satış Hazırlık Listesi', 'Tapudan önce', '/tapu-satis-listesi.html'],
    ['hizmet', 'Hizmet Bedeli Paylaşımı', 'KDV, vergi, stopaj', '/hizmet-bedeli.html'],
    ['hesap', 'Hesaplama Araçları', 'Kira artışı, harç, kredi', '/hesaplama.html'],
    ['matbu', 'Matbu Evraklar', 'Sözleşme, form, yer gösterme', 'https://dogusremax.github.io/matbuevraklar/']
  ]},
  { grup: 'Müşteri ve takvim', l: [
    ['musteri', 'Müşteri Takip', 'Müşteri ve talep yönetimi', 'https://script.google.com/macros/s/AKfycbxO_8XnwUg88hl54DVwovsWRQmPF7_4kLuNNCsUXCrgDAEjZigdC_26ITobSAaAU2lG/exec'],
    ['ajanda', 'Ajanda', 'Müşteri, portföy ve takvim', '/ajanda.html'],
    ['takvim', 'Ofis Takvimi', 'Nöbet, toplantı, oda', '/takvim.html?v=3'],
    ['bildirim', 'Bildirimler', 'Hatırlatmalar', '/bildirimlerim.html'],
    ['posta', 'Doğuş Posta', 'Kurumsal e-posta', '/posta.html']
  ]},
  { grup: 'Portföy ve pazarlama', l: [
    ['revy', 'Revy', 'FSBO ve bölge ilanları', '/revy.html'],
    ['ilanlink', 'İlan Linki', 'İlanı kendi adınla gönder', '/ilan-olustur.html'],
    ['karusel', 'İlan Karuseli', 'Instagram ve Facebook', '/karusel.html'],
    ['kart', 'Kartım ve Sitem', 'Dijital kart, QR, web sitem', '/dijitalkart.html'],
    ['yorum', 'Google Yorumları', 'Canlı liste', '/yorumlar.html']
  ]},
  { grup: 'Kıbrıs', l: [
    ['kibris', 'Kıbrıs Katalog', 'Projeler, ödeme planları, masraf', 'https://script.google.com/macros/s/AKfycbwnyN9V87vndjSd2KIohl2XO6h_gn72W8fGSvjHoaCjDETSbrAmOJQH3Dgx0OLrc8dO/exec'],
    ['kibrislink', 'Kıbrıs ön kayıt linkim', 'Size özel kayıt linki', '/kibris-bulusma.html#linkim'],
    ['kibrispanel', 'Kıbrıs Lansmanı paneli', 'Davetliler ve teyitler', '/kibris-bulusma.html#panel'],
    ['yoklama', 'Misafir yoklaması', 'Gelenler ve oyuna katılanlar', '/kibris-yoklama.html']
  ]},
  { grup: 'Skor ve destek', l: [
    ['dtskor', 'Danışman Takip Skorbordu', 'Hafta, ay, çeyrek', '/danisman-skorbord.html'],
    ['skor', 'Canlı Skorbord 2026', 'Ciro, kapanış, ortak işlem', '/canli-skorbord.html'],
    ['rehber', 'Rehber ve Destek', 'Sorun, istek, fikir', '/danisman-rehberi.html']
  ]},
  { grup: 'Yönetim', yon: 1, l: [
    ['talepmasa', 'Talep Masası', '0216 WhatsApp, talep yönlendirme', '/gelen-kutusu.html'],
    ['fsbo', 'FSBO', 'Sahibinden ilanlar, WhatsApp takibi', '/fsbo.html'],
    ['duyuru', 'Duyuru Gönder', 'Bildirim ya da 0216 WhatsApp', '/bildirim-gonder.html'],
    ['koc', 'Performans ve Koç', 'Performans raporu, yapay zekâ koçu', '/toplanti-rapor.html'],
    ['finans', 'Finans Paneli', 'Borçlar, ödemeler, giderler', 'https://script.google.com/macros/s/AKfycby5Di9UF9u2EQtIxliP7k0e0MI1tNB8zEwhzMx39lZzcKNElHUVO__6OAFaw00Wr8Lc/exec'],
    ['evrak', 'Evraklar', 'Şirket ve işe başlama evrakları', '/sirket-evraklari.html'],
    ['kariyer', 'Doğuş Kariyer', 'Eğitim ve gelişim', 'https://dogusremax.github.io/kariyer/'],
    ['ekran', 'Ekranlar', "Ofis TV'leri", '/ekranlar.html'],
    ['yoklamasonuc', 'Kıbrıs yoklama sonucu', 'Danışmana göre liste', '/kibris-yoklama-sonuc.html'],
    ['sizden', 'Sizlerden Gelenler', 'Müşteri yorum postu', '/sizlerden-gelenler.html'],
    ['gazete', 'Fikirtepe Gazetesi', 'Gazete tasarımı', '/gazete.html'],
    ['video', 'Video Düzenle', 'Videoya yazı ekle', '/video-duzenle.html'],
    ['foto', 'Fotoğraf Düzenle', 'Emlak fotoğrafları', '/foto-duzenle.html']
  ]}
];
