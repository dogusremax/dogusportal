/* Doğuş Cep · Yetki uzatma (Umut 13.12): yetki bitişine 15 gün kala (ve bittikten sonraki 7 gün) Bugün kartı.
   Mal sahibine uzatma mesajı, portföyün kendi verisiyle: toplam ve son 30 gün gösterim, müşteri geri bildirimleri,
   portföy linkine bakış. Uzatılan yetki Kaydet › Yetki ile yüklenir; portföy bitiş tarihi oradan kendiliğinden güncellenir.
   Hiçbir mesaj otomatik gitmez. */
const YU_GOR = 'cep_yu_gor_v1';
const yuGor = () => { try { return JSON.parse(localStorage.getItem(YU_GOR) || '{}'); } catch (e) { return {}; } };
function yuListe() {
  const g = yuGor();
  return (PF.liste || []).filter(p => (p.durum === 'Yayında' || p.durum === 'Opsiyonlu') && !g[p.anahtar + '|' + p.bitis])
    .filter(p => { const k = pfKalan(p); return k !== null && k <= 15 && k >= -7; }).sort((a, b) => pfKalan(a) - pfKalan(b));
}
function yuOzet(p) {
  const G = p.gosterim || [], son30 = G.filter(x => gunFark(x.tarih) <= 30).length;
  const cevap = G.map(x => x.mgb && x.mgb.cevap).filter(Boolean);
  const begen = cevap.filter(c => /^Çok beğendim|^Beğendim, tekrar/.test(c)).length, pahali = cevap.filter(c => /fiyat yüksek/.test(c)).length;
  const bakis = (PF.vitrin || []).filter(v => v.anahtar === p.anahtar).reduce((s, v) => s + (+v.goruntu || 0), 0);
  return { toplam: G.length, son30, begen, pahali, cevap: cevap.length, bakis };
}
function yuMesaj(p) {
  const o = yuOzet(p), k = pfKalan(p), ad = String(p.malSahibi || '').split(' ')[0];
  const ne = p.tur === 'Kiralık' ? 'kiralama' : 'satış';
  const parca = [];
  if (o.toplam) parca.push(`eviniz ${o.toplam} kez gösterildi${o.son30 ? ` (son 30 günde ${o.son30})` : ''}`);
  if (o.bakis) parca.push(`ilan linkimiz ${o.bakis} kez incelendi`);
  if (o.begen) parca.push(`${o.begen} ziyaretçi evi beğendiğini söyledi`);
  return `Merhaba${ad ? ' ' + ad : ''}, ${pfKisaAdres(p.adres)} için yetki sözleşmemiz ${pfGun(p.bitis)} tarihinde ${k < 0 ? 'doldu' : 'doluyor'}. `
    + (parca.length ? `Bu süreçte ${parca.join(', ')}. ` : '')
    + `${ne[0].toUpperCase() + ne.slice(1)} sürecini kesintisiz sürdürmek için yetkimizi uzatalım; ilanlar yayından kalkmadan devam eder. `
    + `Uygun olduğunuz bir gün imza için uğrayabilirim, ya da size en uygun saati yazın. ${CO().name}, RE/MAX Doğuş`;
}
function bugunYetkiUzat() {
  if (!CO() || CO().isAdmin || S.goz || !PF.liste) return '';
  const L = yuListe(); if (!L.length) return '';
  return `<section class="kart yukart"><div class="sb"><h2>📝 Yetki uzatma zamanı</h2><b class="num">${L.length}</b></div>
    <p class="not">Yetki bitmeden mal sahibiyle görüşmek için uygun zaman. Mesajda portföyün kendi rakamları hazır.</p>
    ${L.slice(0, 4).map(p => { const k = pfKalan(p), o = yuOzet(p); return `<div class="krsatir">
      <div class="f"><b>${esc(pfKisaAdres(p.adres))}</b><small>${esc([p.tur, p.bedel && TLF(p.bedel), p.malSahibi].filter(Boolean).join(' · '))}</small>
        <span class="krtarih">${esc(pfGun(p.bitis))} · ${k < 0 ? `<em>${-k} gün önce bitti</em>` : k === 0 ? '<em>bugün bitiyor</em>' : k + ' gün kaldı'}</span>
        <span class="yuozet">${o.toplam} gösterim (30 günde ${o.son30})${o.bakis ? ` · ${o.bakis} link bakışı` : ''}${o.cevap ? ` · ${o.begen} beğeni${o.pahali ? `, ${o.pahali} "fiyat yüksek"` : ''}` : ''}</span></div>
      <div class="fdbtn">${p.tel ? `<button class="ana" type="button" data-yumesaj="${esc(p.anahtar)}">Uzatma mesajı</button>` : ''}<button class="ana ikincil" type="button" data-yuyukle="1">Yeni yetkiyi yükle</button><button class="link" type="button" data-yugor="${esc(p.anahtar + '|' + p.bitis)}">Gizle</button></div>
      ${o.pahali >= 2 ? '<p class="not kucuk">Birden fazla ziyaretçi fiyatı yüksek buldu: uzatırken fiyatı da konuşmak için Bölge fiyatı ekranı yardımcı olur.</p>' : ''}</div>`; }).join('')}
  </section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.yugor) { const g = yuGor(); g[d.yugor] = 1; try { localStorage.setItem(YU_GOR, JSON.stringify(g)); } catch (x) {} ciz(); return; }
  if (d.yuyukle) { S.sekme = 'kaydet'; S.tur = 'yetki'; ciz(); window.scrollTo(0, 0); return; }
  if (d.yumesaj) {
    const p = (PF.liste || []).find(x => x.anahtar === d.yumesaj); if (!p) return;
    hmAc({ ad: String(p.malSahibi || '').split(' ')[0], tel: p.tel }, 'bugun');
    HM.sec = 'yetkiuzat'; HM.metin = yuMesaj(p); ciz();
  }
});
