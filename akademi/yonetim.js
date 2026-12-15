import { sb, S, h, mount, rota, q, rpc, toast, hata, tarih, tarihSaat, yuzde, bar, medyaUrl } from './core.js';
import { katalog, durum, ozet, blokCiz } from './ogrenci.js';

const sekmeler = (a) => h('div', { class: 'tabs' }, [['rapor', 'Raporlar', '#/yonetim'], ['danisman', 'Danışmanlar', '#/yonetim/danismanlar'], ['akademi', 'Akademiler', '#/yonetim/akademiler'], ['ayar', 'Ayarlar', '#/yonetim/ayarlar']].map(([k, t, l]) => h('a', { href: l, class: a === k ? 'on' : '' }, t)));
const slugla = (s) => s.toLowerCase().replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'akademi';
async function hesapIslem(body) {
  const { data, error } = await sb.functions.invoke('hesap-yonet', { body });
  if (error) { let m = error.message; try { const j = await error.context.json(); m = j.hata || m; } catch { } throw new Error(m); }
  if (data?.hata) throw new Error(data.hata);
  return data;
}
const kopyaKutu = (metin) => { const ok = () => toast('Kopyalandı'); (navigator.clipboard?.writeText(metin) || Promise.reject()).then(ok, () => { const t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = metin; document.body.append(t); t.select(); try { document.execCommand('copy'); ok(); } catch { toast('Kopyalanamadı', true); } t.remove(); }); };
const sifreKutu = (kadi, sifre) => h('div', { class: 'ok-box' }, h('div', null, `Kullanıcı adı: `, h('b', null, kadi)), h('div', null, 'Geçici şifre: ', h('b', { style: 'font-size:20px;letter-spacing:1px' }, sifre)), h('p', { style: 'font-weight:500;margin:8px 0' }, 'Bu şifre yalnızca şimdi gösterilir; danışmana ofis hattından iletin. İlk girişte yeni şifre belirlemesi istenir.'), h('button', { class: 'btn sm navy', onclick: () => kopyaKutu(`Doğuş Akademi\nKullanıcı adı: ${kadi}\nGeçici şifre: ${sifre}`) }, '📋 Kopyala'));

// ---------- raporlar ----------
async function rapor() {
  const [oz, mr] = await Promise.all([rpc('rapor_ozet'), rpc('rapor_modul')]);
  const aktif = oz.filter(x => x.aktif);
  const top = aktif.reduce((a, x) => a + x.toplam, 0), tam = aktif.reduce((a, x) => a + x.tamamlanan, 0);
  const ofisP = yuzde(tam, top);
  const sirali = [...oz].sort((a, b) => (b.tamamlanan - a.tamamlanan) || a.ad.localeCompare(b.ad, 'tr'));
  const st = (b, t) => h('div', { class: 'stat' }, h('b', null, b), h('span', null, t));
  mount(h('h1', null, 'Yönetim'), sekmeler('rapor'),
    h('div', { class: 'stats' }, st(aktif.length, 'Aktif danışman'), st(`%${ofisP}`, 'Genel ofis başarı oranı'), st(tam, 'Tamamlanan modül (toplam)'), st(aktif.filter(x => x.tamamlanan === x.toplam && x.toplam > 0).length, 'Tüm eğitimi bitiren')),
    h('h2', null, 'Danışman ilerleme tablosu'),
    oz.length ? h('div', { class: 'tw' }, h('table', null, h('thead', null, h('tr', null, ['Danışman', 'Tamamlanan modül', 'İlerleme', 'Devam eden', 'Sınav ort.', 'Son erişim'].map(x => h('th', null, x)))),
      h('tbody', null, sirali.map(x => { const p = yuzde(x.tamamlanan, x.toplam); return h('tr', { style: x.aktif ? '' : 'opacity:.55' }, h('td', null, h('a', { href: `#/yonetim/danisman/${x.id}`, style: 'font-weight:700' }, x.ad), x.aktif ? '' : h('span', { class: 'chip' }, ' pasif')), h('td', null, `${x.tamamlanan}/${x.toplam}`), h('td', { style: 'min-width:130px' }, h('b', null, `%${p}`), bar(p, p === 100)), h('td', null, x.devam), h('td', null, x.sinav_ort === null ? '—' : `%${x.sinav_ort}`), h('td', null, tarihSaat(x.son_erisim))); })))) : h('div', { class: 'card' }, 'Henüz danışman hesabı yok. "Danışmanlar" sekmesinden ekleyebilirsiniz.'),
    h('h2', null, 'Modül bazında durum'),
    h('div', { class: 'tw' }, h('table', null, h('thead', null, h('tr', null, ['Modül', 'Tamamlayan', 'Devam eden', 'Sınav ort.'].map(x => h('th', null, x)))), h('tbody', null, mr.map(x => h('tr', null, h('td', null, h('span', { class: 'muted' }, x.akademi + ' · '), `${x.sira}. ${x.baslik}`), h('td', null, x.tamamlayan), h('td', null, x.baslayan), h('td', null, x.sinav_ort === null ? '—' : `%${x.sinav_ort}`)))))));
}
async function danismanDetay(id) {
  const p = await q(sb.from('profiles').select('*').eq('id', id).single());
  const { ak, ipm, son } = await katalog(id);
  const o = ozet(ak, ipm, son);
  const sonuc = h('div');
  mount(h('div', { class: 'crumb' }, h('a', { href: '#/yonetim' }, '← Raporlar')), h('h1', null, p.ad), h('p', { class: 'muted' }, `Kullanıcı adı: ${p.kullanici_adi} · ${p.rol === 'admin' ? 'Yönetici' : 'Danışman'} · ${p.aktif ? 'Aktif' : 'Pasif'}`),
    h('div', { class: 'card' }, h('b', null, `Genel ilerleme %${o.p} · ${o.tam}/${o.toplam} modül`), bar(o.p, o.p === 100)),
    h('div', { class: 'row', style: 'margin:12px 0' }, h('button', { class: 'btn sm navy', onclick: async () => { if (!confirm('Yeni geçici şifre oluşturulsun mu? Eski şifre geçersiz olur.')) return; try { const r = await hesapIslem({ islem: 'sifirla', user_id: id }); sonuc.replaceChildren(sifreKutu(p.kullanici_adi, r.sifre)); } catch (e) { toast(hata(e), true); } } }, 'Şifreyi sıfırla'),
      p.id !== S.user.id && p.rol !== 'admin' ? h('button', { class: 'btn sm gri', onclick: async () => { if (!confirm(`${p.ad} hesabı ve tüm eğitim kayıtları kalıcı olarak silinecek. Emin misiniz? (Geçici olarak kapatmak için "pasif yap" daha uygundur.)`)) return; try { await hesapIslem({ islem: 'sil', user_id: id }); toast('Hesap silindi'); location.hash = '#/yonetim'; } catch (e) { toast(hata(e), true); } } }, 'Hesabı sil') : null,
      p.id !== S.user.id ? h('button', { class: 'btn sm gri', onclick: async () => { try { await hesapIslem({ islem: 'durum', user_id: id, aktif: !p.aktif }); toast(p.aktif ? 'Hesap pasif yapıldı' : 'Hesap aktif yapıldı'); danismanDetay(id); } catch (e) { toast(hata(e), true); } } }, p.aktif ? 'Hesabı pasif yap' : 'Hesabı aktif yap') : null), sonuc,
    ak.filter(a => a.moduller.length).map(a => h('section', null, h('h2', null, a.baslik, !a.yayinda ? h('span', { class: 'chip tas' }, ' Taslak') : null),
      h('div', { class: 'tw' }, h('table', null, h('thead', null, h('tr', null, ['Modül', 'Durum', 'Kontrol listesi', 'Sınav', 'Tamamlanma'].map(x => h('th', null, x)))),
        h('tbody', null, a.moduller.map(m => { const d = durum(ipm, m.id); const ip = ipm[m.id]; const s = son[m.id];
          return h('tr', null, h('td', null, `${m.sira}. ${m.baslik}`), h('td', null, d === 'tamam' ? h('span', { class: 'chip ok' }, 'Tamamlandı') : d === 'devam' ? h('span', { class: 'chip dev' }, 'Devam ediyor') : h('span', { class: 'chip' }, 'Başlanmadı')), h('td', null, ip ? `${(ip.kontrol || []).length} işaretli` : '—'), h('td', null, s ? `%${s.puan}` : '—'), h('td', null, ip?.tamamlandi_at ? tarih(ip.tamamlandi_at) : '—')); }))))))); 
}

// ---------- danışmanlar ----------
async function danismanlar() {
  const liste = await q(sb.from('profiles').select('*').order('created_at'));
  const kutu = h('div'); const ad = h('input', { type: 'text', id: 'ad', autocomplete: 'off' }), kadi = h('input', { type: 'text', id: 'kadi', autocomplete: 'off', autocapitalize: 'none', placeholder: 'örn. irem' }); const hataK = h('div');
  mount(h('h1', null, 'Yönetim'), sekmeler('danisman'),
    h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Yeni danışman hesabı'),
      h('label', { class: 'f', for: 'ad' }, 'Ad soyad'), ad, h('label', { class: 'f', for: 'kadi' }, 'Kullanıcı adı (küçük harf, rakam, nokta, tire)'), kadi, hataK,
      h('button', { class: 'btn', style: 'margin-top:12px', onclick: async (ev) => { hataK.replaceChildren(); ev.target.disabled = true; try { const r = await hesapIslem({ islem: 'olustur', kullanici_adi: kadi.value, ad: ad.value }); kutu.replaceChildren(sifreKutu(r.kullanici_adi, r.sifre)); ad.value = ''; kadi.value = ''; toast('Hesap oluşturuldu'); await listeCiz(); } catch (e) { hataK.append(h('div', { class: 'err-box' }, hata(e))); } ev.target.disabled = false; } }, 'Hesabı oluştur')), kutu,
    h('h2', null, 'Tüm hesaplar'), h('div', { id: 'liste' }));
  async function listeCiz() { const l = await q(sb.from('profiles').select('*').order('created_at')); document.getElementById('liste').replaceChildren(h('div', { class: 'tw' }, h('table', null, h('thead', null, h('tr', null, ['Ad', 'Kullanıcı adı', 'Rol', 'Durum', ''].map(x => h('th', null, x)))), h('tbody', null, l.map(p => h('tr', null, h('td', null, p.ad), h('td', null, p.kullanici_adi), h('td', null, p.rol === 'admin' ? 'Yönetici' : 'Danışman'), h('td', null, p.aktif ? h('span', { class: 'chip ok' }, 'Aktif') : h('span', { class: 'chip' }, 'Pasif')), h('td', null, h('a', { href: `#/yonetim/danisman/${p.id}`, class: 'btn sm gri' }, 'Aç')))))))); }
  await listeCiz();
}

// ---------- akademiler ----------
async function akademiler() {
  const [ak, mo] = await Promise.all([q(sb.from('akademiler').select('*').order('sira')), q(sb.from('moduller').select('id,akademi_id'))]);
  const baslik = h('input', { type: 'text', id: 'yb' }), slogan = h('input', { type: 'text', id: 'ys' }), acik = h('textarea', { id: 'ya' });
  mount(h('h1', null, 'Yönetim'), sekmeler('akademi'),
    h('p', { class: 'muted' }, 'Yeni akademiler taslak olarak açılır; hazır olunca "Yayına al" ile danışmanlara görünür.'),
    ak.map(a => { const n = mo.filter(m => m.akademi_id === a.id).length; return h('div', { class: 'card', style: 'margin:10px 0' }, h('div', { class: 'row sp' }, h('div', null, h('b', null, a.baslik), ' ', a.yayinda ? h('span', { class: 'chip ok' }, 'Yayında') : h('span', { class: 'chip tas' }, 'Taslak'), h('div', { class: 'muted', style: 'font-size:14px' }, `${n} modül`)),
      h('div', { class: 'row' }, h('a', { class: 'btn sm navy', href: `#/yonetim/akademi/${a.id}` }, 'Düzenle'),
        h('button', { class: 'btn sm gri', onclick: async () => { try { await q(sb.from('akademiler').update({ yayinda: !a.yayinda }).eq('id', a.id)); toast(a.yayinda ? 'Taslağa alındı' : 'Yayına alındı'); akademiler(); } catch (e) { toast(hata(e), true); } } }, a.yayinda ? 'Taslağa al' : 'Yayına al')))); }),
    h('div', { class: 'card', style: 'margin-top:18px' }, h('h3', { style: 'margin-top:0' }, 'Yeni akademi ekle'), h('label', { class: 'f', for: 'yb' }, 'Akademi adı'), baslik, h('label', { class: 'f', for: 'ys' }, 'Slogan (isteğe bağlı)'), slogan, h('label', { class: 'f', for: 'ya' }, 'Kısa açıklama'), acik,
      h('button', { class: 'btn', style: 'margin-top:12px', onclick: async () => { if (baslik.value.trim().length < 3) return toast('Akademi adı gerekli', true); try { const sira = Math.max(0, ...ak.map(a => a.sira)) + 1; let slug = slugla(baslik.value); if (ak.some(a => a.slug === slug)) slug += '-' + sira; const r = await q(sb.from('akademiler').insert({ baslik: baslik.value.trim(), slogan: slogan.value.trim(), aciklama: acik.value.trim(), slug, sira, yayinda: false }).select().single()); toast('Akademi taslak olarak eklendi'); location.hash = `#/yonetim/akademi/${r.id}`; } catch (e) { toast(hata(e), true); } } }, 'Akademiyi ekle (taslak)')));
}
const alan = (et, obj, k, o = {}) => { const id = 'f' + Math.random().toString(36).slice(2, 8); const el = o.area ? h('textarea', { id, rows: o.rows || 3 }) : h('input', { type: o.tur || 'text', id }); el.value = obj[k] ?? ''; el.addEventListener('input', () => { obj[k] = o.sayi ? Number(el.value) : el.value; }); return h('div', null, h('label', { class: 'f', for: id }, et), el); };
const satirAlan = (et, obj, k, ipucu) => { const id = 'f' + Math.random().toString(36).slice(2, 8); const el = h('textarea', { id, rows: 4, placeholder: ipucu || '' }); el.value = (obj[k] || []).join('\n'); el.addEventListener('input', () => { obj[k] = el.value.split('\n').map(x => x.trim()).filter(Boolean); }); return h('div', null, h('label', { class: 'f', for: id }, et), el); };
async function yukle(file) {
  if (!file) return null; if (file.size > 50 * 1024 * 1024) throw new Error('Dosya 50 MB üzerinde olamaz');
  const ad = Date.now() + '-' + file.name.normalize('NFKD').replace(/[^\w.-]+/g, '_');
  const { error } = await sb.storage.from('akademi-medya').upload(ad, file, { contentType: file.type || undefined }); if (error) throw error;
  return sb.storage.from('akademi-medya').getPublicUrl(ad).data.publicUrl;
}
function gorselAlan(et, obj, k, tur = 'image/*,video/*') {
  const id = 'f' + Math.random().toString(36).slice(2, 8); const inp = h('input', { type: 'text', id, placeholder: 'https://… veya yükleyin' }); inp.value = obj[k] || '';
  const onz = h('div'); const cizOnz = () => { onz.replaceChildren(obj[k] && /\.(png|jpe?g|webp|svg|gif)(\?|$)/i.test(obj[k]) ? h('img', { src: medyaUrl(obj[k]), style: 'max-height:90px;border-radius:8px;margin-top:6px', alt: '' }) : null); };
  inp.addEventListener('input', () => { obj[k] = inp.value.trim(); cizOnz(); });
  const dosya = h('input', { type: 'file', accept: tur, style: 'display:none' });
  dosya.addEventListener('change', async () => { const b = dosya.files[0]; if (!b) return; toast('Yükleniyor…'); try { obj[k] = await yukle(b); inp.value = obj[k]; cizOnz(); toast('Yüklendi'); } catch (e) { toast(hata(e), true); } dosya.value = ''; });
  cizOnz(); return h('div', null, h('label', { class: 'f', for: id }, et), h('div', { class: 'row', style: 'flex-wrap:nowrap' }, inp, h('button', { class: 'btn sm gri', type: 'button', onclick: () => dosya.click(), style: 'white-space:nowrap' }, '⬆ Yükle')), dosya, onz);
}
async function sirala(tablo, kol, satirlar) { // iki aşamalı: benzersizlik çakışmasını önler
  for (let i = 0; i < satirlar.length; i++) await q(sb.from(tablo).update({ sira: 1000 + i }).eq('id', satirlar[i].id));
  for (let i = 0; i < satirlar.length; i++) await q(sb.from(tablo).update({ sira: i + 1 }).eq('id', satirlar[i].id));
}
async function akademiDuzenle(id) {
  const a = await q(sb.from('akademiler').select('*').eq('id', id).single());
  const ms = await q(sb.from('moduller').select('id,sira,baslik,yayinda,sure_dk').eq('akademi_id', id).order('sira'));
  const f = { baslik: a.baslik, slogan: a.slogan || '', aciklama: a.aciklama || '' };
  mount(h('div', { class: 'crumb' }, h('a', { href: '#/yonetim/akademiler' }, '← Akademiler')), h('h1', null, a.baslik), h('p', null, a.yayinda ? h('span', { class: 'chip ok' }, 'Yayında') : h('span', { class: 'chip tas' }, 'Taslak')),
    h('div', { class: 'card' }, alan('Akademi adı', f, 'baslik'), alan('Slogan', f, 'slogan'), alan('Kısa açıklama', f, 'aciklama', { area: true }),
      h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn', onclick: async () => { if (f.baslik.trim().length < 3) return toast('Ad gerekli', true); try { await q(sb.from('akademiler').update({ baslik: f.baslik.trim(), slogan: f.slogan, aciklama: f.aciklama }).eq('id', id)); toast('Kaydedildi'); akademiDuzenle(id); } catch (e) { toast(hata(e), true); } } }, 'Kaydet'),
        h('button', { class: 'btn gri', onclick: async () => { try { await q(sb.from('akademiler').update({ yayinda: !a.yayinda }).eq('id', id)); toast(a.yayinda ? 'Taslağa alındı' : 'Yayına alındı'); akademiDuzenle(id); } catch (e) { toast(hata(e), true); } } }, a.yayinda ? 'Taslağa al' : 'Yayına al'),
        !ms.length ? h('button', { class: 'btn gri', onclick: async () => { if (!confirm('Bu boş akademi silinsin mi?')) return; try { await q(sb.from('akademiler').delete().eq('id', id)); location.hash = '#/yonetim/akademiler'; } catch (e) { toast(hata(e), true); } } }, 'Sil') : null)),
    h('h2', null, `Modüller (${ms.length})`), !ms.length ? h('p', { class: 'muted' }, 'Bu akademide henüz modül yok.') : null,
    ms.map((m, i) => h('div', { class: 'card', style: 'margin:8px 0' }, h('div', { class: 'row sp' }, h('div', null, h('b', null, `${m.sira}. ${m.baslik}`), ' ', m.yayinda ? h('span', { class: 'chip ok' }, 'Yayında') : h('span', { class: 'chip tas' }, 'Taslak'), h('span', { class: 'muted' }, ` · ${m.sure_dk} dk`)),
      h('div', { class: 'row' }, h('button', { class: 'btn sm gri', disabled: i === 0, 'aria-label': 'Yukarı taşı', onclick: async () => { const y = [...ms]; [y[i - 1], y[i]] = [y[i], y[i - 1]]; try { await sirala('moduller', 'sira', y); akademiDuzenle(id); } catch (e) { toast(hata(e), true); } } }, '↑'),
        h('button', { class: 'btn sm gri', disabled: i === ms.length - 1, 'aria-label': 'Aşağı taşı', onclick: async () => { const y = [...ms]; [y[i + 1], y[i]] = [y[i], y[i + 1]]; try { await sirala('moduller', 'sira', y); akademiDuzenle(id); } catch (e) { toast(hata(e), true); } } }, '↓'),
        h('a', { class: 'btn sm navy', href: `#/yonetim/modul/${m.id}` }, 'Düzenle'), h('a', { class: 'btn sm gri', href: `#/modul/${m.id}` }, 'Önizle'),
        h('button', { class: 'btn sm gri', onclick: async () => { if (!confirm(`"${m.baslik}" modülü ve tüm danışman ilerlemeleri silinecek. Emin misiniz?`)) return; try { await q(sb.from('moduller').delete().eq('id', m.id)); toast('Silindi'); akademiDuzenle(id); } catch (e) { toast(hata(e), true); } } }, 'Sil')))),
    ),
    h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn', onclick: async () => { try { const r = await q(sb.from('moduller').insert({ akademi_id: id, sira: Math.max(0, ...ms.map(m => m.sira)) + 1, baslik: 'Yeni modül', yayinda: false }).select().single()); location.hash = `#/yonetim/modul/${r.id}`; } catch (e) { toast(hata(e), true); } } }, '+ Yeni modül ekle')));
}

// ---------- modül editörü ----------
const BLOK_TURLERI = [['p', 'Paragraf'], ['h', 'Alt başlık'], ['liste', 'Madde listesi'], ['mesaj', 'Vurgu mesajı'], ['gorsel', 'Görsel'], ['video', 'Video'], ['karsilastir', 'Doğru / Yanlış karşılaştırma'], ['kartlar', 'Görselli kartlar'], ['tablo', 'Tablo'], ['kopya', 'Kopyalanabilir metin'], ['link', 'Bağlantı düğmesi'], ['ofis', 'Ofis adresi (otomatik)']];
const bosBlok = (t) => ({ p: { t, x: '' }, h: { t, x: '' }, liste: { t, items: [] }, mesaj: { t, x: '' }, gorsel: { t, url: '', alt: '' }, video: { t, url: '', baslik: '' }, karsilastir: { t, dogru: { gorsel: '', x: '' }, yanlis: { gorsel: '', x: '' } }, kartlar: { t, items: [] }, tablo: { t, basliklar: [], satirlar: [] }, kopya: { t, baslik: '', x: '' }, link: { t, x: '', url: '' }, ofis: { t } })[t];
function blokForm(b) {
  switch (b.t) {
    case 'p': case 'h': case 'mesaj': return alan('Metin', b, 'x', { area: true, rows: b.t === 'h' ? 1 : 4 });
    case 'liste': return satirAlan('Maddeler (her satır bir madde)', b, 'items');
    case 'gorsel': return h('div', null, gorselAlan('Görsel', b, 'url', 'image/*'), alan('Alt yazı / açıklama', b, 'alt'));
    case 'video': return h('div', null, alan('Başlık (isteğe bağlı)', b, 'baslik'), gorselAlan('Video adresi (YouTube, Vimeo, mp4 bağlantısı) veya yükleyin', b, 'url', 'video/*'));
    case 'karsilastir': return h('div', { class: 'dd' }, h('div', { style: 'padding:10px' }, h('b', { style: 'color:#1d8a4e' }, 'Doğru'), gorselAlan('Görsel', b.dogru, 'gorsel', 'image/*'), alan('Açıklama', b.dogru, 'x', { area: true, rows: 2 })), h('div', { class: 'yanlis', style: 'padding:10px' }, h('b', { style: 'color:#b3141f' }, 'Yanlış'), gorselAlan('Görsel', b.yanlis, 'gorsel', 'image/*'), alan('Açıklama', b.yanlis, 'x', { area: true, rows: 2 })));
    case 'kartlar': { const g = { v: (b.items || []).map(i => `${i.baslik} | ${i.x} | ${i.gorsel || ''}`) }; const el = h('textarea', { rows: 5, placeholder: 'Başlık | Açıklama | Görsel adresi' }); el.value = g.v.join('\n'); el.addEventListener('input', () => { b.items = el.value.split('\n').filter(l => l.trim()).map(l => { const [bs, x, gr] = l.split('|').map(s => s.trim()); return { baslik: bs || '', x: x || '', gorsel: gr || '' }; }); }); return h('div', null, h('label', { class: 'f' }, 'Kartlar (her satır bir kart: Başlık | Açıklama | Görsel adresi)'), el); }
    case 'tablo': { const bs = h('input', { type: 'text' }); bs.value = (b.basliklar || []).join(' | '); bs.addEventListener('input', () => { b.basliklar = bs.value.split('|').map(s => s.trim()); }); const sr = h('textarea', { rows: 4 }); sr.value = (b.satirlar || []).map(r => r.join(' | ')).join('\n'); sr.addEventListener('input', () => { b.satirlar = sr.value.split('\n').filter(l => l.trim()).map(l => l.split('|').map(s => s.trim())); }); return h('div', null, h('label', { class: 'f' }, 'Sütun başlıkları ( | ile ayırın)'), bs, h('label', { class: 'f' }, 'Satırlar (her satır bir satır; hücreleri | ile ayırın)'), sr); }
    case 'kopya': return h('div', null, alan('Başlık', b, 'baslik'), alan('Kopyalanacak metin', b, 'x', { area: true, rows: 6 }));
    case 'link': return h('div', null, alan('Düğme yazısı', b, 'x'), alan('Adres (https://…)', b, 'url', { tur: 'url' }));
    case 'ofis': return h('p', { class: 'muted' }, 'Ofis adresi, telefon ve yol tarifi Ayarlar sekmesindeki bilgilerle otomatik gösterilir.');
  }
}
function yeniId(ad) { return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
async function modulDuzenle(id) {
  const m = await q(sb.from('moduller').select('*').eq('id', id).single());
  const sorular = await q(sb.from('sorular').select('*').eq('modul_id', id).order('sira'));
  const ic = m.icerik || {}; const M = { baslik: m.baslik, aciklama: m.aciklama || '', hedef: m.hedef || '', mesaj: m.mesaj || '', sure_dk: m.sure_dk, gorsel_url: m.gorsel_url || '', yayinda: m.yayinda, kontrol_baslik: m.kontrol_baslik || '', kontrol_tamam_mesaj: ic.kontrol_tamam_mesaj || '' };
  const bloklar = JSON.parse(JSON.stringify(ic.bloklar || [])); const yap = { yapilacaklar: [...(ic.yapilacaklar || [])], kacinilacaklar: [...(ic.kacinilacaklar || [])] };
  const kontrolEski = m.kontrol || []; const K = { satirlar: kontrolEski.map(k => k.metin) };
  const Q = sorular.map(s => ({ id: s.id, soru: s.soru, secenekler: [...s.secenekler], dogru: s.dogru, aciklama: s.aciklama }));
  const blokKutu = h('div'), soruKutu = h('div');
  const blokCizE = () => { blokKutu.replaceChildren(...bloklar.map((b, i) => h('div', { class: 'blk' }, h('div', { class: 'bh' }, h('b', null, BLOK_TURLERI.find(x => x[0] === b.t)?.[1] || b.t), h('div', { class: 'row' },
    h('button', { class: 'btn sm gri', type: 'button', disabled: i === 0, 'aria-label': 'Yukarı', onclick: () => { [bloklar[i - 1], bloklar[i]] = [bloklar[i], bloklar[i - 1]]; blokCizE(); } }, '↑'), h('button', { class: 'btn sm gri', type: 'button', disabled: i === bloklar.length - 1, 'aria-label': 'Aşağı', onclick: () => { [bloklar[i + 1], bloklar[i]] = [bloklar[i], bloklar[i + 1]]; blokCizE(); } }, '↓'),
    h('button', { class: 'btn sm gri', type: 'button', onclick: () => { bloklar.splice(i, 1); blokCizE(); } }, 'Sil'))), blokForm(b)))); };
  const soruCizE = () => { soruKutu.replaceChildren(...Q.map((s, i) => { const rn = 'd' + i; return h('div', { class: 'blk' }, h('div', { class: 'bh' }, h('b', null, `Soru ${i + 1}`), h('div', { class: 'row' }, h('button', { class: 'btn sm gri', type: 'button', disabled: i === 0, onclick: () => { [Q[i - 1], Q[i]] = [Q[i], Q[i - 1]]; soruCizE(); } }, '↑'), h('button', { class: 'btn sm gri', type: 'button', disabled: i === Q.length - 1, onclick: () => { [Q[i + 1], Q[i]] = [Q[i], Q[i + 1]]; soruCizE(); } }, '↓'), h('button', { class: 'btn sm gri', type: 'button', onclick: () => { Q.splice(i, 1); soruCizE(); } }, 'Sil'))),
    alan('Soru metni', s, 'soru', { area: true, rows: 2 }), h('label', { class: 'f' }, 'Seçenekler (doğru olanı işaretleyin)'),
    s.secenekler.map((o, k) => { const r = h('input', { type: 'radio', name: rn, checked: s.dogru === k, 'aria-label': `Seçenek ${k + 1} doğru` }); r.addEventListener('change', () => { s.dogru = k; }); const t = h('input', { type: 'text' }); t.value = o; t.addEventListener('input', () => { s.secenekler[k] = t.value; }); return h('div', { class: 'row', style: 'flex-wrap:nowrap;margin:4px 0' }, r, t, s.secenekler.length > 2 ? h('button', { class: 'btn sm gri', type: 'button', onclick: () => { s.secenekler.splice(k, 1); if (s.dogru === k) s.dogru = 0; else if (s.dogru > k) s.dogru--; soruCizE(); } }, '✕') : null); }),
    s.secenekler.length < 6 ? h('button', { class: 'btn sm gri', type: 'button', onclick: () => { s.secenekler.push(''); soruCizE(); } }, '+ Seçenek') : null, alan('Cevap açıklaması (sorudan sonra gösterilir)', s, 'aciklama', { area: true, rows: 2 })); })); };
  const ekleSec = h('select', { 'aria-label': 'Blok türü' }, BLOK_TURLERI.map(([k, t]) => h('option', { value: k }, t)));
  const kaydet = async (ev) => {
    const btn = ev.target; if (!M.baslik.trim()) return toast('Modül başlığı gerekli', true);
    for (const [i, s] of Q.entries()) { const dolu = s.secenekler.map(x => x.trim()); if (!s.soru.trim() || dolu.some(x => !x) || dolu.length < 2 || s.dogru >= dolu.length || !s.aciklama.trim()) return toast(`Soru ${i + 1}: soru metni, tüm seçenekler, doğru cevap ve açıklama dolu olmalı`, true); }
    // kontrol listesi: kimlikleri koru
    const yeni = K.satirlar.map(x => x.trim()).filter(Boolean); const kul = new Set(); const sonuc = new Array(yeni.length).fill(null);
    yeni.forEach((t, i) => { const e = kontrolEski.find(k => k.metin === t && !kul.has(k.id)); if (e) { sonuc[i] = e; kul.add(e.id); } });
    yeni.forEach((t, i) => { if (sonuc[i]) return; const e = kontrolEski[i]; if (e && !kul.has(e.id) && !yeni.includes(e.metin)) { sonuc[i] = { id: e.id, metin: t }; kul.add(e.id); } else sonuc[i] = { id: yeniId(), metin: t }; });
    btn.disabled = true;
    try {
      const icerik = { bloklar: bloklar.filter(b => b.t === 'ofis' || Object.values(b).some(v => v && v !== b.t)), yapilacaklar: yap.yapilacaklar, kacinilacaklar: yap.kacinilacaklar, kontrol_tamam_mesaj: M.kontrol_tamam_mesaj.trim() || null };
      await q(sb.from('moduller').update({ baslik: M.baslik.trim(), aciklama: M.aciklama, hedef: M.hedef, mesaj: M.mesaj, sure_dk: Math.max(1, Math.round(M.sure_dk) || 10), gorsel_url: M.gorsel_url || null, yayinda: M.yayinda, kontrol: sonuc, kontrol_baslik: M.kontrol_baslik.trim() || null, icerik }).eq('id', id));
      const mevcut = await q(sb.from('sorular').select('id').eq('modul_id', id)); const var_ = new Set(Q.map(s => s.id).filter(Boolean));
      const silinecek = mevcut.map(x => x.id).filter(x => !var_.has(x)); if (silinecek.length) await q(sb.from('sorular').delete().in('id', silinecek));
      Q.forEach(s => { if (!s.id) s.id = crypto.randomUUID(); });
      const satir = (s, i, off) => ({ id: s.id, modul_id: id, sira: off + i, soru: s.soru.trim(), secenekler: s.secenekler.map(x => x.trim()), dogru: s.dogru, aciklama: s.aciklama.trim() });
      if (Q.length) { await q(sb.from('sorular').upsert(Q.map((s, i) => satir(s, i, 1001)), { onConflict: 'id' })); await q(sb.from('sorular').upsert(Q.map((s, i) => satir(s, i, 1)), { onConflict: 'id' })); }
      toast('Kaydedildi'); modulDuzenle(id);
    } catch (e) { toast(hata(e), true); btn.disabled = false; }
  };
  mount(h('div', { class: 'crumb' }, h('a', { href: `#/yonetim/akademi/${m.akademi_id}` }, '← Akademi'), ' / Modül düzenle'),
    h('h1', null, `Modül ${m.sira}`), h('div', { class: 'row', style: 'margin-bottom:10px' }, h('a', { class: 'btn sm gri', href: `#/modul/${id}` }, 'Önizle'), h('span', { class: 'muted', style: 'font-size:14px' }, 'Önizlemeden önce kaydedin.')),
    h('div', { class: 'card' }, alan('Başlık', M, 'baslik'), alan('Kısa açıklama (kartta görünür)', M, 'aciklama', { area: true, rows: 2 }), alan('Öğrenme hedefi', M, 'hedef', { area: true, rows: 2 }), alan('Ana mesaj (vurgulu)', M, 'mesaj', { area: true, rows: 2 }), alan('Tahmini süre (dakika)', M, 'sure_dk', { tur: 'number', sayi: true }), gorselAlan('Kart görseli', M, 'gorsel_url', 'image/*'),
      h('label', { class: 'check', style: 'margin-top:12px' }, h('input', { type: 'checkbox', checked: M.yayinda, onchange: (e) => { M.yayinda = e.target.checked; } }), h('span', null, 'Yayında (danışmanlara görünür)'))),
    h('h2', null, 'Ders içeriği'), blokKutu, h('div', { class: 'row' }, ekleSec, h('button', { class: 'btn sm navy', type: 'button', onclick: () => { bloklar.push(bosBlok(ekleSec.value)); blokCizE(); } }, '+ Blok ekle')),
    h('h2', null, 'Yapılması / kaçınılması gerekenler'), h('div', { class: 'card' }, satirAlan('Yapılması gerekenler (her satır bir madde)', yap, 'yapilacaklar'), satirAlan('Kaçınılması gerekenler (her satır bir madde)', yap, 'kacinilacaklar')),
    h('h2', null, 'Uygulama kontrol listesi'), h('div', { class: 'card' }, alan('Liste başlığı (isteğe bağlı)', M, 'kontrol_baslik'), satirAlan('Maddeler (her satır bir madde; boş bırakırsanız liste olmaz)', K, 'satirlar'), alan('Liste tamamlanınca gösterilecek mesaj (isteğe bağlı)', M, 'kontrol_tamam_mesaj'), h('p', { class: 'muted', style: 'font-size:13px' }, 'Maddeleri yeniden sıralar veya düzeltirseniz danışmanların işaretleri mümkün olduğunca korunur.')),
    h('h2', null, 'Değerlendirme soruları'), h('p', { class: 'muted' }, 'Geçme puanı %70\'tir. Soru eklemezseniz modülde sınav olmaz.'), soruKutu, h('button', { class: 'btn sm navy', type: 'button', onclick: () => { Q.push({ id: null, soru: '', secenekler: ['', '', ''], dogru: 0, aciklama: '' }); soruCizE(); } }, '+ Soru ekle'),
    h('div', { class: 'sticky-alt' }, h('button', { class: 'btn blok', onclick: kaydet }, 'Kaydet')));
  blokCizE(); soruCizE();
}

async function ayarlar() {
  const r = await q(sb.from('ayarlar').select('deger').eq('anahtar', 'ofis').maybeSingle()); const o = { ad: 'RE/MAX Doğuş', adres: '', telefon: '', harita: '', ...(r?.deger || {}) };
  mount(h('h1', null, 'Yönetim'), sekmeler('ayar'), h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Ofis bilgileri'), h('p', { class: 'muted' }, 'Burada yazdığınız adres, "Ofis Konumu" modülünde ve ilgili bloklarda tüm danışmanlara güncel gösterilir.'),
    alan('Ofis adı', o, 'ad'), alan('Adres', o, 'adres', { area: true, rows: 3 }), alan('Telefon', o, 'telefon'), alan('Yol tarifi bağlantısı (Google Haritalar)', o, 'harita', { tur: 'url' }),
    h('button', { class: 'btn', style: 'margin-top:12px', onclick: async () => { try { await q(sb.from('ayarlar').upsert({ anahtar: 'ofis', deger: o, updated_at: new Date().toISOString() })); S.ofis = o; toast('Kaydedildi'); } catch (e) { toast(hata(e), true); } } }, 'Kaydet')));
}

export function kayitYonetim() {
  const A = { admin: true };
  rota(/^#\/yonetim$/, rapor, A); rota(/^#\/yonetim\/danismanlar$/, danismanlar, A); rota(/^#\/yonetim\/danisman\/([\w-]+)$/, danismanDetay, A);
  rota(/^#\/yonetim\/akademiler$/, akademiler, A); rota(/^#\/yonetim\/akademi\/([\w-]+)$/, akademiDuzenle, A); rota(/^#\/yonetim\/modul\/([\w-]+)$/, modulDuzenle, A); rota(/^#\/yonetim\/ayarlar$/, ayarlar, A);
}
