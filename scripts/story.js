// Her sabah: bugünün nöbetçi story'sini 1080x1920 PNG üretir → nobet-story/YYYY-MM-DD.png
// Nöbetçi yoksa ya da ofis nöbeti günüyse hiçbir şey üretmez (exit 0). Instagram yayını Meta token'ı eklenince buraya bağlanacak.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  // GitHub cron saatlerce gecikip gece 00:00-08:00 TR arasında çalışabiliyor (12 Ara 2026: 01:22'de ertesi günün story'si atıldı).
  // Zamanlanmış (cron) tetik 08:30'dan önce hiçbir şey yapmaz; 08:00 Apps Script tetiği (workflow_dispatch) ve elle çalıştırma etkilenmez.
  if (process.env.GITHUB_EVENT_NAME === 'schedule') {
    const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Istanbul', hour12: false }).split(':').map(Number);
    if (h * 60 + m < 8 * 60 + 30) { try { fs.unlinkSync('nobet-story/.media'); } catch (e) {} console.log('Cron erken/gecikmeli çalıştı (TR ' + h + ':' + m + '), 08:30 öncesi story atılmaz.'); return; }
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1080 / 405 });
  await page.addInitScript(() => sessionStorage.setItem('perfAuth', 'ok'));
  // Nöbet takvimi (Apps Script) ara sıra hata/zaman aşımı veriyor; tek denemede pes etmeyip birkaç kez yeniden dene
  for (let deneme = 1; ; deneme++) {
    try {
      await page.goto('https://dogusportal.com/nobet-story.html?cb=' + Date.now(), { waitUntil: 'networkidle' });
      await page.waitForSelector('body[data-ready]', { timeout: 60000 });
      break;
    } catch (e) {
      const durum = await page.textContent('#status').catch(() => '');
      console.log(`Deneme ${deneme} başarısız (${durum || e.message.split('\n')[0]})`);
      if (deneme >= 5) throw e;
      await page.waitForTimeout(20000 * deneme);
    }
  }
  await page.waitForTimeout(1200);
  // Önceki günün .media dosyası kalırsa yanlışlıkla paylaşılmasın
  const atla = msg => { try { fs.unlinkSync('nobet-story/.media'); } catch (e) {} console.log(msg); };
  if (await page.getAttribute('body', 'data-empty')) { atla('Bugün nöbetçi yok, story üretilmedi.'); await browser.close(); return; }
  // Ofis nöbeti günleri iptal: story üretilmez, Instagram'a hiçbir şey paylaşılmaz
  const kim = await page.evaluate(() => (window.CUR && CUR.name) || '');
  if (/^ofis/i.test(kim.trim())) { atla('Bugün ofis nöbeti, story üretilmedi ve paylaşılmayacak.'); await browser.close(); return; }
  const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
  fs.mkdirSync('nobet-story', { recursive: true });
  const vid = await page.evaluate(() => (window.CUR && CUR.video) || null);
  let mediaPath, isVideo;
  if (vid) { mediaPath = path.join('nobet-story', date + '.mp4'); fs.copyFileSync(path.join(...vid.split('/')), mediaPath); isVideo = true; console.log('✓ video story', date); }
  else { mediaPath = path.join('nobet-story', date + '.png'); await page.locator('#story').screenshot({ path: mediaPath }); isVideo = false; }
  fs.writeFileSync('nobet-story/.media', JSON.stringify({ date, isVideo, kim: kim.trim(), url: 'https://dogusportal.com/' + mediaPath.replace(/\\/g, '/') }));
  fs.writeFileSync('nobet-story/.son', date);
  console.log('✓ story', date);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
