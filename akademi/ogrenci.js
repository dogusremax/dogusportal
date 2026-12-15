import { sb, S, h, mount, rota, q, rpc, toast, hata, tarih, yuzde, bar, medyaUrl } from './core.js';

export async function katalog(userId = S.user.id) {
  const [ak, mo, ip, ss] = await Promise.all([
    q(sb.from('akademiler').select('*').order('sira')),
    q(sb.from('moduller').select('id,akademi_id,sira,baslik,aciklama,sure_dk,gorsel_url,yayinda').order('sira')),
    q(sb.from('ilerleme').select('*').eq('user_id', userId)),
    q(sb.from('sinav_sonuclari').select('modul_id,puan,gecti,created_at').eq('user_id', userId).eq('bitti', true).order('created_at', { ascending: false }))
  ]);
  const ipm = Object.fromEntries(ip.map(x => [x.modul_id, x]));
  const son = {}; for (const s of ss) if (!(s.modul_id in son)) son[s.modul_id] = s;
  for (const a of ak) a.moduller = mo.filter(m => m.akademi_id === a.id && (m.yayinda || S.profil.rol === 'admin'));
  return { ak, ipm, son };
}
export const durum = (ipm, id) => ipm[id]?.tamamlandi_at ? 'tamam' : ipm[id] ? 'devam' : 'yok';
const durumChip = (d) => d === 'tamam' ? h('span', { class: 'chip ok' }, 'Tamamlandı') : d === 'devam' ? h('span', { class: 'chip dev' }, 'Devam ediyor') : h('span', { class: 'chip' }, 'Başlanmadı');

function modulKarti(m, ipm, a) {
  const d = durum(ipm, m.id);
  return h('a', { class: 'mk', href: `#/modul/${m.id}` },
    h('div', { class: 'im' }, m.gorsel_url ? h('img', { src: medyaUrl(m.gorsel_url), alt: '', loading: 'lazy' }) : null, h('span', { class: 'no' }, `Modül ${m.sira}`), !m.gorsel_url ? 'RE/MAX' : null),
    h('div', { class: 'gv' },
      h('div', { class: 'meta' }, durumChip(d), h('span', null, `⏱ ${m.sure_dk} dk`), !m.yayinda ? h('span', { class: 'chip tas' }, 'Taslak') : null),
      h('h3', null, m.baslik), h('p', null, m.aciklama || ''),
      h('span', { class: 'btn sm' }, d === 'tamam' ? 'Tekrar aç' : d === 'devam' ? 'Devam et' : 'Eğitime başla')));
}

export function ozet(ak, ipm, son) {
  const yay = ak.filter(a => a.yayinda).flatMap(a => a.moduller.filter(m => m.yayinda));
  const tam = yay.filter(m => durum(ipm, m.id) === 'tamam').length;
  const dev = yay.filter(m => durum(ipm, m.id) === 'devam');
  const yok = yay.filter(m => durum(ipm, m.id) === 'yok');
  const devam = dev.sort((a, b) => new Date(ipm[b.id].son_erisim) - new Date(ipm[a.id].son_erisim))[0] || null;
  const sirada = yok[0] || null;
  const puanlar = yay.map(m => son[m.id]?.puan).filter(p => p !== undefined);
  const ort = puanlar.length ? Math.round(puanlar.reduce((a, b) => a + b, 0) / puanlar.length) : null;
  return { toplam: yay.length, tam, dev: dev.length, yok: yok.length, devam, sirada, ort, p: yuzde(tam, yay.length) };
}

async function ana() {
  const { ak, ipm, son } = await katalog();
  const o = ozet(ak, ipm, son);
  const gor = ak.filter(a => a.yayinda || S.profil.rol === 'admin');
  const durumYazi = o.ort === null ? 'Henüz değerlendirme yok' : o.ort >= 70 ? `Başarılı (ort. %${o.ort})` : `Gelişmeli (ort. %${o.ort})`;
  const s = (b, t) => h('div', { class: 'stat' }, h('b', null, b), h('span', null, t));
  mount(
    h('div', { class: 'hero' }, h('h1', null, `Merhaba ${S.profil.ad.split(' ')[0]},`), h('p', { class: 'sl' }, 'Gayrimenkul pazarlamasında fark yaratmaya hazır mısınız?'),
      h('p', { style: 'margin:12px 0 0;font-weight:700' }, `Genel ilerleme %${o.p}`), bar(o.p)),
    h('div', { class: 'stats' }, s(`${o.tam}/${o.toplam}`, 'Tamamlanan eğitim'), s(o.dev, 'Devam eden'), s(o.yok, 'Başlanmadı'), s(durumYazi, 'Başarı durumu')),
    h('div', { class: 'grid', style: 'margin-bottom:6px' },
      o.devam ? h('a', { class: 'card', href: `#/modul/${o.devam.id}`, style: 'text-decoration:none;color:inherit' }, h('span', { class: 'chip dev' }, 'Devam eden eğitim'), h('h3', { style: 'margin:8px 0 2px' }, `Modül ${o.devam.sira} · ${o.devam.baslik}`), h('span', { class: 'btn sm' }, 'Devam et')) : null,
      o.sirada ? h('a', { class: 'card', href: `#/modul/${o.sirada.id}`, style: 'text-decoration:none;color:inherit' }, h('span', { class: 'chip' }, 'Sıradaki eğitim'), h('h3', { style: 'margin:8px 0 2px' }, `Modül ${o.sirada.sira} · ${o.sirada.baslik}`), h('span', { class: 'btn sm navy' }, 'Eğitime başla')) : null,
      !o.sirada && !o.devam && o.toplam ? h('div', { class: 'ok-box' }, 'Tüm eğitimleri tamamladınız. Tebrikler!') : null),
    ...gor.map(a => {
      const t = a.moduller.filter(m => m.yayinda).length, c = a.moduller.filter(m => m.yayinda && durum(ipm, m.id) === 'tamam').length;
      return h('section', null,
        h('h2', null, a.baslik, ' ', !a.yayinda ? h('span', { class: 'chip tas' }, 'Taslak') : null),
        a.slogan ? h('p', { class: 'muted', style: 'font-style:italic;margin-top:-6px' }, a.slogan) : null,
        h('div', { class: 'meta', style: 'margin-bottom:10px' }, h('span', null, `${c}/${t} modül tamamlandı · %${yuzde(c, t)}`)), bar(yuzde(c, t), c === t && t > 0),
        h('div', { class: 'grid', style: 'margin-top:14px' }, a.moduller.map(m => modulKarti(m, ipm, a))),
        c === t && t > 0 ? h('div', { style: 'margin-top:14px' }, h('a', { class: 'btn navy', href: `#/belge-akademi/${a.id}` }, '🏅 Akademi başarı belgesi')) : null,
        !a.moduller.length ? h('p', { class: 'muted' }, 'Bu akademiye henüz modül eklenmedi.') : null);
    }),
    !gor.length ? h('div', { class: 'card' }, 'Şu anda yayında bir akademi bulunmuyor.') : null);
}

function kopyala(metin) {
  const ok = () => toast('Kopyalandı');
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(metin).then(ok, () => eski(metin, ok)); else eski(metin, ok);
}
function eski(metin, ok) { const t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = metin; document.body.append(t); t.select(); try { document.execCommand('copy'); ok(); } catch { toast('Kopyalanamadı, metni elle seçin', true); } t.remove(); }

function videoEl(url) {
  const u = medyaUrl(url);
  let m = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  if (m) return h('iframe', { src: `https://www.youtube-nocookie.com/embed/${m[1]}`, style: 'width:100%;aspect-ratio:16/9;border:0;border-radius:12px', allowfullscreen: true, loading: 'lazy', title: 'Video' });
  m = u.match(/vimeo\.com\/(\d+)/);
  if (m) return h('iframe', { src: `https://player.vimeo.com/video/${m[1]}`, style: 'width:100%;aspect-ratio:16/9;border:0;border-radius:12px', allowfullscreen: true, loading: 'lazy', title: 'Video' });
  return h('video', { src: u, controls: true, playsinline: true, preload: 'metadata', style: 'width:100%;border-radius:12px;background:#000' });
}
const sema = (u) => /\.svg(\?|$)/.test(u) ? ' sema' : '';
const img = (u, alt) => h('img', { src: medyaUrl(u), alt: alt || '', loading: 'lazy' });

export function blokCiz(b) {
  switch (b.t) {
    case 'p': return h('p', { style: 'white-space:pre-line' }, b.x);
    case 'h': return h('h2', null, b.x);
    case 'liste': return h('ul', { class: 'list' }, (b.items || []).map(i => h('li', null, i)));
    case 'mesaj': return h('div', { class: 'msg' }, b.x);
    case 'gorsel': return h('figure', { style: 'margin:12px 0' }, h('div', { class: sema(b.url).trim() }, img(b.url, b.alt)), b.alt ? h('figcaption', { class: 'muted', style: 'font-size:14px' }, b.alt) : null);
    case 'video': return h('div', { style: 'margin:12px 0' }, b.baslik ? h('h3', null, b.baslik) : null, videoEl(b.url));
    case 'karsilastir': return h('div', { class: 'dd', style: 'margin:12px 0' },
      h('div', null, h('div', { class: sema(b.dogru.gorsel).trim() }, img(b.dogru.gorsel, 'Doğru')), h('div', { class: 'tx' }, h('span', { class: 'chip ok' }, 'Doğru'), ' ', b.dogru.x)),
      h('div', { class: 'yanlis' }, h('div', { class: sema(b.yanlis.gorsel).trim() }, img(b.yanlis.gorsel, 'Yanlış')), h('div', { class: 'tx' }, h('span', { class: 'chip', style: 'background:#fdecee;color:#b3141f' }, 'Yanlış'), ' ', b.yanlis.x)));
    case 'kartlar': return h('div', { class: 'cards2', style: 'margin:12px 0' }, (b.items || []).map(i => h('div', { class: 'c' }, i.gorsel ? h('div', { class: sema(i.gorsel).trim() }, img(i.gorsel, i.baslik)) : null, h('div', { class: 'tx' }, h('h3', { style: 'margin:0 0 4px' }, i.baslik), h('div', null, i.x)))));
    case 'tablo': return h('div', { class: 'tw', style: 'margin:12px 0' }, h('table', null, h('thead', null, h('tr', null, (b.basliklar || []).map(x => h('th', null, x)))), h('tbody', null, (b.satirlar || []).map(r => h('tr', null, r.map(c => h('td', null, c)))))));
    case 'kopya': return h('div', { class: 'kopya', style: 'margin:12px 0' }, h('b', null, b.baslik || 'Kopyalanabilir metin'), h('pre', null, b.x), h('button', { class: 'btn sm', onclick: () => kopyala(b.x) }, '📋 Kopyala'));
    case 'link': return h('p', null, h('a', { class: 'btn navy', href: b.url, target: '_blank', rel: 'noopener' }, b.x || 'Siteye git ↗'));
    case 'ofis': { const o = S.ofis; return o ? h('div', { class: 'ofis', style: 'margin:12px 0' }, h('b', null, `${o.ad || 'RE/MAX Doğuş'} ofisi`), h('p', { style: 'margin:4px 0' }, o.adres), o.telefon ? h('p', { style: 'margin:4px 0' }, '📞 ', h('a', { href: 'tel:' + o.telefon.replace(/\s/g, '') }, o.telefon)) : null, o.harita ? h('a', { class: 'btn sm', href: o.harita, target: '_blank', rel: 'noopener' }, '📍 Yol tarifi') : null) : h('div', { class: 'warn-box' }, 'Ofis adresi henüz tanımlanmadı.'); }
    default: return null;
  }
}

async function modul(id) {
  let m;
  try { await rpc('ders_ac', { p_modul: id }); } catch (e) { throw new Error('Modül açılamadı: ' + hata(e)); }
  m = await q(sb.from('moduller').select('*').eq('id', id).single());
  const [ip, sorular, sonuclar, ak] = await Promise.all([
    q(sb.from('ilerleme').select('*').eq('user_id', S.user.id).eq('modul_id', id).single()),
    rpc('sorulari_getir', { p_modul: id }),
    q(sb.from('sinav_sonuclari').select('puan,gecti,created_at').eq('user_id', S.user.id).eq('modul_id', id).eq('bitti', true).order('created_at', { ascending: false })),
    q(sb.from('akademiler').select('baslik,slug').eq('id', m.akademi_id).single())
  ]);
  const st = { ip, sonuclar };
  const kt = m.kontrol || [];
  const ic = m.icerik || {};
  const kutu = h('div'); const tamamKutu = h('div');

  const isaretli = () => kt.filter(k => (st.ip.kontrol || []).includes(k.id)).length;
  const gecti = () => st.sonuclar.some(s => s.gecti);
  const eksikler = () => {
    const e = [];
    if (!st.ip.ders_okundu) e.push('Dersi okuyup "Dersi bitirdim" düğmesine basın');
    if (kt.length && isaretli() < kt.length) e.push(`Kontrol listesinde ${kt.length - isaretli()} madde tamamlanmadı`);
    if (sorular.length && !gecti()) e.push('Değerlendirmeyi en az %70 ile geçin');
    return e;
  };
  function tamamCiz() {
    const e = eksikler(); const tam = !!st.ip.tamamlandi_at;
    tamamKutu.replaceChildren(
      h('h2', null, 'Modül durumu'),
      tam ? h('div', { class: 'ok-box' }, ic.kontrol_tamam_mesaj ? '✅ ' + ic.kontrol_tamam_mesaj : '✅ Bu modülü tamamladınız.', h('div', { style: 'margin-top:10px' }, h('a', { class: 'btn navy sm', href: `#/belge/${m.id}` }, '🏅 Başarı belgesini aç'))) :
      e.length ? h('div', { class: 'warn-box' }, h('b', null, 'Tamamlamak için eksikler:'), h('ul', { class: 'list' }, e.map(x => h('li', null, x)))) : h('div', { class: 'ok-box' }, 'Tüm gereklilikler tamam. Modülü tamamlayabilirsiniz.'),
      !tam ? h('button', { class: 'btn blok', disabled: e.length > 0, onclick: async (ev) => { ev.target.disabled = true; try { const r = await rpc('modul_tamamla', { p_modul: m.id }); if (r.tamam) { st.ip = await q(sb.from('ilerleme').select('*').eq('user_id', S.user.id).eq('modul_id', m.id).single()); toast('Modül tamamlandı 🎉'); } else toast(r.eksik.join(' · '), true); } catch (x) { toast(hata(x), true); } tamamCiz(); } }, 'Modülü tamamla') : null);
  }

  // kontrol listesi
  function kontrolCiz() {
    if (!kt.length) { kutu.replaceChildren(); return; }
    const n = isaretli();
    kutu.replaceChildren(
      h('h2', null, m.kontrol_baslik || 'Uygulama kontrol listesi'),
      h('div', { class: 'row sp' }, h('span', { class: 'muted' }, `${n}/${kt.length} madde`), h('b', null, `%${yuzde(n, kt.length)}`)), bar(yuzde(n, kt.length), n === kt.length),
      kt.map(k => { const on = (st.ip.kontrol || []).includes(k.id); const cb = h('input', { type: 'checkbox', checked: on, disabled: !!st.ip.tamamlandi_at && false }); const lb = h('label', { class: 'check' + (on ? ' on' : '') }, cb, h('span', null, k.metin));
        cb.addEventListener('change', async () => { const v = cb.checked; try { st.ip = await rpc('kontrol_isaretle', { p_modul: m.id, p_madde: k.id, p_deger: v }); } catch (x) { toast(hata(x), true); cb.checked = !v; return; } kontrolCiz(); tamamCiz(); }); return lb; }),
      kt.length && n === kt.length ? h('div', { class: 'ok-box' }, ic.kontrol_tamam_mesaj ? '✅ ' + ic.kontrol_tamam_mesaj : '✅ Kontrol listesi tamamlandı') : null);
  }
  // sınav
  const sinav = h('div');
  function sinavBaslangic() {
    const son = st.sonuclar[0];
    sinav.replaceChildren(h('h2', null, 'Modül değerlendirmesi'),
      h('p', { class: 'muted' }, `${sorular.length} soru. Geçme puanı %70. Her sorudan sonra doğru cevap ve kısa açıklama gösterilir.`),
      son ? h('div', { class: son.gecti ? 'ok-box' : 'warn-box' }, `Son sonucunuz: %${son.puan} (${son.gecti ? 'Başarılı' : 'Geçemedi'}) · ${tarih(son.created_at)}`) : null,
      h('button', { class: 'btn blok', onclick: sinavBaslat }, son ? 'Değerlendirmeyi tekrarla' : 'Değerlendirmeyi başlat'));
  }
  async function sinavBaslat() {
    let deneme; try { deneme = await rpc('sinav_baslat', { p_modul: m.id }); } catch (x) { toast(hata(x), true); return; }
    let i = 0; const sonuc = [];
    const goster = () => {
      const s = sorular[i]; let secim = null, cevaplandi = false;
      const adim = h('div', { class: 'steps' }, sorular.map((_, k) => h('i', { class: k < sonuc.length ? (sonuc[k] ? 'ok' : 'no') : k === i ? 'on' : '' })));
      const fb = h('div'); const btn = h('button', { class: 'btn blok', disabled: true }, 'Cevabı kontrol et');
      const opts = s.secenekler.map((o, k) => { const r = h('input', { type: 'radio', name: 'q', value: k }); const l = h('label', { class: 'opt' }, r, h('span', null, `${String.fromCharCode(65 + k)}) ${o}`)); r.addEventListener('change', () => { if (cevaplandi) return; secim = k; opts.forEach(x => x.classList.remove('sec')); l.classList.add('sec'); btn.disabled = false; }); return l; });
      btn.addEventListener('click', async () => {
        if (!cevaplandi) {
          btn.disabled = true;
          try { const r = await rpc('soru_cevapla', { p_deneme: deneme, p_soru: s.id, p_secim: secim }); cevaplandi = true; sonuc.push(r.dogru_mu);
            opts.forEach((l, k) => { l.querySelector('input').disabled = true; if (k === r.dogru_index) l.classList.add('d'); else if (k === secim) l.classList.add('y'); });
            fb.replaceChildren(h('div', { class: 'ac' }, h('b', null, r.dogru_mu ? '✅ Doğru. ' : `❌ Yanlış. Doğru cevap: ${String.fromCharCode(65 + r.dogru_index)}) ${s.secenekler[r.dogru_index]}. `), r.aciklama));
            btn.textContent = i + 1 < sorular.length ? 'Sonraki soru' : 'Sonucu gör'; btn.disabled = false;
          } catch (x) { toast(hata(x), true); btn.disabled = false; }
        } else if (i + 1 < sorular.length) { i++; goster(); } else bitir();
      });
      sinav.replaceChildren(h('h2', null, `Soru ${i + 1} / ${sorular.length}`), adim, h('div', { class: 'card' }, h('b', null, s.soru), opts), fb, h('div', { style: 'margin-top:12px' }, btn));
    };
    const bitir = async () => {
      try { const r = await rpc('sinav_bitir', { p_deneme: deneme }); st.sonuclar = await q(sb.from('sinav_sonuclari').select('puan,gecti,created_at').eq('user_id', S.user.id).eq('modul_id', m.id).eq('bitti', true).order('created_at', { ascending: false }));
        sinav.replaceChildren(h('h2', null, 'Değerlendirme sonucu'), h('div', { class: r.gecti ? 'ok-box' : 'warn-box' }, `${r.dogru}/${r.toplam} doğru · %${r.puan} · ${r.gecti ? 'Başarılı 🎉' : 'Geçme puanı %70. Konuyu tekrar okuyup yeniden deneyebilirsiniz.'}`), h('button', { class: 'btn gri blok', onclick: sinavBaslangic }, 'Tamam')); tamamCiz();
      } catch (x) { toast(hata(x), true); }
    };
    goster();
  }

  const okuduBtn = h('div');
  function okuduCiz() {
    okuduBtn.replaceChildren(st.ip.ders_okundu ? h('div', { class: 'ok-box' }, '✅ Dersi bitirdiniz. İsterseniz içeriği istediğiniz zaman tekrar okuyabilirsiniz.') : h('button', { class: 'btn blok', onclick: async () => { try { st.ip = await rpc('ders_okundu', { p_modul: m.id }); toast('Ders işaretlendi'); okuduCiz(); kontrolCiz(); tamamCiz(); } catch (x) { toast(hata(x), true); } } }, 'Dersi bitirdim'));
  }

  mount(
    h('div', { class: 'crumb' }, h('a', { href: '#/' }, '← Eğitimlerim'), ' / ', ak.baslik),
    h('div', { class: 'hero navy' }, h('span', { class: 'chip', style: 'background:rgba(255,255,255,.18);color:#fff' }, `Modül ${m.sira} · ⏱ ${m.sure_dk} dk`), h('h1', { style: 'margin-top:10px' }, m.baslik), m.aciklama ? h('p', { class: 'sl' }, m.aciklama) : null),
    m.hedef ? h('div', { class: 'card' }, h('b', null, '🎯 Öğrenme hedefi'), h('p', { style: 'margin:4px 0 0' }, m.hedef)) : null,
    m.mesaj ? h('div', { class: 'msg red' }, `“${m.mesaj}”`) : null,
    (ic.bloklar || []).map(blokCiz),
    (ic.yapilacaklar?.length || ic.kacinilacaklar?.length) ? h('div', { class: 'dd', style: 'margin-top:18px' },
      h('div', { style: 'padding:14px' }, h('h3', { style: 'margin-top:0;color:#1d8a4e' }, '✅ Yapılması gerekenler'), h('ul', { class: 'list' }, (ic.yapilacaklar || []).map(x => h('li', null, x)))),
      h('div', { class: 'yanlis', style: 'padding:14px' }, h('h3', { style: 'margin-top:0;color:#b3141f' }, '⛔ Kaçınılması gerekenler'), h('ul', { class: 'list' }, (ic.kacinilacaklar || []).map(x => h('li', null, x))))) : null,
    h('div', { style: 'margin-top:18px' }, okuduBtn), kutu,
    sorular.length ? sinav : null, tamamKutu);
  okuduCiz(); kontrolCiz(); if (sorular.length) sinavBaslangic(); tamamCiz();
}

async function belge(id, akademi) {
  const prof = S.profil;
  let baslik, tarihi, puan, alt;
  if (akademi) {
    const { ak, ipm, son } = await katalog();
    const a = ak.find(x => x.id === id); if (!a) throw new Error('Akademi bulunamadı');
    const ms = a.moduller.filter(m => m.yayinda);
    if (!ms.length || ms.some(m => durum(ipm, m.id) !== 'tamam')) throw new Error('Akademi belgesi için tüm modüllerin tamamlanması gerekir.');
    baslik = a.baslik; tarihi = ms.map(m => new Date(ipm[m.id].tamamlandi_at)).sort((x, y) => y - x)[0];
    const ps = ms.map(m => son[m.id]?.puan).filter(p => p !== undefined); puan = ps.length ? Math.round(ps.reduce((x, y) => x + y, 0) / ps.length) : null; alt = `${ms.length} modülün tamamı`;
  } else {
    const m = await q(sb.from('moduller').select('id,sira,baslik,akademi_id').eq('id', id).single());
    const ip = await q(sb.from('ilerleme').select('tamamlandi_at').eq('user_id', S.user.id).eq('modul_id', id).maybeSingle());
    if (!ip?.tamamlandi_at) throw new Error('Başarı belgesi için modülün tamamlanması gerekir.');
    const ak = await q(sb.from('akademiler').select('baslik').eq('id', m.akademi_id).single());
    const ss = await q(sb.from('sinav_sonuclari').select('puan').eq('user_id', S.user.id).eq('modul_id', id).eq('bitti', true).eq('gecti', true).order('puan', { ascending: false }).limit(1));
    baslik = `Modül ${m.sira}: ${m.baslik}`; alt = ak.baslik; tarihi = new Date(ip.tamamlandi_at); puan = ss[0]?.puan ?? null;
  }
  mount(h('div', { class: 'belge' },
    h('img', { class: 'lg', src: 'logo.png', alt: 'RE/MAX Doğuş' }), h('div', { style: 'font-weight:800;letter-spacing:2px;color:#050A30;margin-top:8px' }, 'DOĞUŞ AKADEMİ'),
    h('h1', null, 'BAŞARI BELGESİ'), h('p', null, 'Bu belge, aşağıdaki eğitimi başarıyla tamamlayan'), h('div', { class: 'kim' }, prof.ad),
    h('p', null, 'danışmanımıza verilmiştir.'), h('h2', { style: 'margin:18px 0 2px' }, baslik), h('p', { class: 'muted', style: 'margin:0' }, alt),
    h('p', { style: 'margin-top:18px' }, h('b', null, 'Tamamlanma tarihi: '), tarih(tarihi)),
    h('p', null, h('b', null, 'Başarı durumu: '), puan === null ? 'Başarılı' : `Başarılı (%${puan})`),
    h('div', { class: 'alt' }, 'RE/MAX Doğuş · Her ilan bir kartvizit, her sunum bir marka değeridir.')),
    h('div', { class: 'row no-print', style: 'justify-content:center;margin-top:16px' }, h('button', { class: 'btn', onclick: () => window.print() }, '🖨 Yazdır / PDF olarak kaydet'), h('a', { class: 'btn gri', href: '#/' }, 'Geri')));
}

async function sifre() {
  const a = h('input', { type: 'password', autocomplete: 'new-password', id: 's1' }), b = h('input', { type: 'password', autocomplete: 'new-password', id: 's2' });
  const e = h('div');
  mount(h('div', { class: 'login' }, h('div', { class: 'card' }, h('h1', { style: 'font-size:22px' }, 'Yeni şifre belirleyin'), h('p', { class: 'muted' }, 'İlk girişte size verilen geçici şifreyi değiştirmeniz gerekir. En az 8 karakter kullanın.'),
    h('label', { class: 'f', for: 's1' }, 'Yeni şifre'), a, h('label', { class: 'f', for: 's2' }, 'Yeni şifre (tekrar)'), b, e,
    h('button', { class: 'btn blok', style: 'margin-top:14px', onclick: async (ev) => {
      e.replaceChildren();
      if (a.value.length < 8) return e.append(h('div', { class: 'err-box' }, 'Şifre en az 8 karakter olmalı.'));
      if (a.value !== b.value) return e.append(h('div', { class: 'err-box' }, 'Şifreler aynı değil.'));
      ev.target.disabled = true;
      const { error } = await sb.auth.updateUser({ password: a.value });
      if (error) { ev.target.disabled = false; return e.append(h('div', { class: 'err-box' }, hata(error))); }
      await rpc('sifre_degistirildi'); S.profil.sifre_degistir = false; toast('Şifreniz güncellendi'); location.hash = '#/';
    } }, 'Şifreyi kaydet'))));
}

export function kayit() {
  rota(/^#\/$/, ana); rota(/^#\/modul\/([\w-]+)$/, modul); rota(/^#\/belge\/([\w-]+)$/, (id) => belge(id, false)); rota(/^#\/belge-akademi\/([\w-]+)$/, (id) => belge(id, true)); rota(/^#\/sifre$/, sifre);
}
