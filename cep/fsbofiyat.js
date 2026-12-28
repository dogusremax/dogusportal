/* Doğuş Cep · FSBO "fiyat düşürdü" uyarısı (Umut 13.12). Kaynak: whatsapp-service FSBO sayfası; sahibinden mailinde fiyat
   düşünce Bayrak.sonDusus yazılır, DT cepVeri "fsboDusen" (son 14 gün) olarak getirir. Daha önce aradığın ilan öne çıkar:
   fiyat düşüren mal sahibi esnemeye başlamıştır, tekrar aramanın en iyi anıdır. Hiçbir mesaj otomatik gitmez. */
const FD_GOR = 'cep_fd_gor_v1';
const fdGor = () => { try { return JSON.parse(localStorage.getItem(FD_GOR) || '{}'); } catch (e) { return {}; } };
function fdBuHaftaAradim(id) { const wk = BU(); return S.kayitlar.some(x => x.k === (CO() || {}).id && x.t === 'fsbo' && x.ilan === id && haftaKey(x.ts) === wk); }
function fdYuzde(f) { const a = Number(String(f.eskiFiyat || '').replace(/\D/g, '')), b = Number(String(f.fiyat || '').replace(/\D/g, '')); return a && b && b < a ? Math.round((a - b) / a * 100) : 0; }
function fdListe() {
  const g = fdGor(), L = (S.fsboDusen || []).filter(f => !g[f.id + '|' + f.dusus]);
  return L.sort((a, b) => (b.aradin - a.aradin) || (a.dusus < b.dusus ? 1 : -1));
}
/* Kaydet > FSBO listesi: normal liste + listede olmayan fiyat düşürenler (daha önce aranmış ya da eski ilanlar) */
function fsboKaydetListe() {
  const ids = new Set((S.fsboListe || []).map(f => f.id));
  const dusen = new Map((S.fsboDusen || []).map(f => [f.id, f]));
  return [...(S.fsboDusen || []).filter(f => !ids.has(f.id)), ...(S.fsboListe || []).map(f => dusen.get(f.id) || f)];
}
function bugunFsboDusus() {
  if (!CO() || CO().isAdmin || S.goz) return '';
  const L = fdListe(); if (!L.length) return '';
  return `<section class="kart fdkart"><div class="sb"><h2>📉 FSBO fiyat düşürdü</h2><b class="num">${L.length}</b></div>
    <p class="not">Fiyat düşüren mal sahibi esnemeye başlamıştır. Tekrar aramanın tam zamanı.</p>
    ${L.slice(0, 4).map(f => { const y = fdYuzde(f), ar = fdBuHaftaAradim(f.id); return `<div class="fdsatir">
      <div class="f"><b>${esc(f.baslik || 'İlan')}</b><small>${f.sahip ? esc(f.sahip) + ' · ' : ''}${esc(f.oda || '')}${f.oda ? ' · ' : ''}${esc(f.tur)} · ${esc(pfGun(f.dusus))}</small>
        <span class="fdfiyat"><s>${esc(TLF(f.eskiFiyat))}</s> → <b>${esc(TLF(f.fiyat))}</b>${y ? ` <em>%${y} indirim</em>` : ''}</span>
        ${f.aradin ? '<span class="pill yesil">Daha önce aradınız</span>' : ''}${ar ? '<span class="pill">Bu hafta aradınız ✓</span>' : ''}</div>
      <div class="fdbtn">${f.tel ? `<a class="ana" href="${telAra(f.tel)}">Ara</a>` : ''}${f.link ? `<a class="ana ikincil" href="${esc(f.link)}" target="_blank" rel="noopener">İlan</a>` : ''}<button class="ana ikincil" type="button" data-fdmesaj="${esc(f.id)}">Mesaj</button><button class="link" type="button" data-fdgor="${esc(f.id + '|' + f.dusus)}">Gördüm</button></div>
    </div>`; }).join('')}
    <button class="link" type="button" data-fdkaydet="1">Aradıktan sonra Kaydet › FSBO'dan işaretlenir</button></section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.fdgor) { const g = fdGor(); g[d.fdgor] = 1; try { localStorage.setItem(FD_GOR, JSON.stringify(g)); } catch (x) {} ciz(); return; }
  if (d.fdkaydet) { S.sekme = 'kaydet'; S.tur = 'fsbo'; ciz(); window.scrollTo(0, 0); return; }
  if (d.fdmesaj) {
    const f = (S.fsboDusen || []).find(x => x.id === d.fdmesaj); if (!f) return;
    hmAc({ ad: f.sahip || '', tel: f.tel, adres: f.baslik, fiyat: f.fiyat, tur: f.tur }, 'bugun');
    const s = hmBul('fsbodusus'); if (s) { HM.sec = 'fsbodusus'; HM.metin = s[2](HM.kisi).replace(/ {2,}/g, ' '); ciz(); }
  }
});
