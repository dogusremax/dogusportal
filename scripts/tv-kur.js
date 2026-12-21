// Ofis TV piyasa şeridi için TCMB resmi kurları (döviz satış): USD, EUR, GBP.
// assets/tv-kur.json yazar: son yayın günü, kurlar ve bir önceki yayın gününe göre değişim (%).
// GitHub Actions'ta TCMB'nin 15:30 (TSİ) yayınından sonra çalışır (tv-kur.yml). Umut 21.12: "güvenilir ve doğru bir yer olsun".
const fs = require('fs');
const OUT = 'assets/tv-kur.json', KODLAR = ['USD', 'EUR', 'GBP'];
const p2 = n => String(n).padStart(2, '0');
async function gun(d) {
  const url = `https://www.tcmb.gov.tr/kurlar/${d.getFullYear()}${p2(d.getMonth() + 1)}/${p2(d.getDate())}${p2(d.getMonth() + 1)}${d.getFullYear()}.xml`;
  for (let k = 0; k < 3; k++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) });
      if (r.status === 404) return null;                 // hafta sonu / tatil
      if (!r.ok) throw new Error(r.status);
      const x = await r.text(), o = {};
      for (const c of KODLAR) { const m = new RegExp(`Kod="${c}"[\\s\\S]*?<ForexSelling>([\\d.]+)<`).exec(x); if (m) o[c] = +m[1]; }
      return KODLAR.every(c => o[c] > 0) ? o : null;
    } catch (e) { if (k === 2) throw e; }
  }
}
(async () => {
  const bul = [];
  for (let d = new Date(); bul.length < 2 && bul.length + 15 > 0; d.setDate(d.getDate() - 1)) {
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const o = await gun(new Date(d));
    if (o) bul.push([`${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, o]);
    if (Date.now() - d > 20 * 864e5) break;
  }
  if (!bul.length) throw new Error('TCMB kuru bulunamadı');
  const [[tarih, son], onceki] = bul, out = { tarih, kaynak: 'TCMB döviz satış' };
  for (const c of KODLAR) out[c] = { kur: son[c], degisim: onceki ? +((son[c] / onceki[1][c] - 1) * 100).toFixed(2) : 0 };
  fs.writeFileSync(OUT, JSON.stringify(out));
  console.log(JSON.stringify(out));
})().catch(e => { console.error(e); process.exit(1); });
