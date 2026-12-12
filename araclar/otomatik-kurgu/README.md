# Otomatik kurgu

Ham dikey konuşma videosunu (iPhone .MOV/.MP4) tek komutla Reels/TikTok tarzı hazır videoya çevirir.

**Ne yapar**
- Sessizlikleri, nefesleri ve boşlukları keser (Silero VAD), kesmeleri dönüşümlü zoom ile gizler (jump-cut + punch-in)
- Türkçe konuşmayı yazıya çevirir (Whisper large-v3-turbo, sherpa-onnx, tamamen yerel)
- Kelime kelime animasyonlu altyazı: Montserrat Black, büyük harf, konuşulan kelime renkli ve "pop" büyümeli, yüzün altında, Instagram arayüzünden uzak
- Vurgu kelimeleri farklı renkte + "pop" ses efekti, başlık (hook) kutusu + whoosh, kapanış yazısı
- Kesmelerde hafif swipe, telifsiz otomatik üretilmiş arka plan müziği (konuşurken kısılır)
- Ses temizliği (gürültü azaltma, kompresör) ve -14 LUFS ses seviyesi, hafif renk/keskinlik düzeltmesi
- iPhone HDR (HLG) videolarını SDR'a doğru renklerle çevirir

**Kullanım**
```bash
./kurulum.sh
python3 kurgu.py analiz ham.mov -d is          # yazı, kesimler, yüz → is/plan.json
# is/plan.json'u düzenle (yanlış kelimeler, "sil": true, "vurgu": "sari", baslik, kapanis, ayar.muzik)
python3 kurgu.py render is -o hazir.mp4
python3 kurgu.py otomatik ham.mov -o hazir.mp4  # düzenlemeden tek seferde
```
Ses efektleri `assets/video-edit/sfx/` klasöründen gelir (`KURGU_SFX` ile değiştirilebilir).

**plan.json alanları**
- `baslik` / `kapanis`: ilk 3 sn ve son 2.4 sn'de beyaz kutu yazısı
- `parcalar[].sil`: kötü çekimi tamamen atar; `kes: [[bas, son], ...]` kaynak saniyesiyle ek kesim
- `parcalar[].kelimeler[].k` metni, `vurgu`: sari | yesil | kirmizi | mavi | turuncu | pembe
- `ek_sfx: [{"t": 4.2, "ses": "kasa"}]` kurgu saniyesiyle ek efekt
- `ayar`: `muzik` (lofi | enerjik | sakin | dosya | null), `muzik_seviye`, `sfx_seviye`, `aktif_renk`, `kelime_sayisi`, `yazi_boyu`, `zoom` (ör. [1.0, 1.2]; boşsa yüz boyuna göre), `renk`
