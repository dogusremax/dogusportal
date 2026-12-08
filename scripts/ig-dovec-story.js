// Döveç Aralık inşaat durumu story serisi — sırayla 01..06, Doğuş danışmanları etiketli. Tek seferlik (Umut onayı 8 Aralık).
const fs = require('fs');
const TOKEN = process.env.IG_TOKEN, UID = process.env.IG_USER_ID;
if (!TOKEN || !UID) { console.log('IG_TOKEN / IG_USER_ID yok'); process.exit(1); }
const G = 'https://graph.facebook.com/v23.0';
const DIR = 'dovec-aralik-story';
const BRANCH = process.env.BRANCH;
const wait = ms => new Promise(r => setTimeout(r, ms));
const ETIKET = ['gamze.remaxdogus','irem.remaxdogus','varol.ozlem','aysegulalpay','aysuncum70','evsenremax','oozazman','gizemmm.remaxdogus','ismetaydintr','umuttokkus'];
async function post(p, body) {
  const r = await fetch(`${G}/${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, access_token: TOKEN }) });
  const j = await r.json(); if (j.error) throw new Error(JSON.stringify(j.error)); return j;
}
async function kur(b) {
  const cont = await post(`${UID}/media`, b);
  for (let i = 0; i < 60; i++) {
    const st = await (await fetch(`${G}/${cont.id}?fields=status_code&access_token=${TOKEN}`)).json();
    if (st.status_code === 'FINISHED') return cont;
    if (st.status_code === 'ERROR') throw new Error('Container ERROR ' + JSON.stringify(st));
    await wait(10000);
  }
  throw new Error('Container zaman aşımı');
}
(async () => {
  for (let n = 1; n <= 6; n++) {
    const ad = String(n).padStart(2, '0');
    if (fs.existsSync(`${DIR}/${ad}.pub`)) { console.log(ad, 'zaten yayınlanmış, atlandı'); continue; }
    const url = `https://raw.githubusercontent.com/dogusremax/dogusportal/${BRANCH}/${DIR}/${ad}.mp4`;
    for (let i = 0; i < 30; i++) { const r = await fetch(url, { method: 'HEAD' }); if (r.ok) break; if (i === 29) throw new Error('URL yok: ' + url); await wait(5000); }
    const sade = { media_type: 'STORIES', video_url: url };
    let cont;
    try { cont = await kur({ ...sade, user_tags: ETIKET.map(username => ({ username })) }); console.log(ad, 'etiketli container hazır'); }
    catch (e) { console.log(ad, '! etiketli olmadı:', e.message.slice(0, 300)); throw e; }
    const pub = await post(`${UID}/media_publish`, { creation_id: cont.id });
    console.log('✓', ad, 'yayınlandı:', pub.id);
    fs.writeFileSync(`${DIR}/${ad}.pub`, pub.id);
    await wait(8000);
  }
})().catch(e => { console.error('HATA:', e.message); process.exit(1); });
