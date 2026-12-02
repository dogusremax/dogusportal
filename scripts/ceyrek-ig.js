// Çeyrek şampiyonlarını @remaxdogus'ta yayınlar: önce gönderi carousel'i, sonra story'ler sırayla.
// Her adımdan sonra performans/ceyrek/.pub güncellenir; yeniden çalışırsa kaldığı yerden devam eder, mükerrer atmaz.
// DRY_RUN=1 ise hiçbir şey yayınlamaz, sadece ne yapacağını yazar.
// Aylık/haftalık paylaşım da bunu kullanır: PAYLASIM_DIR=performans/oto/ay (ya da /hafta).
const fs = require('fs');
const TOKEN = process.env.IG_TOKEN, UID = process.env.IG_USER_ID, DRY = process.env.DRY_RUN === '1';
const DIR = process.env.PAYLASIM_DIR || 'performans/ceyrek';
const G = 'https://graph.facebook.com/v23.0', PUB = DIR + '/.pub';
let media; try { media = JSON.parse(fs.readFileSync(DIR + '/.media', 'utf8')); } catch (e) { console.log('.media yok, paylaşım atlandı.'); process.exit(0); }
let pub = { q: media.q, carousel: null, story: 0, tamam: false };
try { const p = JSON.parse(fs.readFileSync(PUB, 'utf8')); if (p.q === media.q) pub = p; } catch (e) {}
if (pub.tamam) { console.log('Zaten yayınlanmış, atlandı:', media.q); process.exit(0); }
if (DRY) { console.log('DRY_RUN — yayınlanmayacak.', JSON.stringify({ ...media, caption: media.caption.slice(0, 80) + '…' }, null, 1)); process.exit(0); }
if (!TOKEN || !UID) { console.error('IG_TOKEN / IG_USER_ID yok.'); process.exit(1); }
const kaydet = () => fs.writeFileSync(PUB, JSON.stringify(pub));
const wait = ms => new Promise(r => setTimeout(r, ms));
async function post(p, body) {
  const r = await fetch(`${G}/${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, access_token: TOKEN }) });
  const j = await r.json(); if (j.error) throw new Error(JSON.stringify(j.error)); return j;
}
async function hazir(id) {
  for (let i = 0; i < 60; i++) {
    const st = await (await fetch(`${G}/${id}?fields=status_code&access_token=${TOKEN}`)).json();
    if (st.status_code === 'FINISHED') return;
    if (st.status_code === 'ERROR') throw new Error('Container ERROR ' + id);
    await wait(5000);
  }
  throw new Error('Container zaman aşımı ' + id);
}
async function yayinda(url) {
  // video Pages'ten gelir, yayına çıkması birkaç dakika sürebilir
  for (let i = 0; i < 60; i++) { if ((await fetch(url, { method: 'HEAD' })).ok) return; await wait(10000); }
  throw new Error('Görsel yayında değil: ' + url);
}
// Video öğe Instagram'da işlenemezse yarım paylaşım bırakmadan aynı slaytın JPEG'ine döner (ceyrek.js ikisini de üretir).
const gorselUrl = u => RAW + u.replace(/^https?:\/\/[^/]+\//, '').replace(/\.mp4$/i, '.jpg');
const RAW = 'https://raw.githubusercontent.com/dogusremax/dogusportal/main/';
async function videoYaDaGorsel(u, videoGovde, gorselGovde, hazirBekle) {
  if (!/\.mp4$/i.test(u)) { const id = (await post(`${UID}/media`, gorselGovde(u))).id; if (hazirBekle) await hazir(id); return id; }
  try { const id = (await post(`${UID}/media`, videoGovde(u))).id; await hazir(id); return id; }
  catch (e) {
    console.log('! video olmadı, görsel kullanılıyor:', u, '—', e.message);
    const id = (await post(`${UID}/media`, gorselGovde(gorselUrl(u)))).id; if (hazirBekle) await hazir(id); return id;
  }
}
(async () => {
  for (const u of [...media.gonderi, ...media.story]) await yayinda(u);
  if (!pub.carousel && media.gonderi.length) {
    const children = [];
    for (let gi = 0; gi < media.gonderi.length; gi++) {   // kupalı slaytlar dönen kupalı videodur (.mp4); video olmazsa aynı slaytın görseli
      const u = media.gonderi[gi];
      const et = ((media.etiket || [])[gi] || []).slice(0, 4).map((username, k) => ({ username, x: 0.25 + 0.5 * (k % 2), y: 0.45 + 0.1 * Math.floor(k / 2) }));
      const yap = ek => videoYaDaGorsel(u, url => ({ media_type: 'VIDEO', video_url: url, is_carousel_item: true }), url => ({ image_url: url, is_carousel_item: true, ...ek }), false);
      let id = null;
      if (et.length) { try { id = await yap({ user_tags: et }); } catch (e) { console.log('! görsel etiketi olmadı, etiketsiz deneniyor:', e.message); } }
      children.push(id || await yap({}));
    }
    const cont = await post(`${UID}/media`, { media_type: 'CAROUSEL', children: children.join(','), caption: media.caption });
    await hazir(cont.id);
    pub.carousel = (await post(`${UID}/media_publish`, { creation_id: cont.id })).id; kaydet();
    console.log('✓ carousel yayınlandı:', pub.carousel);
  }
  for (let i = pub.story; i < media.story.length; i++) {
    // Haftalık story'de karede adı geçen danışmanlar etiketlenir (donem.js → media.etiket); etiketle olmazsa etiketsiz paylaşılır
    const et = ((media.etiket || [])[i] || []).map(username => ({ username }));
    const yap = ek => videoYaDaGorsel(media.story[i], url => ({ media_type: 'STORIES', video_url: url, ...ek }), url => ({ media_type: 'STORIES', image_url: url, ...ek }), true);
    let id = null;
    if (et.length) { try { id = await yap({ user_tags: et }); } catch (e) { console.log('! etiketle olmadı, etiketsiz deneniyor:', e.message); } }
    if (!id) id = await yap({});
    // FINISHED dese de Instagram bazen "Media ID is not available" (2207027) der: kısa aralarla yeniden dene
    for (let k = 0; ; k++) {
      try { await post(`${UID}/media_publish`, { creation_id: id }); break; }
      catch (e) { if (k >= 8 || !/2207027|not ready|not available/i.test(e.message)) throw e; console.log('… medya hazır değil, bekleniyor'); await wait(10000); }
    }
    pub.story = i + 1; kaydet();
    console.log('✓ story', i + 1, '/', media.story.length);
  }
  pub.tamam = true; kaydet();
  console.log('✓ Çeyrek şampiyonları yayınlandı:', media.q);
})().catch(e => { console.error('IG paylaşım hatası:', e.message); process.exit(1); });
