// RE/MAX Europe Honors Program 2026 Bronz Ödül gönderisi (3:4), tüm danışmanlar + Makbule etiketli (Umut onayı 3 Ara 2026)
const fs = require('fs');
const TOKEN = process.env.IG_TOKEN, UID = process.env.IG_USER_ID;
if (!TOKEN || !UID) { console.log('IG_TOKEN / IG_USER_ID yok.'); process.exit(1); }
const G = 'https://graph.facebook.com/v23.0';
const URL_ = process.env.GORSEL_URL;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function post(p, body) {
  const r = await fetch(`${G}/${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, access_token: TOKEN }) });
  const j = await r.json(); if (j.error) throw new Error(JSON.stringify(j.error)); return j;
}
async function hazirBekle(id) {
  for (let i = 0; i < 36; i++) {
    const st = await (await fetch(`${G}/${id}?fields=status_code&access_token=${TOKEN}`)).json();
    if (st.status_code === 'FINISHED') return;
    if (st.status_code === 'ERROR') throw new Error('Container ERROR: ' + id);
    await wait(5000);
  }
  throw new Error('Container zaman aşımı');
}
const aciklama = fs.readFileSync('scripts/bronz-odul-caption.txt', 'utf8').trim();
// Güncel danışmanlar (Danışman Takip + data/danismanlar.json) + Umut + Makbule (makbuletokkus: EtiketTakip.js ETK_OFIS_EK)
const ADAYLAR = JSON.parse(fs.readFileSync('data/danismanlar.json', 'utf8')).filter(d => d.instagram).map(d => d.instagram.replace(/^@/, ''));
ADAYLAR.push('makbuletokkus');
const liste = [...new Set(ADAYLAR)];
const konum = (n, i) => ({ x: +(0.1 + 0.8 * i / Math.max(n - 1, 1)).toFixed(3), y: i % 2 ? 0.97 : 0.93 });
async function konteyner(adlar) {
  return post(`${UID}/media`, { image_url: URL_, caption: aciklama, user_tags: adlar.map((username, i) => ({ username, ...konum(adlar.length, i) })) });
}
(async () => {
  if (!(await fetch(URL_, { method: 'HEAD' })).ok) throw new Error('Görsel yayında değil: ' + URL_);
  console.log('Aday etiketler:', liste.join(', '));
  let gecerli = liste, atilan = [], c;
  try { c = await konteyner(liste); }
  catch (e) {
    console.log('! Toplu etiket olmadı:', e.message, '— tek tek denenecek');
    gecerli = [];
    for (const u of liste) { try { await konteyner([u]); gecerli.push(u); } catch (e2) { atilan.push(u); console.log('  ✗', u, e2.message.slice(0, 160)); } }
    c = await konteyner(gecerli);
  }
  await hazirBekle(c.id);
  const pub = await post(`${UID}/media_publish`, { creation_id: c.id });
  const j = await (await fetch(`${G}/${pub.id}?fields=permalink&access_token=${TOKEN}`)).json();
  console.log('✓ Yayınlandı:', pub.id, j.permalink);
  console.log('ETIKETLENEN:', gecerli.join(', '));
  console.log('ETIKETLENEMEYEN:', atilan.join(', ') || '-');
})().catch(e => { console.error('IG paylaşım hatası:', e.message); process.exit(1); });
