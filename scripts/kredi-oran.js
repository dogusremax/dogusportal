/* Konut kredisi güncel aylık faiz oranları (Cep Alıcı hesaplayıcı, Umut 13.12 "hazır gelmeli, canlı olsun").
   Kaynak: hesapkurdu.com/konut-kredisi (1.000.000 TL, 120 ay tablosu, tablo satırı: logo <img title="Banka"> + "% 2,89" hücresi).
   Okunamazsa ya da 4'ten az banka çıkarsa dosyaya DOKUNMAZ (eski oranlar kalır). Çıktı: data/kredi-oran.json */
const fs = require('fs');
(async () => {
  const r = await fetch('https://www.hesapkurdu.com/konut-kredisi', { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; dogus-cep/1.0)', 'Accept-Language': 'tr-TR' } });
  if (!r.ok) { console.log('HTTP', r.status); return; }
  const ham = await r.text();
  // Tablo satırları: <tr> içinde banka logosu <img title="Banka"> ve "% <!-- -->2,89" hücresi
  const bul = {};
  for (const tr of ham.split('<tr').slice(1)) {
    const ad = /<img[^>]*\btitle="([^"]{2,40})"/.exec(tr), m = /%\s*(?:<!--\s*-->)?\s*(\d),(\d{2})\s*</.exec(tr);
    if (!ad || !m) continue;
    const f = Number(m[1] + '.' + m[2]), k = ad[1].replace(/&amp;/g, '&').trim();
    if (f >= 0.5 && f <= 8 && !(k in bul)) bul[k] = f;
  }
  const liste = Object.entries(bul).map(([ad, faiz]) => ({ ad, faiz })).sort((a, b) => a.faiz - b.faiz);
  console.log(JSON.stringify(liste));
  if (liste.length < 4) { console.log('Yeterli oran okunamadı, dosya değişmedi.'); return; }
  const tr = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  fs.writeFileSync('data/kredi-oran.json', JSON.stringify({ guncel: tr, kaynak: 'hesapkurdu.com', vade: 120, tutar: 1000000, bankalar: liste }, null, 1) + '\n');
})().catch(e => console.log('Hata:', e.message));
