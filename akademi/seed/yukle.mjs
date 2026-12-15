// İçeriği Supabase'e yükler (yönetici hesabıyla). Kullanım:
//   AKADEMI_URL=... AKADEMI_ANON=... AKADEMI_USER=umut AKADEMI_PASS=... node yukle.mjs
// İdempotenttir: tekrar çalıştırmak içeriği günceller, ilerleme verisine dokunmaz.
import { hepsi } from './akademiler.mjs';
const { createClient } = await import(process.env.SB_PATH || '@supabase/supabase-js');
const { AKADEMI_URL: url, AKADEMI_ANON: anon, AKADEMI_USER: u, AKADEMI_PASS: pw } = process.env;
const sb = createClient(url, anon);
const { error: le } = await sb.auth.signInWithPassword({ email: `${u}@akademi.dogusportal.com`, password: pw });
if (le) throw le;
const ok = (r, n) => { if (r.error) { console.error(n, r.error); process.exit(1); } return r.data; };

ok(await sb.from('ayarlar').upsert([
  { anahtar: 'ofis', deger: { ad: 'RE/MAX Doğuş', adres: 'Dumlupınar Mah. Özen Sk. Nuhoğlu Yenitepe Sitesi 2. Etap A Blok D:2, 34720 Kadıköy / İstanbul', telefon: '0216 315 15 15', harita: 'https://www.google.com/maps/dir/?api=1&destination=40.9946482,29.0559619' } },
  { anahtar: 'gecme_puani', deger: 70 }
]), 'ayarlar');

for (const a of hepsi) {
  const { moduller, ...ak } = a;
  const akr = ok(await sb.from('akademiler').upsert(ak, { onConflict: 'slug' }).select().single(), 'akademi');
  for (const m of moduller) {
    const kontrol = (m.kontrol || []).map((metin, i) => ({ id: 'k' + (i + 1), metin }));
    const row = {
      akademi_id: akr.id, sira: m.sira, baslik: m.baslik, aciklama: m.aciklama, hedef: m.hedef, mesaj: m.mesaj,
      sure_dk: m.sure_dk, gorsel_url: m.gorsel || null, kontrol, kontrol_baslik: m.kontrol_baslik || null,
      icerik: { bloklar: m.bloklar || [], yapilacaklar: m.yapilacaklar || [], kacinilacaklar: m.kacinilacaklar || [], kontrol_tamam_mesaj: m.kontrol_tamam_mesaj || null },
      yayinda: true
    };
    const mr = ok(await sb.from('moduller').upsert(row, { onConflict: 'akademi_id,sira' }).select().single(), 'modul ' + m.sira);
    ok(await sb.from('sorular').delete().eq('modul_id', mr.id), 'soru sil');
    if (m.sorular?.length) ok(await sb.from('sorular').insert(m.sorular.map((q, i) => ({ modul_id: mr.id, sira: i + 1, soru: q.s, secenekler: q.o, dogru: q.d, aciklama: q.a }))), 'soru ekle');
  }
  console.log(a.baslik, moduller.length, 'modül', a.yayinda ? '(yayında)' : '(taslak)');
}
