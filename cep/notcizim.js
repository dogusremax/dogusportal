/* Doğuş Cep · Not Al el yazısı (Umut 16.12): "not kısmına kalemle yazma; tablet ya da telefondan parmakla yazılabilsin,
   akıcı, hızlı ve kusursuz olsun".
   - Aynı kareli sayfanın üstünde şeffaf bir çizim katmanı: klavye yazısı ve el yazısı aynı notta, tek dokunuşla mod geçişi.
   - Pointer Events: kalem basıncı ve eğimi kalınlığa yansır; parmak/farede hız kalınlığı belirler. Birleşik (coalesced)
     olaylar kaçırılmaz, tahmin edilen (predicted) noktalarla mürekkep kalemin ucunda durur. Çizim requestAnimationFrame
     ile, yalnız yeni parçalar çizilerek (her karede tüm sayfa değil) ve gecikmesiz (desynchronized) tuvalde yapılır.
   - Avuç içi: kalem bir kez görüldüyse parmak yazmaz, sayfayı kaydırır; kalem değerken başlamış parmak çizgisi silinir.
     Kalem yokken (telefon) tek parmak yazar, iki parmak sayfayı kaydırır. Çizim alanında yakınlaştırma olmaz.
   - Kayıt: kalem darbeleri vektör olarak (yarım piksel, fark kodlu, 64'lük harflerle) n.cizim alanında; metinle aynı
     otomatik kayıt, internetsiz sıra ve sunucu satırı (CepNot "Çizim" sütunları). */
const NC_RENK = ['#1B2436', '#003DA5', '#DC1C2E'];
const NC_RENK_AD = ['Siyah', 'RE/MAX mavisi', 'Kırmızı'];
const NC_KAL = [1.4, 2.4, 4.2];
const NC_KAL_AD = ['İnce', 'Orta', 'Kalın'];
const NC_SINIR = 170000;               // sunucu 4 hücreye böler (hücre başı 45 bin harf)
const NC = {
  mod: 'klavye', renk: 0, kal: 1, arac: 'kalem', kalemVar: false, parmak: false,
  not: null, L: [], geri: [], ileri: [], cv: null, cx: null, cv2: null, cx2: null, dpr: 1, s: 1, ox: 0, W: 0, H: 0,
  aktif: null, kare: 0, kir: null, dok: new Map(), kay: null, ro: null, gorsel: null, gz: null, onz: new Map(), ipucuGosterildi: false
};
try {
  NC.mod = localStorage.getItem('cep_nt_mod') === 'kalem' ? 'kalem' : 'klavye';
  NC.kalemVar = localStorage.getItem('cep_nt_kalem') === '1';
  const a = JSON.parse(localStorage.getItem('cep_nt_arac') || 'null'); if (a) { NC.renk = a.r | 0; NC.kal = a.k | 0; }
  if (!(NC.renk >= 0 && NC.renk < 3)) NC.renk = 0; if (!(NC.kal >= 0 && NC.kal < 3)) NC.kal = 1;
} catch (e) {}
const ncAracSakla = () => { try { localStorage.setItem('cep_nt_arac', JSON.stringify({ r: NC.renk, k: NC.kal })); } catch (e) {} };

/* ---- vektör kodlama: "1" + "." ile ayrılmış darbeler; darbe = [renk, kalınlık, x0, y0, q0, dx, dy, dq, ...] ---- */
const NC_AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const NC_ALI = {}; for (let i = 0; i < 64; i++) NC_ALI[NC_AL[i]] = i;
function ncVar(a, n) { n = n < 0 ? ((-n) << 1) | 1 : n << 1; do { let c = n & 31; n >>>= 5; if (n) c |= 32; a.push(NC_AL[c]); } while (n); }
function ncKodla(L) {
  if (!L || !L.length) return '';
  const P = ['1'];
  for (const st of L) {
    const a = []; ncVar(a, st.r); ncVar(a, st.k);
    let px = 0, py = 0, pq = 0;
    for (let i = 0; i < st.x.length; i++) {
      const x = Math.round(st.x[i] * 2), y = Math.round(st.y[i] * 2), q = st.q[i];
      ncVar(a, x - px); ncVar(a, y - py); ncVar(a, q - pq); px = x; py = y; pq = q;
    }
    P.push(a.join(''));
  }
  return P.join('.');
}
function ncCoz(s) {
  const L = []; if (!s) return L;
  const P = String(s).split('.'); if (P[0] !== '1') return L;
  for (let j = 1; j < P.length; j++) {
    const v = [], t = P[j]; let n = 0, sh = 0;
    for (let i = 0; i < t.length; i++) { const c = NC_ALI[t[i]]; if (c == null) continue; n |= (c & 31) << sh; if (c & 32) sh += 5; else { v.push((n >>> 1) ^ -(n & 1)); n = 0; sh = 0; } }
    if (v.length < 5) continue;
    const st = { r: Math.min(2, Math.max(0, v[0])), k: Math.min(2, Math.max(0, v[1])), x: [], y: [], q: [] };
    let x = 0, y = 0, q = 0;
    for (let i = 2; i + 2 < v.length; i += 3) { x += v[i]; y += v[i + 1]; q += v[i + 2]; st.x.push(x / 2); st.y.push(y / 2); st.q.push(q); }
    ncKutu(st); L.push(st);
  }
  return L;
}
function ncKutu(st) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (let i = 0; i < st.x.length; i++) { const x = st.x[i], y = st.y[i]; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
  const w = NC_KAL[st.k] * 1.2; st.bb = [a - w, b - w, c + w, d + w];
}
/* Ramer–Douglas–Peucker: gözle görülmeyen ara noktaları at, kalınlık değişimini koru (kayıt küçük kalsın) */
function ncSadele(st) {
  const n = st.x.length; if (n < 3) { ncKutu(st); return st; }
  const tut = new Uint8Array(n); tut[0] = tut[n - 1] = 1;
  const eps = 0.3, Y = [[0, n - 1]];
  while (Y.length) {
    const [a, b] = Y.pop(); let en = 0, ei = -1;
    const ax = st.x[a], ay = st.y[a], dx = st.x[b] - ax, dy = st.y[b] - ay, l2 = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      let t = l2 ? ((st.x[i] - ax) * dx + (st.y[i] - ay) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = ax + t * dx - st.x[i], ey = ay + t * dy - st.y[i], u = ex * ex + ey * ey;
      if (u > en) { en = u; ei = i; }
    }
    if (ei > 0 && en > eps * eps) { tut[ei] = 1; Y.push([a, ei], [ei, b]); }
  }
  let sonq = st.q[0];
  for (let i = 1; i < n - 1; i++) { if (tut[i]) sonq = st.q[i]; else if (Math.abs(st.q[i] - sonq) >= 3) { tut[i] = 1; sonq = st.q[i]; } }
  const o = { r: st.r, k: st.k, x: [], y: [], q: [] };
  for (let i = 0; i < n; i++) if (tut[i]) { o.x.push(Math.round(st.x[i] * 2) / 2); o.y.push(Math.round(st.y[i] * 2) / 2); o.q.push(st.q[i]); }
  ncKutu(o); return o;
}

/* ---- çizim: orta noktalardan geçen ikinci derece Bezier, her parça kendi kalınlığında ---- */
const ncW = (st, i) => NC_KAL[st.k] * st.q[i] / 20 * (NC.wk || 1);   // wk: küçük önizlemede çizgi kalınlaştırma
function ncParca(c, st, i) {   // i. noktayla biten parça (i >= 1): önceki orta noktadan bu orta noktaya
  const x0 = st.x[i - 1], y0 = st.y[i - 1], x1 = st.x[i], y1 = st.y[i];
  c.lineWidth = (ncW(st, i - 1) + ncW(st, i)) / 2;
  c.beginPath();
  if (i === 1) c.moveTo(x0, y0); else c.moveTo((st.x[i - 2] + x0) / 2, (st.y[i - 2] + y0) / 2);
  if (i === 1) c.lineTo((x0 + x1) / 2, (y0 + y1) / 2); else c.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
  c.stroke();
}
function ncKuyruk(c, st) {     // son orta noktadan kalemin ucuna
  const n = st.x.length; if (n < 2) return;
  c.lineWidth = ncW(st, n - 1); c.beginPath();
  c.moveTo((st.x[n - 2] + st.x[n - 1]) / 2, (st.y[n - 2] + st.y[n - 1]) / 2); c.lineTo(st.x[n - 1], st.y[n - 1]); c.stroke();
}
function ncNokta(c, st) { c.beginPath(); c.arc(st.x[0], st.y[0], Math.max(0.6, ncW(st, 0) / 2), 0, Math.PI * 2); c.fill(); }
function ncHazirla(c, st) { c.strokeStyle = c.fillStyle = NC_RENK[st.r] || NC_RENK[0]; c.lineCap = 'round'; c.lineJoin = 'round'; }
function ncDarbe(c, st) {
  ncHazirla(c, st);
  if (st.x.length === 1) return ncNokta(c, st);
  for (let i = 1; i < st.x.length; i++) ncParca(c, st, i);
  ncKuyruk(c, st);
}
function ncHepsi() {
  const c = NC.cx; if (!c) return;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, NC.cv.width, NC.cv.height);
  ncT(c);
  for (const st of NC.L) ncDarbe(c, st);
  if (NC.aktif && NC.aktif.st && NC.aktif.st.x.length) { const st = NC.aktif.st; ncHazirla(c, st); if (st.x.length === 1) ncNokta(c, st); for (let i = 1; i < st.x.length; i++) ncParca(c, st, i); NC.aktif.cizildi = st.x.length; }
}
/* koordinatların başlangıcı yazı sütununun sol kenarı: telefonda yazılan, bilgisayarda da yazıyla aynı hizada durur */
const ncT = c => c.setTransform(NC.dpr * NC.s, 0, 0, NC.dpr * NC.s, NC.dpr * NC.ox, 0);
const ncGenis = L => { let m = 0; for (const st of L) if (st.bb[2] > m) m = st.bb[2]; return m; };
const ncDerin = L => { let m = 0; for (const st of L) if (st.bb[3] > m) m = st.bb[3]; return m; };

/* ---- sayfaya bağlama (her çizimde yeniden çağrılır) ---- */
function ncSayfa() { return document.querySelector('.ntsayfa[data-ntid]'); }
function ncBagla() {
  const sf = ncSayfa(); if (!sf) { if (NC.ro) { NC.ro.disconnect(); NC.ro = null; } return; }
  const id = sf.dataset.ntid, n = ntBul(id); if (!n) return;
  if (NC.not !== id) { NC.not = id; NC.L = ncCoz(n.cizim); NC.geri = []; NC.ileri = []; NC.aktif = null; NC.gorsel = null; }
  NC.cv = sf.querySelector('#ntCz'); NC.cv2 = sf.querySelector('#ntCz2');
  NC.cx = NC.cv.getContext('2d', { desynchronized: true }); NC.cx2 = NC.cv2.getContext('2d', { desynchronized: true });
  NC.W = NC.H = 0;
  sf.dataset.mod = NC.mod;
  const cv = NC.cv;
  cv.addEventListener('pointerdown', ncBas, { passive: false });
  cv.addEventListener('pointermove', ncHareket, { passive: false });
  cv.addEventListener('pointerup', ncBit); cv.addEventListener('pointercancel', ncBit); cv.addEventListener('lostpointercapture', ncBit);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('touchstart', e => { if (NC.mod === 'kalem') e.preventDefault(); }, { passive: false });   // iOS: büyüteç/seçim çıkmasın
  if (NC.ro) NC.ro.disconnect();
  NC.ro = new ResizeObserver(() => ncBoyut()); NC.ro.observe(sf);
  ncYukseklik(); ncBoyut(); ncAracDurum();
}
/* sayfa, el yazısının altına (kalem modunda bolca) boş yer bırakacak kadar uzar */
function ncYukseklik() {
  const sf = ncSayfa(); if (!sf) return;
  const ox = parseFloat(getComputedStyle(sf).paddingLeft) || 0, A = sf.clientWidth - 2 * ox, g = ncGenis(NC.L), s = g > A && A > 0 ? A / g : 1, d = ncDerin(NC.L) * s;
  sf.classList.toggle('cizimli', NC.L.length > 0);
  sf.style.setProperty('--ntcz', Math.ceil(d + (NC.mod === 'kalem' ? Math.max(320, window.innerHeight * 0.45) : (d ? 40 : 0))) + 'px');
}
function ncBoyut() {
  const sf = ncSayfa(); if (!sf || !NC.cv || !NC.cv.isConnected) return;
  const W = sf.clientWidth, H = sf.clientHeight; if (!W || !H) return;
  const ox = parseFloat(getComputedStyle(sf).paddingLeft) || 0, A = W - 2 * ox, g = ncGenis(NC.L), s = g > A ? A / g : 1;
  const Hc = Math.ceil(H / 256) * 256;
  if (W === NC.W && Hc === NC.H && s === NC.s && ox === NC.ox) return;
  if (NC.aktif && W === NC.W && s === NC.s && Hc <= NC.H) return;
  let dpr = Math.min(window.devicePixelRatio || 1, 3);
  const alan = W * Hc * dpr * dpr; if (alan > 6e6) dpr = Math.max(1, Math.sqrt(6e6 / (W * Hc)));
  NC.dpr = dpr; NC.s = s; NC.ox = ox; NC.W = W; NC.H = Hc;
  for (const cv of [NC.cv, NC.cv2]) { cv.width = Math.round(W * dpr); cv.height = Math.round(Hc * dpr); cv.style.width = W + 'px'; cv.style.height = Hc + 'px'; }
  ncT(NC.cx2);
  ncHepsi();
}

/* ---- kalem / parmak / fare ---- */
function ncNoktaEkle(a, ev) {
  const r = a.rect, x = (ev.clientX - r.left - NC.ox) / NC.s, y = (ev.clientY - r.top) / NC.s, t = ev.timeStamp || performance.now();
  const st = a.st, n = st.x.length;
  let f;
  if (a.tip === 'pen' && ev.pressure > 0) {
    let tilt = 0;
    if (typeof ev.altitudeAngle === 'number' && ev.altitudeAngle > 0) tilt = 1 - ev.altitudeAngle / (Math.PI / 2);
    else if (ev.tiltX || ev.tiltY) tilt = Math.min(1, Math.hypot(ev.tiltX || 0, ev.tiltY || 0) / 90);
    f = (0.32 + 1.15 * Math.pow(ev.pressure, 0.85)) * (1 + 0.55 * tilt * tilt);
    a.f = a.f == null ? f : a.f + (f - a.f) * 0.55;
  } else {
    const hiz = n ? Math.hypot(x - a.hx, y - a.hy) / Math.max(1, t - a.t) : 0;   // px/ms
    f = Math.min(1.2, Math.max(0.55, 1.2 - 0.32 * hiz));
    a.f = a.f == null ? 1 : a.f + (f - a.f) * 0.2;
  }
  a.hx = x; a.hy = y; a.t = t;
  // titremeyi alan yumuşatma (kalemde hafif, parmakta biraz daha)
  if (!n) { a.sx = x; a.sy = y; }
  else { const k = a.tip === 'pen' ? 0.18 : 0.38; a.sx += (x - a.sx) * (1 - k); a.sy += (y - a.sy) * (1 - k); }
  const q = Math.max(4, Math.min(40, Math.round(a.f * 20)));
  if (n && Math.hypot(a.sx - st.x[n - 1], a.sy - st.y[n - 1]) < 0.5 / NC.s) { st.q[n - 1] = Math.max(st.q[n - 1], q); return; }
  st.x.push(a.sx); st.y.push(a.sy); st.q.push(q);
}
function ncBas(e) {
  if (NC.mod !== 'kalem') return;
  const tip = e.pointerType || 'mouse';
  if (tip === 'pen' && !NC.kalemVar) { NC.kalemVar = true; try { localStorage.setItem('cep_nt_kalem', '1'); } catch (x) {} }
  if (tip === 'touch') {
    NC.dok.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const kaydir = (NC.kalemVar && !NC.parmak) || NC.dok.size >= 2;
    if (kaydir) {
      if (NC.aktif && NC.aktif.tip === 'touch') ncIptal();   // ikinci parmak ya da avuç: başlamış çizgi silinir
      if (NC.aktif) return;                                  // kalem yazarken dokunuşlar yok sayılır
      ncKaydirBas(e); e.preventDefault(); return;
    }
  }
  if (NC.aktif) {
    if (tip === 'pen' && NC.aktif.tip === 'touch') ncIptal();   // kalem değdi: avuç içi çizgisini at
    else return;
  }
  if (tip === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  try { NC.cv.setPointerCapture(e.pointerId); } catch (x) {}
  const silgi = NC.arac === 'silgi' || e.button === 5 || (e.buttons & 32);
  const a = { id: e.pointerId, tip, rect: NC.cv.getBoundingClientRect(), silgi, sil: [], f: null, cizildi: 0 };
  if (!silgi) a.st = { r: NC.renk, k: NC.kal, x: [], y: [], q: [] };
  NC.aktif = a;
  if (silgi) ncSilgi(a, e); else ncNoktaEkle(a, e);
  ncKareIste();
}
function ncHareket(e) {
  if (NC.kay && NC.dok.has(e.pointerId)) { NC.dok.set(e.pointerId, { x: e.clientX, y: e.clientY }); ncKaydir(); e.preventDefault(); return; }
  if (NC.dok.has(e.pointerId)) NC.dok.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const a = NC.aktif; if (!a || e.pointerId !== a.id) return;
  e.preventDefault();
  const L = (e.getCoalescedEvents && e.getCoalescedEvents()) || []; const olaylar = L.length ? L : [e];
  if (a.silgi) { for (const ev of olaylar) ncSilgi(a, ev); }
  else {
    for (const ev of olaylar) ncNoktaEkle(a, ev);
    const P = (e.getPredictedEvents && e.getPredictedEvents()) || [];
    a.tahmin = P.slice(0, 3).map(ev => [(ev.clientX - a.rect.left - NC.ox) / NC.s, (ev.clientY - a.rect.top) / NC.s]);
  }
  ncKareIste();
}
function ncBit(e) {
  if (NC.dok.has(e.pointerId)) {
    NC.dok.delete(e.pointerId);
    if (NC.kay) { if (NC.dok.size) { NC.kay.c = ncMerkez(); } else ncKaydirBit(); }
  }
  const a = NC.aktif; if (!a || e.pointerId !== a.id) return;
  NC.aktif = null; a.tahmin = null;
  if (a.silgi) {
    ncKir2Temizle();
    if (a.sil.length) { NC.geri.push({ t: '-', L: a.sil }); NC.ileri = []; ncDegisti(); }
    return;
  }
  const st = a.st; if (!st.x.length) return;
  // son parçayı tuvale bas, tahmin katmanını temizle
  const c = NC.cx; ncT(c); ncHazirla(c, st);
  for (let i = Math.max(1, a.cizildi); i < st.x.length; i++) ncParca(c, st, i);
  if (st.x.length === 1) ncNokta(c, st); else ncKuyruk(c, st);
  ncKir2Temizle();
  const son = ncSadele(st);
  if (ncKodla(NC.L.concat([son])).length > NC_SINIR) { ncHepsi(); ntIpucu('Bu sayfa doldu. Yazmaya yeni bir notta devam edilebilir.'); return; }
  NC.L.push(son); NC.geri.push({ t: '+', st: son }); NC.ileri = [];
  ncDegisti();
}
function ncIptal() { NC.aktif = null; ncKir2Temizle(); ncHepsi(); }
/* her karede yalnız yeni parçalar ana tuvale, kalemin ucu ve tahmin üst tuvale */
function ncKareIste() { if (!NC.kare) NC.kare = requestAnimationFrame(ncKare); }
function ncKare() {
  NC.kare = 0; const a = NC.aktif; if (!a) return;
  ncKir2Temizle();
  const c2 = NC.cx2;
  if (a.silgi) {
    if (a.px == null) return;
    const r = 12 / NC.s; c2.lineWidth = 1.5 / NC.s; c2.strokeStyle = 'rgba(11,42,102,.55)'; c2.fillStyle = 'rgba(255,255,255,.55)';
    c2.beginPath(); c2.arc(a.px, a.py, r, 0, Math.PI * 2); c2.fill(); c2.stroke();
    NC.kir = [a.px - r - 2, a.py - r - 2, a.px + r + 2, a.py + r + 2]; return;
  }
  const st = a.st, n = st.x.length, c = NC.cx;
  if (n > a.cizildi) {
    ncT(c); ncHazirla(c, st);
    if (n === 1 && !a.cizildi) { /* tek nokta: kuyrukta gösterilir */ }
    for (let i = Math.max(1, a.cizildi); i < n; i++) ncParca(c, st, i);
    a.cizildi = Math.max(1, n);
  }
  // kalemin ucu: son orta noktadan son noktaya + tahmin edilen birkaç nokta
  ncHazirla(c2, st);
  let mnx = st.x[n - 1], mny = st.y[n - 1], mxx = mnx, mxy = mny;
  const w = ncW(st, n - 1); c2.lineWidth = w;
  c2.beginPath();
  if (n === 1) { c2.arc(st.x[0], st.y[0], Math.max(0.6, w / 2), 0, Math.PI * 2); c2.fill(); }
  else {
    c2.moveTo((st.x[n - 2] + st.x[n - 1]) / 2, (st.y[n - 2] + st.y[n - 1]) / 2); c2.lineTo(st.x[n - 1], st.y[n - 1]);
    mnx = Math.min(mnx, st.x[n - 2]); mny = Math.min(mny, st.y[n - 2]); mxx = Math.max(mxx, st.x[n - 2]); mxy = Math.max(mxy, st.y[n - 2]);
    for (const [x, y] of (a.tahmin || [])) { c2.lineTo(x, y); mnx = Math.min(mnx, x); mny = Math.min(mny, y); mxx = Math.max(mxx, x); mxy = Math.max(mxy, y); }
    c2.stroke();
  }
  const p = w + 2;
  NC.kir = [mnx - p, mny - p, mxx + p, mxy + p];
}
// tahmin katmanını cihaz pikseliyle temizle
function ncKir2Temizle() {
  const c = NC.cx2; if (!c || !NC.kir) return;
  const K = NC.kir; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const k = NC.dpr * NC.s, o = NC.dpr * NC.ox;
  c.clearRect(o + (K[0] - 2) * k, (K[1] - 2) * k, (K[2] - K[0] + 4) * k, (K[3] - K[1] + 4) * k);
  c.restore(); NC.kir = null;
}
/* silgi: dokunduğu darbeyi bütünüyle siler (vektör olduğu için temiz) */
function ncSilgi(a, ev) {
  const x = (ev.clientX - a.rect.left - NC.ox) / NC.s, y = (ev.clientY - a.rect.top) / NC.s;
  const x0 = a.px == null ? x : a.px, y0 = a.py == null ? y : a.py; a.px = x; a.py = y;
  const r = 12 / NC.s; let degisti = false;
  for (let j = NC.L.length - 1; j >= 0; j--) {
    const st = NC.L[j], b = st.bb;
    if (Math.max(x, x0) < b[0] - r || Math.min(x, x0) > b[2] + r || Math.max(y, y0) < b[1] - r || Math.min(y, y0) > b[3] + r) continue;
    const lim = r + ncW(st, 0) / 2; let vur = false;
    for (let i = 0; i < st.x.length && !vur; i++) {
      const px = st.x[i], py = st.y[i], qx = i ? st.x[i - 1] : px, qy = i ? st.y[i - 1] : py;
      if (ncSegMes(px, py, qx, qy, x0, y0, x, y) <= lim) vur = true;
    }
    if (vur) { a.sil.push([j, st]); NC.L.splice(j, 1); degisti = true; }
  }
  if (degisti) ncHepsi();
}
function ncNoktaSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(ax + t * dx - px, ay + t * dy - py); }
function ncSegMes(ax, ay, bx, by, cx, cy, dx, dy) { return Math.min(ncNoktaSeg(ax, ay, cx, cy, dx, dy), ncNoktaSeg(bx, by, cx, cy, dx, dy), ncNoktaSeg(cx, cy, ax, ay, bx, by), ncNoktaSeg(dx, dy, ax, ay, bx, by)); }

/* ---- parmakla kaydırma (çizim alanında tarayıcı kaydırması kapalı; kendimiz yaparız, savurma dahil) ---- */
function ncMerkez() { let x = 0, y = 0; NC.dok.forEach(p => { x += p.x; y += p.y; }); return { x: x / NC.dok.size, y: y / NC.dok.size }; }
function ncKaydirBas(e) { cancelAnimationFrame(NC.savur || 0); NC.kay = { c: ncMerkez(), v: 0, t: e.timeStamp, ilk: ncMerkez(), bas: e.timeStamp }; }
function ncKaydir() {
  const k = NC.kay, c = ncMerkez(), dy = c.y - k.c.y, t = performance.now();
  if (dy) window.scrollBy(0, -dy);
  const dt = Math.max(1, t - (k.tt || t - 16)); k.v = 0.8 * (-dy / dt) + 0.2 * k.v; k.tt = t; k.c = c;
}
function ncKaydirBit() {
  const k = NC.kay; NC.kay = null; if (!k) return;
  const hareket = Math.hypot((k.c.x - k.ilk.x), (k.c.y - k.ilk.y));
  if (hareket < 6 && NC.kalemVar && !NC.parmak) ncParmakIpucu();
  let v = k.v * 16; if (Math.abs(v) < 1) return;
  const adim = () => { window.scrollBy(0, v); v *= 0.94; if (Math.abs(v) > 0.5) NC.savur = requestAnimationFrame(adim); };
  NC.savur = requestAnimationFrame(adim);
}
function ncParmakIpucu() {
  const p = document.getElementById('ntIpucu'); if (!p) return;
  p.innerHTML = 'Kalem algılandı: avuç içi yazmasın diye parmak sayfayı kaydırır. <button type="button" class="link" data-ncparmak="1">Parmakla da yaz</button>';
  p.hidden = false; clearTimeout(p._t); p._t = setTimeout(() => { p.hidden = true; }, 7000);
}

/* ---- değişiklik: not kaydı, sayfa boyu, araç durumu ---- */
function ncDegisti() {
  const n = ntBul(NC.not); if (!n) return;
  n.cizim = ncKodla(NC.L); n.guncel = Date.now(); NC.gorsel = null;
  ncYukseklik(); ncAracDurum();
  ntDegisti(n);
  clearTimeout(NC.gz); NC.gz = setTimeout(ncGorselHazirla, 1500);
}
function ncGeriAl() {
  const x = NC.geri.pop(); if (!x) return;
  if (x.t === '+') { const i = NC.L.lastIndexOf(x.st); if (i >= 0) NC.L.splice(i, 1); }
  else { for (let k = x.L.length - 1; k >= 0; k--) NC.L.splice(Math.min(x.L[k][0], NC.L.length), 0, x.L[k][1]); }
  NC.ileri.push(x); ncHepsi(); ncDegisti();
}
function ncYinele() {
  const x = NC.ileri.pop(); if (!x) return;
  if (x.t === '+') NC.L.push(x.st);
  else for (const [, st] of x.L) { const i = NC.L.indexOf(st); if (i >= 0) NC.L.splice(i, 1); }
  NC.geri.push(x); ncHepsi(); ncDegisti();
}
function ncBirak() { NC.aktif = null; NC.not = null; NC.L = []; NC.geri = []; NC.ileri = []; NC.dok.clear(); NC.kay = null; if (NC.ro) { NC.ro.disconnect(); NC.ro = null; } }

/* ---- araç çubuğu ---- */
const NC_IK = {
  kalem: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4.6L16.5 4.1a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="M14.5 6l3.5 3.5"/></svg>',
  klavye: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7.5 14h9"/></svg>',
  silgi: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 20H20M4.6 14.6l8.8-8.8a2 2 0 0 1 2.8 0l3 3a2 2 0 0 1 0 2.8L12.4 18.4a2 2 0 0 1-1.4.6H8.4a2 2 0 0 1-1.4-.6l-2.4-2.4a2 2 0 0 1 0-2.8z"/><path d="M9 10l6 6"/></svg>',
  geri: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  ileri: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg>'
};
function ncAracHTML(n) {
  if (NC.mod !== 'kalem') return `
    <button id="ntMik" class="ntmik" type="button" data-ntses="1" aria-pressed="false">${NT_IK.mik}<b>Sesle yaz</b></button>
    <button class="ntik ntkalembtn" type="button" data-ntmod="kalem" title="Kalemle yaz">${NC_IK.kalem}<span>Kalem</span></button>
    <button class="ntik${n.sabit ? ' acik' : ''}" type="button" data-ntsabit="1" aria-pressed="${!!n.sabit}" title="${n.sabit ? 'Sabitlemeyi kaldır' : 'Üste sabitle'}">${NT_IK.pin}<span>${n.sabit ? 'Sabit' : 'Sabitle'}</span></button>
    <button class="ntik" type="button" data-ntpay="1" title="Paylaş">${NT_IK.pay}<span>Paylaş</span></button>
    <button class="ntik kir" type="button" data-ntsil="1" title="Sil">${NT_IK.sil}<span>Sil</span></button>`;
  const kal = NC_KAL[NC.kal];
  return `
    <button class="ntik ntklvbtn" type="button" data-ntmod="klavye" title="Klavyeyle yaz">${NC_IK.klavye}<span>Klavye</span></button>
    <div class="ncrenkler" role="radiogroup" aria-label="Renk">${NC_RENK.map((r, i) => `<button type="button" class="ncrenk${NC.arac === 'kalem' && NC.renk === i ? ' secili' : ''}" role="radio" aria-checked="${NC.arac === 'kalem' && NC.renk === i}" data-ncrenk="${i}" title="${NC_RENK_AD[i]}" style="--r:${r}"><i></i></button>`).join('')}</div>
    <button class="ntik nckal" type="button" data-nckal="1" title="Kalınlık: ${NC_KAL_AD[NC.kal]}"><i style="--k:${Math.round(kal * 2.2)}px;--r:${NC_RENK[NC.renk]}"></i><span>${NC_KAL_AD[NC.kal]}</span></button>
    <button class="ntik${NC.arac === 'silgi' ? ' acik' : ''}" type="button" data-ncsilgi="1" aria-pressed="${NC.arac === 'silgi'}" title="Silgi">${NC_IK.silgi}<span>Silgi</span></button>
    <button class="ntik ncgi" type="button" data-ncgeri="1" title="Geri al"${NC.geri.length ? '' : ' disabled'}>${NC_IK.geri}<span>Geri</span></button>
    <button class="ntik ncgi" type="button" data-ncileri="1" title="Yinele"${NC.ileri.length ? '' : ' disabled'}>${NC_IK.ileri}<span>İleri</span></button>`;
}
function ncAracCiz() { const a = document.getElementById('ntArac'), n = ntBul(NT.acik); if (!a || !n) return; a.dataset.mod = NC.mod; a.innerHTML = ncAracHTML(n); if (NC.mod === 'klavye' && typeof ntMikCiz === 'function') ntMikCiz(); }
function ncAracDurum() {
  const g = document.querySelector('[data-ncgeri]'), i = document.querySelector('[data-ncileri]');
  if (g) g.disabled = !NC.geri.length; if (i) i.disabled = !NC.ileri.length;
}
function ncModAyarla(m) {
  NC.mod = m; try { localStorage.setItem('cep_nt_mod', m); } catch (e) {}
  const sf = ncSayfa(); if (sf) sf.dataset.mod = m;
  if (m === 'kalem') { ntSesDur(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); NC.arac = NC.arac || 'kalem'; }
  ncAracCiz(); ncYukseklik();
  if (m === 'kalem' && !NC.ipucuGosterildi) {
    NC.ipucuGosterildi = true;
    ntIpucu(NC.kalemVar ? 'Kalemle yazılabilir; parmak sayfayı kaydırır.' : 'Parmakla ya da kalemle yazılabilir; sayfayı kaydırmak için iki parmak kullanılır.');
  }
}

/* ---- liste önizlemesi: el yazısının küçük resmi ---- */
function ncOnizleHTML(n) { return n.cizim ? `<canvas class="ntkcz" data-ntcz="${esc(n.id)}" aria-hidden="true"></canvas>` : ''; }
function ncOnizle() {
  document.querySelectorAll('canvas[data-ntcz]').forEach(cv => {
    const n = ntBul(cv.dataset.ntcz); if (!n || !n.cizim) return;
    let L = NC.onz.get(n.id); if (!L || L.k !== n.cizim) { L = { k: n.cizim, L: ncCoz(n.cizim) }; NC.onz.set(n.id, L); }
    const W = cv.clientWidth || 300, H = cv.clientHeight || 64, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    const c = cv.getContext('2d'); if (!L.L.length) return;
    let a = Infinity, b = Infinity, d = -Infinity, f = -Infinity;
    for (const st of L.L) { a = Math.min(a, st.bb[0]); b = Math.min(b, st.bb[1]); d = Math.max(d, st.bb[2]); f = Math.max(f, st.bb[3]); }
    const s = Math.min(1, (W - 4) / Math.max(1, d - a), (H - 4) / Math.max(1, f - b));
    c.setTransform(dpr * s, 0, 0, dpr * s, dpr * (2 - a * s), dpr * (2 - b * s));
    NC.wk = Math.min(1.35, Math.max(1, 0.45 / s)); for (const st of L.L) ncDarbe(c, st); NC.wk = 1;
  });
}

/* ---- paylaşma görseli: sayfanın aynısı (kareli zemin, tarih, logo, başlık, yazı, el yazısı) ---- */
const NC_LOGO = new Image(); NC_LOGO.src = '/assets/dogus-logo-koyu.png';
function ncSatirlar(c, metin, gen) {
  const out = [];
  for (const par of String(metin || '').split('\n')) {
    if (!par) { out.push(''); continue; }
    let sat = '';
    for (const kel of par.split(/(\s+)/)) {
      const den = sat + kel;
      if (c.measureText(den).width <= gen || !sat) { sat = den; if (c.measureText(sat).width > gen) { // tek uzun kelime
          let p = ''; for (const h of sat) { if (c.measureText(p + h).width > gen) { out.push(p); p = h; } else p += h; } sat = p; } }
      else { out.push(sat.replace(/\s+$/, '')); sat = kel.replace(/^\s+/, ''); }
    }
    out.push(sat);
  }
  return out;
}
function ncGorselCiz(n) {
  const sf = ncSayfa(); if (!sf || sf.dataset.ntid !== n.id) return null;
  const R = sf.getBoundingClientRect(), W = sf.clientWidth;
  const ta = document.getElementById('ntMetin'), bi = document.getElementById('ntBaslik'), tm = sf.querySelector('.ntust time'), ust = sf.querySelector('.ntust');
  const rel = el => { const r = el.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; };
  const cs = getComputedStyle(ta), lh = parseFloat(cs.lineHeight) || 24;
  // yazının bittiği yer
  const tr = rel(ta), tc = document.createElement('canvas').getContext('2d'); tc.font = cs.font;
  const satir = ncSatirlar(tc, n.metin, tr.w - 2);
  while (satir.length && !satir[satir.length - 1]) satir.pop();
  const metinSon = tr.y + satir.length * lh;
  const s = NC.s || 1, cizSon = ncDerin(NC.L) * s;
  const H = Math.ceil(Math.max(rel(bi).y + rel(bi).h, metinSon, cizSon) + 28);
  const k = Math.min(3, Math.max(1.5, 1080 / W)), cv = document.createElement('canvas');
  cv.width = Math.round(W * k); cv.height = Math.round(Math.min(H, 9000 / k) * k);
  const c = cv.getContext('2d'); c.scale(k, k);
  c.fillStyle = '#FFFEFA'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(22,82,217,.10)'; c.lineWidth = 1; c.beginPath();
  for (let x = 0.5; x < W; x += 16) { c.moveTo(x, 0); c.lineTo(x, H); }
  for (let y = 0.5; y < H; y += 16) { c.moveTo(0, y); c.lineTo(W, y); }
  c.stroke();
  const ur = rel(ust); c.fillStyle = 'rgba(11,42,102,.75)'; c.fillRect(ur.x, ur.y + ur.h - 2, ur.w, 2);
  const tmr = rel(tm), tcs = getComputedStyle(tm); c.font = tcs.font; c.fillStyle = tcs.color; c.textBaseline = 'middle'; c.fillText(tm.textContent, tmr.x, tmr.y + tmr.h / 2);
  const lg = sf.querySelector('.ntlogo'); if (lg && NC_LOGO.complete && NC_LOGO.naturalWidth) { const lr = rel(lg); c.drawImage(NC_LOGO, lr.x, lr.y, lr.w, lr.h); }
  if (n.baslik) { const br = rel(bi), bcs = getComputedStyle(bi); c.font = bcs.font; c.fillStyle = '#0B2A66'; c.fillText(n.baslik, br.x, br.y + br.h / 2); }
  c.font = cs.font; c.fillStyle = cs.color; c.textBaseline = 'middle';
  satir.forEach((t, i) => { if (t) c.fillText(t, tr.x, tr.y + i * lh + lh / 2); });
  c.setTransform(k * s, 0, 0, k * s, k * (NC.ox || 0), 0);
  for (const st of NC.L) ncDarbe(c, st);
  return cv;
}
function ncGorselHazirla() {
  const n = ntBul(NC.not); if (!n || !n.cizim || ntBos(n)) { NC.gorsel = null; return; }
  const cv = ncGorselCiz(n); if (!cv) return;
  const anahtar = n.guncel;
  cv.toBlob(b => { if (b && ntBul(NC.not) === n && n.guncel === anahtar) NC.gorsel = { id: n.id, g: anahtar, b }; }, 'image/png');
}
async function ncPaylas(n, metin) {
  const ad = (ntAd(n) || 'Not').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 60);
  let blob = NC.gorsel && NC.gorsel.id === n.id && NC.gorsel.g === n.guncel ? NC.gorsel.b : null, hazirdi = !!blob;
  if (!blob) { const cv = ncGorselCiz(n); if (!cv) return; blob = await new Promise(r => cv.toBlob(r, 'image/png')); NC.gorsel = { id: n.id, g: n.guncel, b: blob }; }
  const f = new File([blob], ad + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], title: ntAd(n), ...(metin ? { text: metin } : {}) }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; if (!hazirdi) { ntIpucu('Görsel hazırlandı; paylaşmak için Paylaş’a bir kez daha dokunun.'); return; } }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad + '.png'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  ntIpucu('Not görsel olarak indirildi; WhatsApp’ta ataç simgesiyle eklenebilir.');
  window.open('https://wa.me/' + (metin ? '?text=' + encodeURIComponent(metin) : ''), '_blank', 'noopener');
}

/* ---- olaylar ---- */
document.addEventListener('click', e => {
  if (S.sekme !== 'notal') return;
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ntmod) { ncModAyarla(d.ntmod); }
  else if (d.ncrenk != null) { NC.renk = +d.ncrenk; NC.arac = 'kalem'; ncAracSakla(); ncAracCiz(); }
  else if (d.nckal) { NC.kal = (NC.kal + 1) % 3; NC.arac = 'kalem'; ncAracSakla(); ncAracCiz(); }
  else if (d.ncsilgi) { NC.arac = NC.arac === 'silgi' ? 'kalem' : 'silgi'; ncAracCiz(); }
  else if (d.ncgeri) ncGeriAl();
  else if (d.ncileri) ncYinele();
  else if (d.ncparmak) { NC.parmak = true; const p = document.getElementById('ntIpucu'); if (p) p.hidden = true; ntIpucu('Parmakla da yazılabilir; sayfayı kaydırmak için iki parmak kullanılır.'); }
});
document.addEventListener('keydown', e => {
  if (S.sekme !== 'notal' || NC.mod !== 'kalem' || !NC.not) return;
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'z' && !e.shiftKey) { e.preventDefault(); ncGeriAl(); }
  else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); ncYinele(); }
});
window.addEventListener('scroll', () => { if (NC.aktif && NC.cv) NC.aktif.rect = NC.cv.getBoundingClientRect(); }, { passive: true });
