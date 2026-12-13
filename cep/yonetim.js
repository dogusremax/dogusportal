/* Doğuş Cep · Yönetim: müşteri takibi raporu (Umut 13.12 "eksikler"). Yalnız broker oturumu.
   Müşteri Takip'ten sayılar (ad/telefon yok) + Danışman Takip'ten mal sahibine rapor ve randevu sayıları. */
const YT = { mt: null, dt: null, yukleniyor: false, t: 0 };
async function ytYukle() {
  if (!CO() || !CO().isAdmin || YT.yukleniyor || (YT.t && Date.now() - YT.t < 120000)) return;   // YT.t: başarısız denemede de yeniden çizim döngüsü olmasın
  YT.yukleniyor = true;
  try {
    const [a, b] = await Promise.all([mtApi('ozet').catch(() => null), fetch(PF_API, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action: 'cepYonetimEk', token: CO().token }) }).then(r => r.json()).catch(() => null)]);
    if (a && a.ok) YT.mt = a.danismanlar; if (b && b.success) YT.dt = b.danismanlar; YT.t = Date.now();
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
