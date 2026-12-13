/* Konut kredisi güncel aylık faiz oranları (Cep Alıcı hesaplayıcı, Umut 13.12 "hazır gelmeli, canlı olsun").
   Kaynak: hesapkurdu.com/konut-kredisi (1.000.000 TL, 120 ay tablosu, banka başına oran düz metin "% 2,89").
   Okunamazsa ya da 4'ten az banka çıkarsa dosyaya DOKUNMAZ (eski oranlar kalır). Çıktı: data/kredi-oran.json */
const fs = require('fs');
const BANKA = ['Ziraat Katılım', 'Ziraat Bankası', 'Halkbank', 'Vakıfbank', 'VakıfBank', 'Vakıf Katılım', 'QNB', 'Kuveyt Türk', 'Garanti BBVA',
  'Akbank', 'İş Bankası', 'Yapı Kredi', 'TEB', 'Emlak Katılım', 'ING', 'Şekerbank', 'ICBC Turkey', 'Denizbank', 'DenizBank', 'Türkiye Finans', 'Albaraka', 'Dünya Katılım', 'Odeabank', 'Fibabanka', 'Anadolubank', 'Alternatifbank'];
(async () => {
  const r = await fetch('https://www.hesapkurdu.com/konut-kredisi', { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; dogus-cep/1.0)', 'Accept-Language': 'tr-TR' } });
  if (!r.ok) { console.log('HTTP', r.status); return; }
  const ham = await r.text();
  if (process.env.HATA_AYIKLA) { const t = ham.indexOf('Toplam Ödeme'); const k = ham.indexOf('2,99', t); console.log('-- HAM', JSON.stringify(ham.slice(k - 2500, k + 200))); }
  const metin = ham.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, ' ');
  if (process.env.HATA_AYIKLA) { for (const ad of ['Halkbank', 'QNB', 'Garanti']) { const i = metin.indexOf(ad); console.log('--', ad, i, JSON.stringify(metin.slice(Math.max(0, i - 150), i + 250))); } const j = metin.indexOf('% 2,99'); console.log('-- 2,99', JSON.stringify(metin.slice(Math.max(0, j - 300), j + 100))); }
  const bul = {};
  for (const ad of BANKA) {
    let i = -1;
    while ((i = metin.indexOf(ad, i + 1)) >= 0) {
      const m = /%\s*(\d),(\d{2})/.exec(metin.slice(i, i + 220));
      if (m) { const f = Number(m[1] + '.' + m[2]); if (f >= 0.5 && f <= 8) { const k = ad.replace('VakıfBank', 'Vakıfbank').replace('DenizBank', 'Denizbank'); if (!bul[k] || f < bul[k]) bul[k] = f; } break; }
    }
  }
  const liste = Object.entries(bul).map(([ad, faiz]) => ({ ad, faiz })).sort((a, b) => a.faiz - b.faiz);
  console.log(JSON.stringify(liste));
  if (liste.length < 4) { console.log('Yeterli oran okunamadı, dosya değişmedi.'); return; }
  const tr = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  fs.writeFileSync('data/kredi-oran.json', JSON.stringify({ guncel: tr, kaynak: 'hesapkurdu.com', vade: 120, tutar: 1000000, bankalar: liste }, null, 1) + '\n');
})().catch(e => console.log('Hata:', e.message));
