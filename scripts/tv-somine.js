// Ofis TV'leri: sabah açılışında Toplantı Odası ve Nöbet Odası TV'lerinde 4K şömine videosu.
// Ekranlar uygulamasının (ekranlar.html) kullandığı aynı sunucuyu çağırır: ytHazir → ytGonder.
// TV kapalıysa ytHazir onu açar. Ana salondaki 65" TV'ye dokunmaz (o skorbordu açar).
// Gerekli: EKRAN_PIN (broker PIN'i, GitHub Secrets). İsteğe bağlı: SOMINE_VIDEO, SOMINE_TVLER.

const API = "https://script.google.com/macros/s/AKfycbzWtvlQxgUzeFeVWc2EeKqEqaySI7ynUluRkQHqgF6WfHbUKpyD93KMwOKxisocHPm6/exec";
const PIN = process.env.EKRAN_PIN || "";
const VIDEO = process.env.SOMINE_VIDEO || "https://www.youtube.com/watch?v=v2Z0Lb7UGD4";
const BASLIK = "Şömine 4K";
// TV adında geçen kelimeler (Ekranlar'daki adlar: "Toplantı Odası 50'", "Nöbet Odası 50'")
const HEDEF = (process.env.SOMINE_TVLER || "Toplantı,Nöbet").split(",").map(s => s.trim().toLocaleLowerCase("tr")).filter(Boolean);

const bekle = ms => new Promise(r => setTimeout(r, ms));

async function api(govde) {
  const r = await fetch(API, { method: "POST", body: JSON.stringify(Object.assign({ pin: PIN }, govde)), redirect: "follow" });
  const d = await r.json();
  if (d.yetki === false) throw new Error("PIN kabul edilmedi (EKRAN_PIN)");
  if (!d.ok) throw new Error(d.hata || "Bilinmeyen hata");
  return d;
}

async function somineAc(tv) {
  for (let i = 0; i < 60; i++) {            // en fazla ~2 dk: TV açılıp YouTube hazır olsun
    const d = await api({ islem: "ytHazir", tv: tv.id });
    if (d.durum === "hazir") {
      await api({ islem: "ytGonder", tv: tv.id, baglanti: VIDEO, baslik: BASLIK });
      return;
    }
    if (i % 5 === 0) console.log(`  ${tv.ad}: ${d.durum === "tvAciliyor" ? "TV açılıyor" : "YouTube açılıyor"}…`);
    await bekle(2000);
  }
  throw new Error("TV'deki YouTube 2 dk içinde hazır olmadı");
}

(async () => {
  if (!PIN) { console.error("EKRAN_PIN tanımlı değil"); process.exit(1); }
  const durum = await api({ islem: "durum" });
  const tvler = (durum.tvler || []).filter(t => HEDEF.some(h => String(t.ad).toLocaleLowerCase("tr").includes(h)));
  if (!tvler.length) { console.error("Hedef TV bulunamadı. Mevcut: " + (durum.tvler || []).map(t => t.ad).join(", ")); process.exit(1); }

  let hata = 0;
  for (const tv of tvler) {
    for (let deneme = 1; deneme <= 3; deneme++) {
      try {
        console.log(`${tv.ad}: şömine açılıyor (deneme ${deneme})`);
        await somineAc(tv);
        console.log(`${tv.ad}: şömine oynuyor ✓`);
        break;
      } catch (e) {
        console.error(`${tv.ad}: ${e.message}`);
        if (deneme === 3) hata++; else await bekle(15000);
      }
    }
  }
  process.exit(hata ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
