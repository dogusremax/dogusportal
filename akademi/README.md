# Doğuş Akademi (RE/MAX Doğuş danışman eğitim platformu)

Adres (yayına alındığında): `https://dogusportal.com/akademi/` · Mobil öncelikli, giriş zorunlu.

## Mimari
- **Arayüz:** `dogusportal/akademi/` altında derleme gerektirmeyen statik uygulama (HTML + ES modülleri). GitHub Pages ile dogusportal.com'dan yayınlanır; mevcut portal dosyalarına dokunmaz. `supabase.js` yerel kopyadır (CDN yok).
- **Veritabanı, giriş, depolama:** Ayrı bir Supabase projesi **remax-dogus-akademi** (`wsvhoncnperbfysderxp`, eu-central-1). Mevcut CRM projesiyle ve Apps Script/PIN yapısıyla hiçbir bağı yoktur.
- **Giriş:** Kullanıcı adı + şifre (Supabase Auth; iç e-posta `kullaniciadi@akademi.dogusportal.com`, kimseye e-posta gitmez). Şifreler yalnızca hash olarak saklanır. İlk girişte geçici şifre değiştirilmek zorundadır.
- **Yetki:** Tüm kurallar veritabanında (RLS). Danışman yalnızca kendi ilerlemesini görür; doğru cevaplar danışmana hiç gönderilmez; ilerleme/sınav kayıtlarına yalnızca sunucu fonksiyonları yazar (modül tamamlama kuralları sunucuda denetlenir). Yönetici raporları yalnızca yöneticiye açıktır.
- **Hesap işlemleri:** Edge Function `hesap-yonet` (oluştur, şifre sıfırla, aktif/pasif, sil). Yalnızca yönetici jetonuyla çalışır.
- **Modüler yapı:** `akademiler` → `moduller` → (`icerik` blokları, `kontrol` listesi, `sorular`). Yeni akademi/modül/ders/video/görsel/sınav/kontrol listesi eklemek kod gerektirmez: **Yönetim → Akademiler**.

## Dosyalar
| Dosya | Görev |
|---|---|
| `index.html`, `style.css`, `config.js` | Sayfa, tasarım, herkese açık bağlantı bilgisi (publishable anahtar; gizli değil) |
| `core.js`, `app.js` | Oturum, yönlendirme, giriş |
| `ogrenci.js` | Danışman paneli, ders, kontrol listesi, sınav, başarı belgesi |
| `yonetim.js` | Yönetici paneli: raporlar, danışmanlar, akademi/modül/soru editörü, ayarlar |
| `gorsel/` | Şematik çizimler (gerçek fotoğraf değildir) |
| `seed/` | İlk içerik (17 modül, 66 soru, 6 taslak akademi) ve yükleme betiği |
| `supabase/schema.sql`, `supabase/functions/hesap-yonet/` | Veritabanı şeması ve hesap fonksiyonu |

## Kurulum (sıfırdan)
1. Supabase'de yeni proje aç → `supabase/schema.sql` dosyasını SQL editöründe çalıştır.
2. `hesap-yonet` fonksiyonunu dağıt (`verify_jwt` açık). Servis anahtarı ortamda hazırdır, ayrıca ayar gerekmez.
3. `akademi/config.js` içine proje adresini ve publishable anahtarı yaz.
4. İlk yönetici: Supabase Auth'ta bir kullanıcı oluştur (`umut@akademi.dogusportal.com`) ve `profiles` tablosuna `rol='admin'` ile ekle.
5. İçerik: `AKADEMI_URL=… AKADEMI_ANON=… AKADEMI_USER=umut AKADEMI_PASS=… node akademi/seed/yukle.mjs` (tekrar çalıştırmak içeriği günceller, ilerlemeye dokunmaz).
6. Dağıtım: dogusportal `main` dalına birleşince GitHub Pages yayınlar. Ortam değişkeni gerekmez.

## Günlük kullanım (yönetici)
- **Danışman ekle:** Yönetim → Danışmanlar. Sistem 10 karakterlik geçici şifre üretir ve yalnızca o anda gösterir; ofis hattından iletin. Şifre unutulursa "Şifreyi sıfırla".
- **Yeni akademi:** Yönetim → Akademiler → ad/slogan → taslak olarak açılır → modül ekle → "Yayına al".
- **Modül düzenleme:** başlık, hedef, ana mesaj, süre, kart görseli; içerik blokları (paragraf, başlık, liste, vurgu, görsel, video, doğru/yanlış, kartlar, tablo, kopyalanabilir metin, bağlantı, ofis adresi); yapılacaklar/kaçınılacaklar; kontrol listesi; sorular (açıklamalı). Görsel/video yükleme dosya seçerek yapılır (50 MB'a kadar) ya da adres yapıştırılır.
- **Ofis adresi:** Yönetim → Ayarlar (tüm danışmanlara anında yansır).
- **Geçme puanı** %70'tir (veritabanı fonksiyonunda sabit).

## Bilinen sınırlar / notlar
- Eğitim görselleri şematik çizimdir; gerçek fotoğraf örnekleri modül editöründen eklenebilir.
- Supabase Auth'taki "sızdırılmış şifre denetimi" ayarı panelden elle açılmalıdır (ücretsiz planda kullanılamayabilir).
- Ücretsiz Supabase planı, 1 hafta işlem olmazsa projeyi duraklatabilir; danışmanlar kullanmaya başlayınca sorun olmaz, gerekirse Pro plana geçilir.
