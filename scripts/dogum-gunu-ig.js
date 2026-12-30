// Doğum günü gönderisi (4:5) + story, @remaxdogus (elle, Umut onayı 30 Ara 2026).
// Aynı açıklamalı gönderi zaten varsa ikinci kez atılmaz.
const fs = require('fs');
const TOKEN = process.env.IG_TOKEN, UID = process.env.IG_USER_ID, KOK = process.env.KOK, DIR = 'paylasim/dogum-gunu-makbule';
if (!TOKEN || !UID || !KOK) { console.error('IG_TOKEN / IG_USER_ID / KOK eksik.'); process.exit(1); }
const G = 'https://graph.facebook.com/v23.0';
const wait = ms => new Promise(r => setTimeout(r, ms));
async function al(p) { const j = await (await fetch(`${G}/${p}${p.includes('?') ? '&' : '?'}access_token=${TOKEN}`)).json(); if (j.error) throw new Error(JSON.stringify(j.error)); return j; }
async function post(p, body) {
  const r = await fetch(`${G}/${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, access_token: TOKEN }) });
  const j = await r.json(); if (j.error) throw new Error(JSON.stringify(j.error)); return j;
}
async function yayinla(govde) {
  const c = await post(`${UID}/media`, govde);
  for (let i = 0; ; i++) {
    const s = (await al(`${c.id}?fields=status_code`)).status_code;
    if (s === 'FINISHED') break;
    if (s === 'ERROR' || i > 35) throw new Error('Container ' + s);
    await wait(5000);
  }
  const pub = await post(`${UID}/media_publish`, { creation_id: c.id });
  return al(`${pub.id}?fields=id,permalink,media_product_type,timestamp`);
}
(async () => {
  const ad = (await al(`${UID}?fields=username`)).username;
  if (ad !== 'remaxdogus') throw new Error('Beklenmeyen hesap: ' + ad);
  const aciklama = fs.readFileSync(DIR + '/aciklama.txt', 'utf8').trim();
  for (const f of ['gonderi.jpg', 'story.jpg']) if (!(await fetch(KOK + f, { method: 'HEAD' })).ok) throw new Error('Görsel yok: ' + f);
  const son = (await al(`${UID}/media?fields=caption,permalink&limit=10`)).data.find(m => (m.caption || '').trim() === aciklama);
  if (son) console.log('Gönderi zaten var:', son.permalink);
  else console.log('✓ Gönderi:', JSON.stringify(await yayinla({ image_url: KOK + 'gonderi.jpg', caption: aciklama })));
  console.log('✓ Story:', JSON.stringify(await yayinla({ media_type: 'STORIES', image_url: KOK + 'story.jpg' })));
})().catch(e => { console.error('IG paylaşım hatası:', e.message); process.exit(1); });
