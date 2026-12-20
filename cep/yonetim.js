/* Doğuş Cep · Yönetim: müşteri takibi raporu (Umut 13.12 "eksikler"). Yalnız broker oturumu.
   Müşteri Takip'ten sayılar (ad/telefon yok) + Danışman Takip'ten mal sahibine rapor ve randevu sayıları. */
const YT = { mt: null, dt: null, ku: null, yukleniyor: false, t: 0 };
async function ytYukle() {
  if (!CO() || !CO().isAdmin || YT.yukleniyor || (YT.t && Date.now() - YT.t < 120000)) return;   // YT.t: başarısız denemede de yeniden çizim döngüsü olmasın
  YT.yukleniyor = true;
  try {
    const [a, b] = await Promise.all([mtApi('ozet').catch(() => null), fetch(PF_API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action: 'cepYonetimEk', token: CO().token }) }).then(r => r.json()).catch(() => null)]);
    if (a && a.ok) YT.mt = a.danismanlar; if (b && b.success) { YT.dt = b.danismanlar; YT.ku = b.kullanim || {}; } YT.t = Date.now();
  } catch (e) {}
  YT.yukleniyor = false;
  if (S.sekme === 'bugun' || S.sekme === 'yaris') ciz();
}
const ytAnahtar = a => { const p = String(a || '').toLocaleLowerCase('tr').trim().split(/\s+/); return p[0] + ' ' + p[p.length - 1]; };
function yonetimTakipKart() {
  if (!CO() || !CO().isAdmin || S.goz) return '';
  if (!YT.mt) { ytYukle(); return `<section class="kart"><h2>Müşteri takibi</h2><div class="iskelet"><i></i><i></i></div></section>`; }
  const idBul = ad => Object.keys(KISI).find(k => ytAnahtar(KISI[k]) === ytAnahtar(ad));
  const L = YT.mt.map(x => { const id = idBul(x.ad), e = (YT.dt && id && YT.dt[id]) || { rapor: 0, randevu: 0 }; return { ...x, id, ...e }; }).sort((a, b) => b.geciken - a.geciken || b.sessiz - a.sessiz);
  const h = (v, kotu) => `<td class="${kotu ? 'kotu' : ''}">${v}</td>`;
  return `<section class="kart"><h2>Müşteri takibi</h2><p class="not">Geciken: planlanan arama günü geçti, not yok. Sessiz: 14+ gündür temas yok. Not ve Yeni bu hafta; mal sahibine rapor son 7 gün; randevu ±7 gün.</p>
  <div class="scroll"><table class="t"><thead><tr><th scope="col">Danışman</th><th scope="col">Müşteri</th><th scope="col">Geciken</th><th scope="col">Sessiz</th><th scope="col">Not</th><th scope="col">Yeni</th><th scope="col">Rapor</th><th scope="col">Randevu</th></tr></thead><tbody>
  ${L.map(x => `<tr><th scope="row">${esc(x.id ? KISA(x.id) : x.ad.split(' ')[0])}</th>${h(x.musteri)}${h(x.geciken, x.geciken > 0)}${h(x.sessiz, x.sessiz > 5)}${h(x.haftaNot, x.haftaNot === 0)}${h(x.yeni)}${h(x.rapor)}${h(x.randevu)}</tr>`).join('')}
  </tbody></table></div></section>`;
}
/* Bugün Cep'i açanlar (Umut 20.12: Cep'in başarısı kullanımla ölçülür). Kaynak: DT CepKullanim sayfası, cepYonetimEk.
   Açmayanlar üstte; bugün açılış sayısı, ilk/son saat ve son 7 günde kaç gün açtığı. */
function yonetimKullanimKart() {
  if (!CO() || !CO().isAdmin || S.goz) return '';
  if (!YT.ku) { ytYukle(); return `<section class="kart"><h2>Bugün Cep'i açanlar</h2><div class="iskelet"><i></i><i></i></div></section>`; }
  const L = IDS.map(id => ({ id, ...(YT.ku[id] || { bugun: 0, ilk: '', son: '', gun7: 0 }) })).sort((a, b) => (a.bugun > 0) - (b.bugun > 0) || a.gun7 - b.gun7 || b.bugun - a.bugun);
  const acan = L.filter(x => x.bugun > 0).length;
  return `<section class="kart ypkul"><div class="sb"><h2>Bugün Cep'i açanlar</h2><small><b>${acan}/${IDS.length}</b> danışman</small></div>
  <p class="not">Açılış: bugün kaç kez açtı. 7 gün: son 7 günün kaçında açtı. Açmayanlar üstte.</p>
  <div class="scroll"><table class="t"><thead><tr><th scope="col">Danışman</th><th scope="col">Bugün</th><th scope="col">İlk · Son</th><th scope="col">7 gün</th></tr></thead><tbody>
  ${L.map(x => `<tr><th scope="row">${esc(KISA(x.id))}</th><td class="${x.bugun ? '' : 'kotu'}">${x.bugun || 'açmadı'}</td><td>${x.bugun ? esc(x.ilk + (x.son && x.son !== x.ilk ? ' · ' + x.son : '')) : '—'}</td><td class="${x.gun7 <= 2 ? 'kotu' : ''}">${x.gun7}/7</td></tr>`).join('')}
  </tbody></table></div></section>`;
}
