// Ofis TV'leri sabah düzeni (elle hiçbir şey yapmadan):
//   Toplantı Odası + Nöbet Odası → YouTube'da 4K şömine
//   Ana salon 65" (Ofis Giriş)    → Skorbord, tam ekran
// Ekranlar uygulamasının (ekranlar.html) kullandığı sunucuyu çağırır. TV kapalıysa açar.
// Sabah birkaç kez çalışır (GitHub zamanlaması gecikebilir / atlayabilir); bir TV o gün zaten
// ayarlandıysa (sunucu kaydında görünüyorsa) ona tekrar dokunmaz.
// Gerekli: EKRAN_PIN (broker PIN'i, GitHub Secrets). İsteğe bağlı: SOMINE_VIDEO, ZORLA=1.

const API = "https://script.google.com/macros/s/AKfycbzWtvlQxgUzeFeVWc2EeKqEqaySI7ynUluRkQHqgF6WfHbUKpyD93KMwOKxisocHPm6/exec";
const PIN = process.env.EKRAN_PIN || "";
const VIDEO = process.env.SOMINE_VIDEO || "https://www.youtube.com/watch?v=v2Z0Lb7UGD4"; // Cozy Fireplace 4K (12 saat)
const BASLIK = "Şömine 4K";
const ZORLA = process.env.ZORLA === "1";
const SOMINE = ["toplantı", "nöbet"];   // TV adında geçen kelime
const SKORBORD = ["65", "giriş"];

const bekle = ms => new Promise(r => setTimeout(r, ms));
const kucuk = s => String(s || "").toLocaleLowerCase("tr");
const bugun = new Date().toISOString().slice(0, 10);   // iş 06–08 UTC arası çalışır, tarih İstanbul ile aynı

async function api(govde) {
  const r = await fetch(API, { method: "POST", body: JSON.stringify(Object.assign({ pin: PIN }, govde)), redirect: "follow" });
  const d = await r.json();
  if (d.yetki === false) throw new Error("PIN kabul edilmedi (EKRAN_PIN)");
  if (!d.ok) throw new Error(d.hata || "Bilinmeyen hata");
  return d;
}

// Bugün bu TV için kayıtta şu ifade var mı?
const bugunYapildi = (log, tv, ifade) =>
  (log || []).some(l => String(l.t).slice(0, 10) === bugun && String(l.ne).includes(tv.ad) && String(l.ne).includes(ifade));

async function ytHazirBekle(tv) {
  for (let i = 0; i < 60; i++) {            // en fazla ~2 dk: TV açılıp YouTube hazır olsun
    const d = await api({ islem: "ytHazir", tv: tv.id });
    if (d.durum === "hazir") return;
    if (i % 5 === 0) console.log(`  ${tv.ad}: ${d.durum === "tvAciliyor" ? "TV açılıyor" : "YouTube açılıyor"}…`);
    await bekle(2000);
  }
  throw new Error("TV'deki YouTube 2 dk içinde hazır olmadı");
}

async function somineAc(tv) {
  await ytHazirBekle(tv);
  await api({ islem: "ytGonder", tv: tv.id, baglanti: VIDEO, baslik: BASLIK });
}

async function tvAcikBekle(tv) {
  for (let i = 0; i < 20; i++) {
    const d = await api({ islem: "durum" });
    const t = d.tvler.find(x => x.id === tv.id);
    if (t && t.acik) return;
    if (i % 4 === 0) { console.log(`  ${tv.ad}: açılıyor…`); await api({ islem: "komut", tv: tv.id, ne: "ac" }); }
    await bekle(5000);
  }
  throw new Error("TV açılmadı (fişi takılı ve ağa bağlı mı?)");
}

async function skorbordAc(tv) {
  await tvAcikBekle(tv);
  await bekle(10000);                        // TV açıldıktan sonra kendine gelsin
  await api({ islem: "komut", tv: tv.id, ne: "skorbord" });
  await bekle(25000);                        // tarayıcı skorbordu yüklesin
  await api({ islem: "komut", tv: tv.id, ne: "tamEkran" });
}

async function dene(tv, ad, is) {
  for (let deneme = 1; deneme <= 3; deneme++) {
    try {
      console.log(`${tv.ad}: ${ad} (deneme ${deneme})`);
      await is(tv);
      console.log(`${tv.ad}: ${ad} ✓`);
      return true;
    } catch (e) {
      console.error(`${tv.ad}: ${e.message}`);
      if (deneme < 3) await bekle(15000);
    }
  }
  return false;
}

(async () => {
  if (!PIN) { console.error("EKRAN_PIN tanımlı değil"); process.exit(1); }
  const durum = await api({ islem: "durum" });
  const tvler = durum.tvler || [];
  const bul = kelimeler => tvler.filter(t => kelimeler.some(k => kucuk(t.ad).includes(k)));
  const somineTv = bul(SOMINE), skorTv = bul(SKORBORD).filter(t => !somineTv.includes(t));
  if (!somineTv.length && !skorTv.length) { console.error("Hedef TV bulunamadı. Mevcut: " + tvler.map(t => t.ad).join(", ")); process.exit(1); }

  let hata = 0;
  for (const tv of somineTv) {
    if (!ZORLA && bugunYapildi(durum.log, tv, BASLIK)) { console.log(`${tv.ad}: bugün şömine zaten açıldı, atlanıyor`); continue; }
    if (!(await dene(tv, "şömine", somineAc))) hata++;
  }
  for (const tv of skorTv) {
    if (!ZORLA && bugunYapildi(durum.log, tv, "tam ekran")) { console.log(`${tv.ad}: bugün skorbord tam ekran zaten açıldı, atlanıyor`); continue; }
    if (!(await dene(tv, "skorbord tam ekran", skorbordAc))) hata++;
  }
  process.exit(hata ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
