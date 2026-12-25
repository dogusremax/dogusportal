/* Doğuş Cep · Eski adresten taşıma (Umut 25.12.2026 "arkada uygulama bırakma").
   Kapanış ve Matbu dogusremax.github.io'dan Cep'in kendi adresine geçti. Cep içinde yarım kalmış Matbu taslakları, sunucuya gitmemiş kapanış
   kayıtları ve Umut Bey'in gider listesi eski adresin deposunda durur; bu dosya onları cihaz başına bir kez buraya kopyalar.
   Eski depodan hiçbir şey silinmez, burada zaten olan kaydın üzerine yazılmaz. (Bekleyen Yer Gösterme formları ayrıca kuyruk.js ile gider.) */
{
const TS_ADRES = 'https://dogusremax.github.io', TS_AD = 'cep_tasima_v1';
const tsOku = (k, bos) => { try { return JSON.parse(localStorage.getItem(k)) || bos; } catch (e) { return bos; } };
function tsYaz(v) {
  let hepsi = true;
  const koy = (k, d) => { try { localStorage.setItem(k, d); } catch (e) { hepsi = false; } };
  Object.keys(v.taslak || {}).forEach(k => { if (/^evrak_draft_/.test(k) && localStorage.getItem(k) === null) koy(k, String(v.taslak[k])); });
  const kay = (Array.isArray(v.kayit) ? v.kayit : []).filter(r => r && r.id);
  if (kay.length) {
    const L = tsOku('kapanis_records_v2', []), B = tsOku('kapanis_records_v2_pending', {}), var_ = new Set(L.map(r => String(r.id)));
    kay.forEach(r => { const id = String(r.id); if (!var_.has(id)) L.push(r); if (!B[id]) B[id] = 1; });   // 1: "eski" sayılır, Kapanış Formu ilk açılışta sunucuda yoksa gönderir
    koy('kapanis_records_v2', JSON.stringify(L)); koy('kapanis_records_v2_pending', JSON.stringify(B));
  }
  if (Array.isArray(v.gider) && v.gider.length) {
    const G = tsOku('kapanis_expenses', []), var_ = new Set(G.map(x => String(x.id)));
    koy('kapanis_expenses', JSON.stringify(G.concat(v.gider.filter(x => x && !var_.has(String(x.id))))));
  }
  const yg = (Array.isArray(v.yg) ? v.yg : []).filter(k => k && k.kid && k.body);
  if (yg.length) { const L = tsOku('yg_bekleyen', []), var_ = new Set(L.map(k => k.kid)); koy('yg_bekleyen', JSON.stringify(L.concat(yg.filter(k => !var_.has(k.kid))))); }   // kuyruk.js gönderir
  return hepsi;
}
/* Eski adresi doğrudan (Cep dışında) kullanan kişinin yarım işleri: eski sayfa Cep'e yönlenirken # bölümünde verir (matbuevraklar/yonlendir.js, cep/index.html) */
if (window.CEP_TASI) {
  try { if (!tsYaz(JSON.parse(decodeURIComponent(escape(atob(window.CEP_TASI)))))) alert('Eski sayfadaki yarım işlerin bir kısmı bu telefona sığmadı. Eski sayfada duruyorlar, silinmediler.'); }
  catch (e) { console.warn('CEP_TASI', e); }
  delete window.CEP_TASI;
}
let tsBekle = null;
window.cepTasi = () => {
  const o = window.cepOturum && window.cepOturum();
  if (!o || tsBekle || !navigator.onLine) return Promise.resolve();
  try { if (localStorage.getItem(TS_AD)) return Promise.resolve(); } catch (e) { return Promise.resolve(); }
  tsBekle = new Promise(ok => {
    const f = document.createElement('iframe'); f.title = 'Taşıma'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px;top:0;border:0;opacity:0';
    const bitir = () => { clearTimeout(z); window.removeEventListener('message', al); f.remove(); tsBekle = null; ok(); };
    const al = e => {
      if (e.origin !== TS_ADRES || e.source !== f.contentWindow || !e.data || !e.data.cepTasima) return;
      try { if (tsYaz(e.data.cepTasima)) localStorage.setItem(TS_AD, String(Date.now())); } catch (x) { console.warn('cepTasi', x); }
      bitir();
    };
    const z = setTimeout(bitir, 8000);   // eski adres cevap vermezse bekletmez, sonraki açılışta yeniden dener
    window.addEventListener('message', al);
    f.src = TS_ADRES + '/matbuevraklar/tasima.html'; document.body.appendChild(f);
  });
  return tsBekle;
};
setTimeout(() => window.cepTasi(), 2500);
}
