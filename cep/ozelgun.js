/* Doğuş Cep · Doğum günü ve ev yıl dönümü hatırlatması (Umut 13.12).
   Doğum günü: danışman kişi detayından girer (AA-GG, yıl yok), DT "CepKisiEk" sayfasında danışmana özel saklanır.
   Ev yıl dönümü: Müşteri Takip notlarından otomatik çıkar ("İşlem sonuçlandı" notu; yoksa durumu Tamamlandı ise son temas).
   Bugün ekranında önümüzdeki 7 gün; "Kutla" hazır mesajı kişiye özel açar. Hiçbir şey otomatik gönderilmez. */
const OG = { ek: null, yukleniyor: false, t: 0, duzenle: false };
const OGV = 'cep_ozelgun_v1';
const OG_AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const ogAgYaz = ag => { const [a, g] = String(ag).split('-').map(Number); return a && g ? g + ' ' + OG_AY[a - 1] : ''; };

function ogOnbellek() { try { const c = JSON.parse(localStorage.getItem(OGV)); if (c && CO() && c.id === CO().id && Date.now() - c.t < 3 * 864e5) { OG.ek = c.v; OG.t = c.t; } } catch (e) {} }
async function ogYukle(zorla) {
  if (!CO() || CO().isAdmin || OG.yukleniyor) return;
  if (!OG.ek) ogOnbellek();
  if (!zorla && OG.ek && Date.now() - OG.t < 10 * 60000) return;
  OG.yukleniyor = true;
  try {
    const r = await pfApi('cepKisiEk');
    if (r && r.success) { OG.ek = r.kisiler || {}; OG.t = Date.now(); try { localStorage.setItem(OGV, JSON.stringify({ id: CO().id, t: OG.t, v: OG.ek })); } catch (e) {} ciz(); }
  } catch (e) {} finally { OG.yukleniyor = false; }
}

/* İşlemin sonuçlandığı tarih (YYYY-MM-DD) */
function ogIslemTarih(m) {
  const t = (m.takipler || []).find(x => /sonuçlandı|kapandı/i.test(String(x.kategori || '')));
  if (t) return String(t.tarih || '').slice(0, 10);
  if (m.durum === 'Tamamlandı' && m.sonTemas) return String(m.sonTemas).slice(0, 10);
  return '';
}

/* Önümüzdeki gün sayısı (0 = bugün) içinde düşen özel günler */
function ogYaklasan(gun) {
  if (!K.liste) return [];
  const bugun = bugunYmd(), yil = +bugun.slice(0, 4), out = [];
  const fark = ag => {   // bu yıl ya da gelecek yıl o güne kaç gün var
    for (const y of [yil, yil + 1]) {
      let s = y + '-' + ag; if (ag === '02-29' && new Date(y, 1, 29).getMonth() !== 1) s = y + '-02-28';
      const f = Math.round((new Date(s + 'T12:00:00') - new Date(bugun + 'T12:00:00')) / 864e5);
      if (f >= 0) return f;
    }
    return 999;
  };
  (K.liste || []).forEach(m => {
    const e = OG.ek && OG.ek[m.id];
    if (e && e.dogum) { const f = fark(e.dogum); if (f <= gun) out.push({ m, tur: 'dogum', f, ag: e.dogum }); }
    const it = ogIslemTarih(m);
    if (/^\d{4}-\d{2}-\d{2}$/.test(it)) {
      const ag = it.slice(5), f = fark(ag), y = (yil + (bugun.slice(5) > ag ? 1 : 0)) - +it.slice(0, 4);
      if (f <= gun && y >= 1) out.push({ m, tur: 'yildonumu', f, ag, y });
    }
  });
  return out.sort((a, b) => a.f - b.f);
}
const ogNe = o => o.f === 0 ? 'Bugün' : o.f === 1 ? 'Yarın' : ogAgYaz(o.ag);
const ogAlt = o => o.tur === 'dogum' ? '🎂 Doğum günü' : `🏠 Ev yıl dönümü · ${o.y}. yıl`;

/* Bugün ekranı kartı: önümüzdeki 7 gün */
function bugunOzelGunKart() {
  if (!CO() || CO().isAdmin || S.goz || !K.liste) return '';
  if (!OG.ek) ogYukle();
  const L = ogYaklasan(7);
  if (!L.length) return '';
  return `<section class="kart ogkart"><div class="sb"><h2>Bu hafta özel günler</h2><b class="num">${L.length}</b></div>
    ${L.slice(0, 5).map(o => `<div class="ogsatir"><button class="uyana" data-kisi="${esc(o.m.id)}"><b>${esc(o.m.ad || 'İsimsiz')}</b><small>${ogAlt(o)} · ${ogNe(o)}</small></button><button class="ogkutla" data-ogkutla="${esc(o.m.id)}|${o.tur}|${o.y || ''}">Kutla</button></div>`).join('')}
    ${L.length > 5 ? `<p class="not">+${L.length - 5} kişi daha</p>` : ''}</section>`;
}

/* Kişi detayında doğum günü alanı */
function ogKisiAlan(m) {
  if (!CO() || CO().isAdmin || S.goz) return '';
  if (!OG.ek) ogYukle();
  const e = OG.ek && OG.ek[m.id], d = e && e.dogum, it = ogIslemTarih(m);
  const yd = /^\d{4}-\d{2}-\d{2}$/.test(it) ? `<span>🏠 Ev yıl dönümü: <b>${ogAgYaz(it.slice(5))}</b> <small>(işlem ${esc(it.slice(0, 4))})</small></span>` : '';
  if (OG.duzenle === m.id) {
    const [a, g] = d ? d.split('-').map(Number) : [0, 0];
    return `<div class="ogalan"><b>🎂 Doğum günü</b><div class="ogsec"><select id="ogGun" aria-label="Gün"><option value="">Gün</option>${Array.from({ length: 31 }, (_, i) => `<option ${g === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><select id="ogAy" aria-label="Ay"><option value="">Ay</option>${OG_AY.map((ad, i) => `<option value="${i + 1}" ${a === i + 1 ? 'selected' : ''}>${ad}</option>`).join('')}</select></div>
      <div class="ikili-b"><button class="ana" type="button" data-ogkaydet="1">Kaydet</button>${d ? '<button class="ana ikincil" type="button" data-ogsil="1">Sil</button>' : '<button class="ana ikincil" type="button" data-ogvazgec="1">Vazgeç</button>'}</div><p id="ogMesaj" class="mesaj" role="status"></p>${yd}</div>`;
  }
  return `<div class="ogalan"><span>🎂 Doğum günü: ${d ? `<b>${ogAgYaz(d)}</b>` : '<em>girilmedi</em>'} <button class="link" type="button" data-ogduzenle="1">${d ? 'Değiştir' : 'Ekle'}</button></span>${yd}</div>`;
}

async function ogYaz(dogum) {
  const p = $('#ogMesaj'); if (p) { p.textContent = 'Kaydediliyor…'; p.className = 'mesaj'; }
  try {
    const r = await pfApi('cepKisiEk', { islem: 'yaz', kisiId: K.acik, dogum });
    if (!r || !r.success) throw new Error((r && r.error) || 'Kaydedilemedi');
    OG.ek = OG.ek || {}; const e = OG.ek[K.acik] = OG.ek[K.acik] || {}; if (dogum) e.dogum = dogum; else delete e.dogum;
    try { localStorage.setItem(OGV, JSON.stringify({ id: CO().id, t: Date.now(), v: OG.ek })); } catch (e) {}
    OG.duzenle = false; ciz();
  } catch (x) { if (p) { p.textContent = x.message || 'Bağlantı hatası, tekrar deneyebilirsiniz.'; p.className = 'mesaj hata'; } }
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ogduzenle) { OG.duzenle = K.acik; ciz(); return; }
  if (d.ogvazgec) { OG.duzenle = false; ciz(); return; }
  if (d.ogsil) { ogYaz(''); return; }
  if (d.ogkaydet) {
    const g = +($('#ogGun') || {}).value, a = +($('#ogAy') || {}).value, p = $('#ogMesaj');
    const gecerli = g && a && new Date(2024, a - 1, g).getMonth() === a - 1;
    if (!gecerli) { if (p) { p.textContent = 'Gün ve ay seçimi gerekli.'; p.className = 'mesaj hata'; } return; }
    ogYaz(String(a).padStart(2, '0') + '-' + String(g).padStart(2, '0')); return;
  }
  if (d.ogkutla) {
    const [id, tur, y] = d.ogkutla.split('|'), m = (K.liste || []).find(x => x.id === id); if (!m) return;
    hmAc({ ad: String(m.ad || '').split(' ')[0], tel: m.tel, bolge: m.bolge, yil: y }, 'bugun');
    const s = hmBul(tur);
    if (s) { HM.sec = tur; HM.metin = s[2](HM.kisi).replace(/ {2,}/g, ' '); ciz(); }
  }
});
